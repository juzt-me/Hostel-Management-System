import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { verifyAccessToken } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/utils/helpers";
import { Card, CardBody } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { Plus, Pencil, Eye, Star } from "lucide-react";
import DeletePropertyButton from "./DeletePropertyButton";

export default async function OwnerPropertiesPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) redirect("/login");
  const { userId } = verifyAccessToken(token);
  const owner = await prisma.ownerProfile.findUnique({ where: { userId } });
  if (!owner) redirect("/login");

  const properties = await prisma.property.findMany({
    where: { ownerId: owner.id },
    include: {
      area: true,
      rooms: { orderBy: { pricePerMonth: "asc" } },
      _count: { select: { bookings: true, reviews: true, rooms: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Properties</h1>
        <Link href="/owner/properties/new" className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
          <Plus className="h-4 w-4" /> Add Property
        </Link>
      </div>
      {properties.length === 0 ? (
        <Card><CardBody className="py-16 text-center">
          <p className="text-gray-400 mb-4">No properties yet</p>
          <Link href="/owner/properties/new" className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700">Add Your First Property</Link>
        </CardBody></Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {properties.map((p) => (
            <Card key={p.id}><CardBody>
              <div className="mb-3 flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold truncate">{p.name}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">{p.area.name} · {p.type}</p>
                </div>
                <Badge variant={p.isApproved ? "success" : "warning"}>{p.isApproved ? "Approved" : "Pending"}</Badge>
              </div>
              {/* Rating */}
              <div className="mb-3 flex items-center gap-1.5">
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`h-3.5 w-3.5 ${i < Math.round(p.avgRating) ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`} />
                  ))}
                </div>
                <span className="text-xs font-medium">{p.avgRating.toFixed(1)}</span>
                <span className="text-xs text-gray-400">({p.totalReviews} reviews)</span>
              </div>

              <div className="mb-4 grid grid-cols-3 gap-2 text-center text-xs">
                {[{ v: p._count.rooms, l: "Rooms" }, { v: p._count.bookings, l: "Bookings" }, { v: p._count.reviews, l: "Reviews" }].map((s) => (
                  <div key={s.l} className="rounded-lg bg-gray-50 p-2 dark:bg-gray-700">
                    <p className="font-bold text-base">{s.v}</p>
                    <p className="text-gray-500">{s.l}</p>
                  </div>
                ))}
              </div>

              {/* Available rooms & price */}
              {p.rooms.length > 0 && (() => {
                const available = p.rooms.filter((r) => r.availableBeds > 0);
                const cheapest = p.rooms.reduce((a, b) => a.pricePerMonth < b.pricePerMonth ? a : b);
                return (
                  <div className="mb-4 flex items-center justify-between text-sm">
                    <span className={`font-medium ${available.length > 0 ? "text-green-600" : "text-red-500"}`}>
                      {available.length > 0 ? `${available.length} room${available.length > 1 ? "s" : ""} available` : "No rooms available"}
                    </span>
                    <span className="font-semibold text-blue-600">From {formatCurrency(cheapest.pricePerMonth)}/mo</span>
                  </div>
                );
              })()}
              <div className="flex gap-2">
                <Link href={`/properties/${p.id}`} className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700">
                  <Eye className="h-3.5 w-3.5" /> View
                </Link>
                <Link href={`/owner/properties/${p.id}/edit`} className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700">
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Link>
                <DeletePropertyButton propertyId={p.id} />
              </div>
            </CardBody></Card>
          ))}
        </div>
      )}
    </div>
  );
}
