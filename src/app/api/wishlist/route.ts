import { NextRequest, NextResponse } from "next/server";
import { verifyAccessToken } from "@/lib/jwt";
import { getWishlist } from "@/services/wishlist.service";

export async function GET(req: NextRequest) {
  const token = req.cookies.get("access_token")?.value;
  if (!token) return NextResponse.json({ items: [] });
  try {
    const { userId } = verifyAccessToken(token);
    const wishlist = await getWishlist(userId);
    return NextResponse.json({ items: wishlist.items.map((i) => ({ propertyId: i.propertyId })) });
  } catch {
    return NextResponse.json({ items: [] });
  }
}
