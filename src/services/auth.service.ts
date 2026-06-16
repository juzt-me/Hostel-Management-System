import bcrypt from "bcryptjs";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { signAccessToken, signRefreshToken } from "@/lib/jwt";
import { sendEmail, verifyEmailTemplate, resetPasswordTemplate } from "@/lib/mailer";

export async function registerUser(
  email: string,
  password: string,
  name: string,
  role: "STUDENT" | "OWNER",
  phone?: string
) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new Error("Email already registered");

  const hashed = await bcrypt.hash(password, 12);
  const verifyToken = crypto.randomBytes(32).toString("hex");

  const user = await prisma.user.create({
    data: {
      email,
      password: hashed,
      role,
      emailVerifyToken: verifyToken,
      isEmailVerified: process.env.NODE_ENV === "development", // auto-verify in dev
      ...(role === "STUDENT"
        ? { studentProfile: { create: { name } } }
        : { ownerProfile: { create: { name, phone: phone ?? "" } } }),
    },
  });

  // Only send email if SMTP is configured
  if (process.env.SMTP_USER && process.env.SMTP_USER !== "your-email@gmail.com") {
    await sendEmail(email, "Verify your Smart Stay account", verifyEmailTemplate(verifyToken));
  }
  return user;
}

export async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new Error("Invalid credentials");

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw new Error("Invalid credentials");

  if (!user.isEmailVerified) throw new Error("Please verify your email first");

  const payload = { userId: user.id, email: user.email, role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  await prisma.user.update({ where: { id: user.id }, data: { refreshToken } });
  return { accessToken, refreshToken, user };
}

export async function verifyEmail(token: string) {
  const user = await prisma.user.findFirst({ where: { emailVerifyToken: token } });
  if (!user) throw new Error("Invalid or expired token");

  await prisma.user.update({
    where: { id: user.id },
    data: { isEmailVerified: true, emailVerifyToken: null },
  });
}

export async function forgotPassword(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return; // silent fail for security

  const token = crypto.randomBytes(32).toString("hex");
  const expiry = new Date(Date.now() + 3600000); // 1 hour

  await prisma.user.update({
    where: { id: user.id },
    data: { resetToken: token, resetTokenExpiry: expiry },
  });

  if (process.env.SMTP_USER && process.env.SMTP_USER !== "your-email@gmail.com") {
    await sendEmail(email, "Reset your Smart Stay password", resetPasswordTemplate(token));
  }
}

export async function resetPassword(token: string, newPassword: string) {
  const user = await prisma.user.findFirst({
    where: { resetToken: token, resetTokenExpiry: { gt: new Date() } },
  });
  if (!user) throw new Error("Invalid or expired token");

  const hashed = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashed, resetToken: null, resetTokenExpiry: null },
  });
}

export async function logoutUser(userId: string) {
  await prisma.user.update({ where: { id: userId }, data: { refreshToken: null } });
}
