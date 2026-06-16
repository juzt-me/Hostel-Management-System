import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { prisma } from "@/lib/prisma";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: NextRequest) {
  const { budget, area, college, amenities } = await req.json();

  const properties = await prisma.property.findMany({
    where: { isApproved: true, isActive: true },
    include: {
      area: true,
      college: true,
      rooms: { take: 1, orderBy: { pricePerMonth: "asc" } },
      amenities: { include: { amenity: true } },
    },
    take: 50,
  });

  const propertyList = properties.map((p) => ({
    id: p.id,
    name: p.name,
    area: p.area.name,
    college: p.college?.name,
    minPrice: p.rooms[0]?.pricePerMonth ?? 0,
    rating: p.avgRating,
    amenities: p.amenities.map((a) => a.amenity.name),
  }));

  const prompt = `Given these hostels/PGs: ${JSON.stringify(propertyList)}
  
  Recommend the top 5 best matches for:
  - Budget: ₹${budget}/month
  - Preferred area: ${area || "any"}
  - Near college: ${college || "any"}
  - Required amenities: ${amenities?.join(", ") || "none specified"}
  
  Return ONLY a JSON array of property IDs in order of best match: ["id1","id2",...]`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 200,
  });

  const content = completion.choices[0].message.content ?? "[]";
  const ids = JSON.parse(content.match(/\[.*\]/s)?.[0] ?? "[]") as string[];
  const recommended = ids.map((id) => properties.find((p) => p.id === id)).filter(Boolean);

  return NextResponse.json({ properties: recommended });
}
