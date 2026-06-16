"use client";

import { useEffect } from "react";
import { CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";

export default function PaymentSuccessBanner({ bookingId }: { bookingId: string }) {
  useEffect(() => {
    toast.success("Payment successful! Your booking is confirmed.", { duration: 5000 });
  }, []);

  return (
    <div className="mb-6 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-900/20">
      <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-600" />
      <div>
        <p className="font-semibold text-green-800 dark:text-green-300">Booking Confirmed!</p>
        <p className="text-sm text-green-700 dark:text-green-400">
          Your payment was successful and your booking has been confirmed.
          Booking ID: <span className="font-mono font-medium">{bookingId.slice(0, 16)}…</span>
        </p>
      </div>
    </div>
  );
}
