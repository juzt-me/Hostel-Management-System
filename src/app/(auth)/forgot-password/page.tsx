"use client";

import { useState } from "react";
import Link from "next/link";
import { forgotPasswordAction } from "@/actions/auth.actions";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import toast from "react-hot-toast";

export default function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    await forgotPasswordAction(fd);
    setLoading(false);
    setSent(true);
    toast.success("Reset link sent if email exists");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
      <div className="w-full max-w-sm">
        <h1 className="mb-2 text-2xl font-bold text-center">Forgot Password</h1>
        <p className="mb-6 text-center text-sm text-gray-500">We'll send a reset link to your email</p>
        {sent ? (
          <div className="rounded-lg bg-green-50 p-4 text-center text-green-700 text-sm">
            Check your inbox for the reset link!
            <div className="mt-3"><Link href="/login" className="text-blue-600 hover:underline">Back to Login</Link></div>
          </div>
        ) : (
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input name="email" type="email" label="Email Address" placeholder="you@example.com" required />
              <Button type="submit" loading={loading} className="w-full">Send Reset Link</Button>
            </form>
            <div className="mt-4 text-center text-sm">
              <Link href="/login" className="text-blue-600 hover:underline">Back to Login</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
