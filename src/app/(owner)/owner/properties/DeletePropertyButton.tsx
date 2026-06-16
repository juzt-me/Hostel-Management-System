"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deletePropertyAction } from "@/actions/property.actions";
import toast from "react-hot-toast";

export default function DeletePropertyButton({ propertyId }: { propertyId: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handle = async () => {
    if (!confirm("Delete this property? This cannot be undone.")) return;
    setLoading(true);
    const res = await deletePropertyAction(propertyId);
    setLoading(false);
    if (res.success) { toast.success("Property deleted"); router.refresh(); }
    else toast.error(res.error ?? "Failed to delete");
  };

  return (
    <button onClick={handle} disabled={loading}
      className="flex items-center justify-center rounded-lg border border-red-300 px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-800 dark:hover:bg-red-900/20">
      <Trash2 className="h-3.5 w-3.5" />
    </button>
  );
}
