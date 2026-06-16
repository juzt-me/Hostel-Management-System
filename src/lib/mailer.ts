import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

export async function sendEmail(
  to: string,
  subject: string,
  html: string
): Promise<void> {
  await transporter.sendMail({ from: process.env.FROM_EMAIL, to, subject, html });
}

export function verifyEmailTemplate(token: string): string {
  const url = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/verify-email?token=${token}`;
  return `<p>Click <a href="${url}">here</a> to verify your email.</p>`;
}

export function resetPasswordTemplate(token: string): string {
  const url = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${token}`;
  return `<p>Click <a href="${url}">here</a> to reset your password. Expires in 1 hour.</p>`;
}
