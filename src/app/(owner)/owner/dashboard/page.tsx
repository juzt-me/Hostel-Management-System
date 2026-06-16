import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { verifyAccessToken } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/utils/helpers";
import { Card, CardBody } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { Building2, IndianRupee, Users, Plus } from "lucide-react";

export default async function OwnerDashboard() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) redirect("/login");
  const { userId } = verifyAccessToken(token);

  const owner = await prisma.ownerProfile.findUnique({ where: { userId } });
  if (!owner) redirect("/login");

  const [properties, bookings] = await Promise.all([
    prisma.property.findMany({
      where: { ownerId: owner.id },
      include: { _count: { select: { bookings: true, rooms: true } }, area: true },
    }),
    prisma.booking.findMany({
      where: { property: { ownerId: owner.id } },
      include: { property: { select: { name: true } }, user: { include: { studentProfile: true } } },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  const totalRevenue = bookings.filter((b) => b.status === "CONFIRMED" || b.status === "COMPLETED").reduce((s, b) => s + b.grandTotal, 0);
  const activeBookings = bookings.filter((b) => b.status === "CONFIRMED").length;
  const pendingBookings = bookings.filter((b) => b.status === "PENDING").length;

  const statusColors = { PENDING: "warning", CONFIRMED: "success", CANCELLED: "danger", COMPLETED: "default" } as const;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Welcome, {owner.name} 🏢</h1>
          <p className="text-sm text-gray-500 mt-1">Owner Dashboard</p>
        </div>
        <Link href="/owner/properties/new" className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
          <Plus className="h-4 w-4" /> Add Property
        </Link>
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { icon: <Building2 className="h-5 w-5 text-blue-600" />, label: "Properties", value: properties.length },
          { icon: <Users className="h-5 w-5 text-green-600" />, label: "Active Bookings", value: activeBookings },
          { icon: <Users className="h-5 w-5 text-yellow-500" />, label: "Pending", value: pendingBookings },
          { icon: <IndianRupee className="h-5 w-5 text-purple-600" />, label: "Total Revenue", value: formatCurrency(totalRevenue) },
        ].map((s) => (
          <Card key={s.label}>
            <CardBody className="flex items-center gap-3">
              <div className="rounded-lg bg-gray-50 p-2 dark:bg-gray-700">{s.icon}</div>
              <div>
                <p className="text-xl font-bold">{s.value}</p>
                <p className="text-xs text-gray-500">{s.label}</p>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Properties */}
        <Card>
          <CardBody>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">My Properties</h2>
              <Link href="/owner/properties" className="text-xs text-blue-600 hover:underline">Manage</Link>
            </div>
            {properties.length === 0 ? (
              <div className="py-6 text-center text-gray-400">
                <p className="mb-3">No properties yet</p>
                <Link href="/owner/properties/new" className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">
                  Add First Property
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {properties.map((p) => (
                  <div key={p.id} className="flex items-center justify-between rounded-lg border border-gray-100 p-3 dark:border-gray-700">
                    <div>
                      <p className="font-medium text-sm">{p.name}</p>
                      <p className="text-xs text-gray-500">{p.area.name} · {p._count.rooms} rooms · {p._count.bookings} bookings</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={p.isApproved ? "success" : "warning"}>{p.isApproved ? "Approved" : "Pending"}</Badge>
                      <Link href={`/owner/properties/${p.id}/edit`} className="text-xs text-blue-600 hover:underline">Edit</Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        {/* Recent Bookings */}
        <Card>
          <CardBody>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">Recent Bookings</h2>
              <Link href="/owner/bookings" className="text-xs text-blue-600 hover:underline">View all</Link>
            </div>
            {bookings.length === 0 ? (
              <p className="py-6 text-center text-gray-400 text-sm">No bookings yet</p>
            ) : (
              <div className="space-y-3">
                {bookings.slice(0, 5).map((b) => (
                  <div key={b.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{b.user.studentProfile?.name ?? "Student"}</p>
                      <p className="text-xs text-gray-500">{b.property.name} · {formatCurrency(b.grandTotal)}</p>
                    </div>
                    <Badge variant={statusColors[b.status]}>{b.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
