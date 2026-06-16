import { NextRequest, NextResponse } from "next/server";
import { verifyAccessToken } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";

export async function PUT(req: NextRequest) {
  const token = req.cookies.get("access_token")?.value;
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { userId } = verifyAccessToken(token);
    const body = await req.json();
    const { name, phone, collegeName, department, emergencyContact } = body;

    await prisma.studentProfile.upsert({
      where: { userId },
      create: { userId, name: name || "Student", phone, collegeName, department, emergencyContact },
      update: { name, phone, collegeName, department, emergencyContact },
    });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
