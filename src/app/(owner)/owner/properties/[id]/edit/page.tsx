import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { verifyAccessToken } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";
import EditPropertyForm from "./EditPropertyForm";

export default async function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) redirect("/login");
  const { userId } = verifyAccessToken(token);
  const owner = await prisma.ownerProfile.findUnique({ where: { userId } });
  if (!owner) redirect("/login");

  const property = await prisma.property.findUnique({
    where: { id, ownerId: owner.id },
    include: { area: true, amenities: { include: { amenity: true } }, rooms: true },
  });
  if (!property) notFound();

  const areas = await prisma.area.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Edit Property</h1>
      <EditPropertyForm property={property} areas={areas} />
    </div>
  );
}
