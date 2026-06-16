import { NextRequest, NextResponse } from "next/server";
import { verifyAccessToken } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const token = req.cookies.get("access_token")?.value;
  if (!token) return NextResponse.json({ user: null });
  try {
    const payload = verifyAccessToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: { studentProfile: true, ownerProfile: true },
    });
    if (!user) return NextResponse.json({ user: null });
    return NextResponse.json({
      user: {
        userId: user.id,
        email: user.email,
        role: user.role,
        name: user.studentProfile?.name ?? user.ownerProfile?.name,
        profilePicture: user.studentProfile?.profilePicture ?? user.ownerProfile?.profilePicture,
      },
    });
  } catch {
    return NextResponse.json({ user: null });
  }
}
