"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { removeFromCartAction } from "@/actions/cart.actions";
import toast from "react-hot-toast";

export default function RemoveCartItem({ cartItemId }: { cartItemId: string }) {
  const [loading, setLoading] = useState(false);
  const handle = async () => {
    setLoading(true);
    const r = await removeFromCartAction(cartItemId);
    setLoading(false);
    if (!r.success) toast.error("Failed to remove");
  };
  return (
    <button onClick={handle} disabled={loading} className="text-red-400 hover:text-red-600 disabled:opacity-50">
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
