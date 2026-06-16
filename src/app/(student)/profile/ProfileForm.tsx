"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import toast from "react-hot-toast";

interface Props {
  user: {
    email: string;
    profile: { name: string; phone?: string | null; collegeName?: string | null; department?: string | null; emergencyContact?: string | null } | null;
  };
}

export default function ProfileForm({ user }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/profile", {
      method: "PUT",
      body: JSON.stringify({
        name: fd.get("name"),
        phone: fd.get("phone"),
        collegeName: fd.get("collegeName"),
        department: fd.get("department"),
        emergencyContact: fd.get("emergencyContact"),
      }),
      headers: { "Content-Type": "application/json" },
    });
    setLoading(false);
    if (res.ok) { toast.success("Profile updated!"); router.refresh(); }
    else toast.error("Failed to update profile");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
        <input value={user.email} disabled className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-400 dark:border-gray-700 dark:bg-gray-900" />
      </div>
      <Input name="name" label="Full Name" defaultValue={user.profile?.name ?? ""} required />
      <Input name="phone" label="Phone Number" defaultValue={user.profile?.phone ?? ""} />
      <Input name="collegeName" label="College Name" defaultValue={user.profile?.collegeName ?? ""} />
      <Input name="department" label="Department" defaultValue={user.profile?.department ?? ""} />
      <Input name="emergencyContact" label="Emergency Contact" defaultValue={user.profile?.emergencyContact ?? ""} />
      <Button type="submit" loading={loading} className="w-full">Save Profile</Button>
    </form>
  );
}
