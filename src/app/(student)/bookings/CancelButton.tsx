"use client";

import { useState } from "react";
import { cancelBookingAction } from "@/actions/booking.actions";
import Button from "@/components/ui/Button";
import toast from "react-hot-toast";

export default function CancelButton({ bookingId }: { bookingId: string }) {
  const [loading, setLoading] = useState(false);

  const handle = async () => {
    if (!confirm("Cancel this booking?")) return;
    setLoading(true);
    const result = await cancelBookingAction(bookingId);
    setLoading(false);
    if (result.success) toast.success("Booking cancelled");
    else toast.error(result.error ?? "Failed");
  };

  return (
    <Button variant="danger" size="sm" loading={loading} onClick={handle}>
      Cancel
    </Button>
  );
}
