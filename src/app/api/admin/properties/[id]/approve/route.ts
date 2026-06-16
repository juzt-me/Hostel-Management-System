import { NextRequest, NextResponse } from "next/server";
import { verifyAccessToken } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = req.cookies.get("access_token")?.value;
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const user = verifyAccessToken(token);
    if (user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const { id } = await params;
    await prisma.property.update({ where: { id }, data: { isApproved: true } });

    const property = await prisma.property.findUnique({ where: { id }, include: { owner: true } });
    if (property) {
      await prisma.notification.create({
        data: {
          userId: property.owner.userId,
          type: "GENERAL",
          title: "Property Approved!",
          message: `Your property "${property.name}" has been approved and is now live.`,
        },
      });
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
