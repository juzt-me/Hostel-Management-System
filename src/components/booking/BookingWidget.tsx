"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { formatCurrency, calculateBookingTotal } from "@/utils/helpers";
import { createBookingAction } from "@/actions/booking.actions";
import Button from "@/components/ui/Button";
import toast from "react-hot-toast";
import { ShieldCheck, CreditCard, IndianRupee } from "lucide-react";

interface Room {
  id: string;
  roomNumber: string;
  type: string;
  availableBeds: number;
  pricePerMonth: number;
  securityDeposit: number;
}

interface Props {
  property: {
    id: string;
    name: string;
    rooms: Room[];
  };
}

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

interface RazorpayOptions {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  image?: string;
  prefill?: { name?: string; email?: string; contact?: string };
  notes?: Record<string, string>;
  theme?: { color?: string };
  handler: (response: RazorpayResponse) => void;
  modal?: {
    ondismiss?: () => void;
    confirm_close?: boolean;
    escape?: boolean;
  };
}

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open(): void;
  on(event: string, handler: () => void): void;
}

// Load Razorpay script once
function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (document.getElementById("razorpay-script")) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.id = "razorpay-script";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function BookingWidget({ property }: Props) {
  const router = useRouter();
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(
    property.rooms.find((r) => r.availableBeds > 0) ?? null
  );
  const [duration, setDuration] = useState(1);
  const [checkIn, setCheckIn] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"idle" | "creating" | "paying" | "verifying">("idle");

  // Preload Razorpay script on mount
  useEffect(() => {
    loadRazorpayScript();
  }, []);

  const totals = selectedRoom
    ? calculateBookingTotal(selectedRoom.pricePerMonth, selectedRoom.securityDeposit, duration)
    : null;

  const handleBook = async () => {
    if (!selectedRoom) {
      toast.error("Please select a room");
      return;
    }
    if (!checkIn) {
      toast.error("Please select a check-in date");
      return;
    }
    if (selectedRoom.availableBeds === 0) {
      toast.error("This room is fully occupied");
      return;
    }

    setLoading(true);
    setStep("creating");

    // Step 1: Create booking & Razorpay order via server action
    const fd = new FormData();
    fd.append("propertyId", property.id);
    fd.append("roomId", selectedRoom.id);
    fd.append("checkInDate", checkIn);
    fd.append("durationMonths", String(duration));

    const result = await createBookingAction(fd);

    if (!result.success || !result.data) {
      toast.error(result.error ?? "Failed to create booking");
      setLoading(false);
      setStep("idle");
      return;
    }

    const { bookingId, razorpayOrderId, amount } = result.data;

    // Step 2: Load Razorpay checkout
    const loaded = await loadRazorpayScript();
    if (!loaded || !window.Razorpay) {
      toast.error("Failed to load payment gateway. Check your connection.");
      setLoading(false);
      setStep("idle");
      return;
    }

    setStep("paying");

    const options: RazorpayOptions = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
      order_id: razorpayOrderId,
      amount: Math.round(amount * 100), // paise
      currency: "INR",
      name: "Smart Stay Coimbatore",
      description: `Booking – ${property.name} (${duration} month${duration > 1 ? "s" : ""})`,
      image: "/icons/icon-192.png",
      notes: {
        bookingId,
        propertyName: property.name,
        roomNumber: selectedRoom.roomNumber,
      },
      theme: { color: "#2563eb" },

      // Step 3: On payment success — verify signature server-side
      handler: async (response: RazorpayResponse) => {
        setStep("verifying");
        try {
          const verifyRes = await fetch("/api/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              bookingId,
            }),
          });

          const data = await verifyRes.json();

          if (verifyRes.ok && data.success) {
            toast.success("🎉 Payment successful! Booking confirmed.");
            router.push(`/bookings?success=${bookingId}`);
          } else {
            toast.error("Payment verification failed. Contact support.");
            setLoading(false);
            setStep("idle");
          }
        } catch {
          toast.error("Verification error. Please contact support.");
          setLoading(false);
          setStep("idle");
        }
      },

      modal: {
        confirm_close: true,
        escape: false,
        ondismiss: () => {
          toast("Payment cancelled. Your booking is saved — you can retry.", { icon: "ℹ️" });
          setLoading(false);
          setStep("idle");
        },
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.on("payment.failed", () => {
      toast.error("Payment failed. Please try again.");
      setLoading(false);
      setStep("idle");
    });
    rzp.open();
  };

  const stepLabel = {
    idle: "Book Now – Pay with Razorpay",
    creating: "Creating order...",
    paying: "Opening payment...",
    verifying: "Verifying payment...",
  }[step];

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split("T")[0];

  return (
    <div className="sticky top-24 rounded-2xl border border-gray-200 bg-white p-5 shadow-lg dark:border-gray-700 dark:bg-gray-800">
      <div className="mb-4 flex items-center gap-2">
        <CreditCard className="h-5 w-5 text-blue-600" />
        <h3 className="text-lg font-semibold">Book This Property</h3>
      </div>

      <div className="space-y-4">
        {/* Room Selection */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Select Room
          </label>
          <select
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
            value={selectedRoom?.id ?? ""}
            onChange={(e) =>
              setSelectedRoom(property.rooms.find((r) => r.id === e.target.value) ?? null)
            }
          >
            {property.rooms.length === 0 && (
              <option value="">No rooms available</option>
            )}
            {property.rooms.map((r) => (
              <option key={r.id} value={r.id} disabled={r.availableBeds === 0}>
                Room {r.roomNumber} – {r.type} Sharing | ₹{r.pricePerMonth.toLocaleString("en-IN")}/mo
                {r.availableBeds === 0 ? " (Full)" : ` (${r.availableBeds} bed${r.availableBeds > 1 ? "s" : ""} free)`}
              </option>
            ))}
          </select>
        </div>

        {/* Check-In Date */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Check-In Date
          </label>
          <input
            type="date"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            min={minDate}
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
          />
        </div>

        {/* Duration */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Duration
          </label>
          <div className="grid grid-cols-5 gap-1.5">
            {[1, 2, 3, 6, 11].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setDuration(m)}
                className={`rounded-lg border py-2 text-xs font-medium transition-colors ${
                  duration === m
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-gray-300 text-gray-600 hover:border-blue-400 dark:border-gray-600 dark:text-gray-400"
                }`}
              >
                {m}mo
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Price Breakdown */}
      {totals && (
        <div className="mt-4 space-y-2 rounded-xl bg-gray-50 p-4 text-sm dark:bg-gray-700/50">
          <div className="flex justify-between text-gray-600 dark:text-gray-400">
            <span>Rent × {duration} month{duration > 1 ? "s" : ""}</span>
            <span>{formatCurrency(totals.totalRent)}</span>
          </div>
          <div className="flex justify-between text-gray-600 dark:text-gray-400">
            <span>Security Deposit</span>
            <span>{formatCurrency(totals.securityDeposit)}</span>
          </div>
          <div className="flex justify-between text-gray-600 dark:text-gray-400">
            <span>Service Charge (2%)</span>
            <span>{formatCurrency(totals.serviceCharge)}</span>
          </div>
          <div className="flex justify-between text-gray-600 dark:text-gray-400">
            <span>GST (18%)</span>
            <span>{formatCurrency(totals.gst)}</span>
          </div>
          <div className="flex justify-between border-t border-gray-200 pt-2 font-bold dark:border-gray-600">
            <span className="flex items-center gap-1">
              <IndianRupee className="h-3.5 w-3.5" /> Grand Total
            </span>
            <span className="text-blue-600 text-base">{formatCurrency(totals.grandTotal)}</span>
          </div>
        </div>
      )}

      <Button
        onClick={handleBook}
        loading={loading}
        disabled={!selectedRoom || selectedRoom.availableBeds === 0 || property.rooms.length === 0}
        className="mt-4 w-full"
        size="lg"
      >
        {stepLabel}
      </Button>

      {/* Trust badges */}
      <div className="mt-3 flex items-center justify-center gap-4 text-xs text-gray-400">
        <span className="flex items-center gap-1">
          <ShieldCheck className="h-3.5 w-3.5 text-green-500" /> Secure Payment
        </span>
        <span className="flex items-center gap-1">
          <CreditCard className="h-3.5 w-3.5 text-blue-500" /> UPI / Cards / NetBanking
        </span>
      </div>

      <div className="mt-2 flex items-center justify-center">
        <img
          src="https://razorpay.com/assets/razorpay-glyph.svg"
          alt="Razorpay"
          className="h-4 opacity-40"
          onError={(e) => (e.currentTarget.style.display = "none")}
        />
        <span className="ml-1.5 text-[11px] text-gray-400">Powered by Razorpay</span>
      </div>
    </div>
  );
}
