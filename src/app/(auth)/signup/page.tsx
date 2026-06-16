"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { signupAction } from "@/actions/auth.actions";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Building2, Eye, EyeOff, GraduationCap, Home } from "lucide-react";
import toast from "react-hot-toast";

function SignupForm() {
  const searchParams = useSearchParams();
  const defaultRole = searchParams.get("role") === "OWNER" ? "OWNER" : "STUDENT";
  const [role, setRole] = useState<"STUDENT" | "OWNER">(defaultRole);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    fd.set("role", role);
    if (!fd.get("phone")) fd.set("phone", "");
    const result = await signupAction(fd);
    setLoading(false);
    if (!result.success) {
      toast.error(result.error ?? "Registration failed");
      return;
    }
    toast.success("Account created! Please sign in.");
    window.location.href = "/login";
  }

  return (
    <div className="flex min-h-screen">
      {/* Left — Hero image */}
      <div className="relative hidden lg:flex lg:w-1/2">
        <Image
          src="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&q=80"
          alt="Hostel accommodation"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/80 via-blue-800/60 to-blue-900/80" />
        <div className="relative flex flex-col justify-center p-12 text-white">
          <h2 className="mb-4 text-4xl font-bold leading-tight">
            Your Home<br />Away From Home
          </h2>
          <p className="mb-8 text-lg text-blue-100">
            Join thousands of students who found their perfect accommodation in Coimbatore.
          </p>
          <div className="space-y-3">
            {[
              "✓ Verified & safe properties",
              "✓ Near PSG, CIT, KCT & more",
              "✓ Instant booking confirmation",
              "✓ 24/7 AI-powered support",
            ].map((f) => (
              <p key={f} className="flex items-center gap-2 text-blue-100">{f}</p>
            ))}
          </div>
        </div>
      </div>

      {/* Right — Form */}
      <div className="flex w-full flex-col justify-center px-8 py-12 lg:w-1/2 xl:px-16">
        <div className="mx-auto w-full max-w-md">
          <Link href="/" className="mb-10 flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
              <Building2 className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-gray-900 dark:text-white">Smart Stay</span>
          </Link>

          <h1 className="mb-2 text-3xl font-bold text-gray-900 dark:text-white">Create account</h1>
          <p className="mb-8 text-gray-500 dark:text-gray-400">Join Smart Stay Coimbatore today</p>

          {/* Role toggle */}
          <div className="mb-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole("STUDENT")}
              className={`flex items-center justify-center gap-2 rounded-xl border-2 p-4 transition-all ${
                role === "STUDENT"
                  ? "border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400"
                  : "border-gray-200 text-gray-500 hover:border-gray-300 dark:border-gray-700"
              }`}
            >
              <GraduationCap className="h-5 w-5" />
              <div className="text-left">
                <p className="text-sm font-semibold">Student</p>
                <p className="text-xs opacity-70">Find a hostel/PG</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setRole("OWNER")}
              className={`flex items-center justify-center gap-2 rounded-xl border-2 p-4 transition-all ${
                role === "OWNER"
                  ? "border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400"
                  : "border-gray-200 text-gray-500 hover:border-gray-300 dark:border-gray-700"
              }`}
            >
              <Home className="h-5 w-5" />
              <div className="text-left">
                <p className="text-sm font-semibold">Owner</p>
                <p className="text-xs opacity-70">List your property</p>
              </div>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              name="name"
              label={role === "STUDENT" ? "Full Name" : "Your Name"}
              placeholder="Enter your full name"
              required
              minLength={2}
            />
            <Input name="email" type="email" label="Email address" placeholder="you@example.com" required />
            <div className="relative">
              <Input
                name="password"
                type={showPassword ? "text" : "password"}
                label="Password"
                placeholder="Min 8 characters"
                required
                minLength={8}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-[34px] text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {role === "OWNER" && (
              <Input name="phone" type="tel" label="Phone Number" placeholder="+91 98765 43210" required />
            )}

            <Button type="submit" loading={loading} size="lg" className="w-full !rounded-xl !py-3 text-base">
              Create {role === "STUDENT" ? "Student" : "Owner"} Account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-blue-600 hover:text-blue-700">
              Sign in
            </Link>
          </p>

          <p className="mt-3 text-center text-xs text-gray-400">
            By creating an account, you agree to our{" "}
            <span className="text-blue-500 cursor-pointer hover:underline">Terms of Service</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" /></div>}>
      <SignupForm />
    </Suspense>
  );
}
