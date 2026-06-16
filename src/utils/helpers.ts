import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function calculateBookingTotal(
  monthlyRent: number,
  securityDeposit: number,
  durationMonths: number
) {
  const totalRent = monthlyRent * durationMonths;
  const serviceCharge = totalRent * 0.02;
  const subtotal = totalRent + securityDeposit + serviceCharge;
  const gst = subtotal * 0.18;
  const grandTotal = subtotal + gst;
  return { totalRent, securityDeposit, serviceCharge, gst, grandTotal };
}

export function getRoommateMatchScore(a: Record<string, string | null>, b: Record<string, string | null>): number {
  const fields = ["college", "department", "language", "foodPreference", "studySchedule", "sleepSchedule"];
  const matches = fields.filter((f) => a[f] && b[f] && a[f] === b[f]).length;
  return Math.round((matches / fields.length) * 100);
}
