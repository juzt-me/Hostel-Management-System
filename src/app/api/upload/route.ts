import { NextRequest, NextResponse } from "next/server";
import { verifyAccessToken } from "@/lib/jwt";

const hasCloudinary =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_CLOUD_NAME !== "your-cloud-name";

export async function POST(req: NextRequest) {
  const token = req.cookies.get("access_token")?.value;
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    verifyAccessToken(token);
    const formData = await req.formData();
    const file = formData.get("file") as File;
    if (!file) return NextResponse.json({ error: "No file" }, { status: 400 });

    if (hasCloudinary) {
      const { uploadImage } = await import("@/lib/cloudinary");
      const buffer = await file.arrayBuffer();
      const base64 = `data:${file.type};base64,${Buffer.from(buffer).toString("base64")}`;
      const folder = (formData.get("folder") as string) || "smartstay";
      const url = await uploadImage(base64, folder);
      return NextResponse.json({ url });
    }

    // Cloudinary not configured: return a placeholder image
    const placeholders = [
      "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800",
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800",
      "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800",
    ];
    const url = placeholders[Math.floor(Math.random() * placeholders.length)];
    return NextResponse.json({ url, note: "Cloudinary not configured — using placeholder" });

  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
