import { NextRequest, NextResponse } from "next/server";
import { verifyAccessToken } from "@/lib/jwt";
import { getOrCreateCart } from "@/services/cart.service";

export async function GET(req: NextRequest) {
  const token = req.cookies.get("access_token")?.value;
  if (!token) return NextResponse.json({ items: [] });
  try {
    const { userId } = verifyAccessToken(token);
    const cart = await getOrCreateCart(userId);
    return NextResponse.json({ items: cart.items });
  } catch {
    return NextResponse.json({ items: [] });
  }
}
