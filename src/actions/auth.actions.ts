"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { signupSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema } from "@/validations/schemas";
import { registerUser, loginUser, forgotPassword, resetPassword, logoutUser } from "@/services/auth.service";
import { verifyAccessToken } from "@/lib/jwt";
import { ActionResult } from "@/types";

export async function signupAction(formData: FormData): Promise<ActionResult> {
  // formData.get() returns null for missing fields — convert to undefined for Zod .optional()
  const raw = {
    email: formData.get("email"),
    password: formData.get("password"),
    name: formData.get("name"),
    role: formData.get("role"),
    phone: formData.get("phone") || undefined,
  };

  const parsed = signupSchema.safeParse(raw);
  if (!parsed.success) return { success: false, error: parsed.error.errors[0].message };

  try {
    await registerUser(parsed.data.email, parsed.data.password, parsed.data.name, parsed.data.role, parsed.data.phone);
    return { success: true };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

export async function loginAction(formData: FormData): Promise<ActionResult<{ role: string }>> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { success: false, error: parsed.error.errors[0].message };

  try {
    const { accessToken, refreshToken, user } = await loginUser(parsed.data.email, parsed.data.password);
    const cookieStore = await cookies();
    const isProduction = process.env.NODE_ENV === "production";
    cookieStore.set("access_token", accessToken, { httpOnly: true, secure: isProduction, sameSite: "lax", maxAge: 900 });
    cookieStore.set("refresh_token", refreshToken, { httpOnly: true, secure: isProduction, sameSite: "lax", maxAge: 604800 });
    return { success: true, data: { role: user.role } };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

export async function logoutAction() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (token) {
    try {
      const payload = verifyAccessToken(token);
      await logoutUser(payload.userId);
    } catch {}
  }
  cookieStore.delete("access_token");
  cookieStore.delete("refresh_token");
  redirect("/login");
}

export async function forgotPasswordAction(formData: FormData): Promise<ActionResult> {
  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { success: false, error: "Invalid email" };
  await forgotPassword(parsed.data.email);
  return { success: true };
}

export async function resetPasswordAction(formData: FormData): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { success: false, error: parsed.error.errors[0].message };
  try {
    await resetPassword(parsed.data.token, parsed.data.password);
    return { success: true };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}
