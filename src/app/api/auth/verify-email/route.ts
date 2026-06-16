import { NextRequest, NextResponse } from "next/server";
import { verifyEmail } from "@/services/auth.service";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  if (!token) return NextResponse.redirect(new URL("/login?error=invalid_token", req.url));
  try {
    await verifyEmail(token);
    return NextResponse.redirect(new URL("/login?verified=true", req.url));
  } catch {
    return NextResponse.redirect(new URL("/login?error=invalid_token", req.url));
  }
}
