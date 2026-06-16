"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { loginAction } from "@/actions/auth.actions";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Building2, Eye, EyeOff, CheckCircle2, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";

function LoginForm() {
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const verified = searchParams.get("verified");
  const error = searchParams.get("error");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    const result = await loginAction(fd);
    setLoading(false);
    if (!result.success) {
      toast.error(result.error ?? "Login failed");
      return;
    }
    toast.success("Welcome back!");
    const role = result.data?.role;
    window.location.href =
      role === "ADMIN" ? "/admin/dashboard"
      : role === "OWNER" ? "/owner/dashboard"
      : "/dashboard";
  }

  return (
    <div className="flex min-h-screen">
      {/* Left — Form */}
      <div className="flex w-full flex-col justify-center px-8 py-12 lg:w-1/2 xl:px-16">
        <div className="mx-auto w-full max-w-md">
          <Link href="/" className="mb-10 flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
              <Building2 className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-gray-900 dark:text-white">Smart Stay</span>
          </Link>

          <h1 className="mb-2 text-3xl font-bold text-gray-900 dark:text-white">Welcome back 👋</h1>
          <p className="mb-8 text-gray-500 dark:text-gray-400">Sign in to find your perfect stay in Coimbatore</p>

          {verified && (
            <div className="mb-6 flex items-center gap-2 rounded-xl bg-green-50 p-4 text-green-700 dark:bg-green-900/20 dark:text-green-400">
              <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
              <span className="text-sm font-medium">Email verified! You can now sign in.</span>
            </div>
          )}
          {error && (
            <div className="mb-6 flex items-center gap-2 rounded-xl bg-red-50 p-4 text-red-700 dark:bg-red-900/20 dark:text-red-400">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <span className="text-sm font-medium">Invalid or expired link. Please try again.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input name="email" type="email" label="Email address" placeholder="you@example.com" required />

            <div className="relative">
              <Input
                name="password"
                type={showPassword ? "text" : "password"}
                label="Password"
                placeholder="Enter your password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-[34px] text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <input type="checkbox" className="rounded border-gray-300 text-blue-600" />
                Remember me
              </label>
              <Link href="/forgot-password" className="text-sm font-medium text-blue-600 hover:text-blue-700">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" loading={loading} size="lg" className="w-full !rounded-xl !py-3 text-base">
              Sign In
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="font-semibold text-blue-600 hover:text-blue-700">
              Create one free
            </Link>
          </p>
          <p className="mt-2 text-center text-xs text-gray-400">
            Are you an owner?{" "}
            <Link href="/signup?role=OWNER" className="text-blue-500 hover:underline">
              List your property
            </Link>
          </p>
        </div>
      </div>

      {/* Right — Hero image */}
      <div className="relative hidden lg:flex lg:w-1/2">
        <Image
          src="https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=1200&q=80"
          alt="Student accommodation"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/80 via-blue-800/60 to-indigo-900/80" />
        <div className="relative flex flex-col justify-end p-12 text-white">
          <div className="mb-6 flex gap-4">
            {[
              { value: "500+", label: "Properties" },
              { value: "10K+", label: "Students" },
              { value: "14", label: "Areas" },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl bg-white/10 px-5 py-3 backdrop-blur-sm">
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-sm text-blue-200">{s.label}</p>
              </div>
            ))}
          </div>
          <h2 className="mb-3 text-4xl font-bold leading-tight">
            Find Your Perfect<br />Stay in Coimbatore
          </h2>
          <p className="text-lg text-blue-100">
            Hostels & PGs near PSG, CIT, KCT and more — verified listings, instant booking.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" /></div>}>
      <LoginForm />
    </Suspense>
  );
}
