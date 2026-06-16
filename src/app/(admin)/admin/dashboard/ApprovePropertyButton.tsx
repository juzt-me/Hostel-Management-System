"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import toast from "react-hot-toast";

export default function ApprovePropertyButton({ propertyId }: { propertyId: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const approve = async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/properties/${propertyId}/approve`, { method: "POST" });
    setLoading(false);
    if (res.ok) {
      toast.success("Property approved!");
      router.refresh();
    } else {
      toast.error("Failed to approve");
    }
  };

  return <Button size="sm" loading={loading} onClick={approve}>Approve</Button>;
}
