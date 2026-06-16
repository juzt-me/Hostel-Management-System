import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { verifyAccessToken } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/utils/helpers";
import { Card, CardBody } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import ApprovePropertyButton from "./ApprovePropertyButton";
import { Users, Building2, BookOpen, IndianRupee } from "lucide-react";

export default async function AdminDashboard() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) redirect("/login");
  const { role } = verifyAccessToken(token);
  if (role !== "ADMIN") redirect("/");

  const [userCount, propertyCount, bookingCount, pendingProperties, recentBookings, revenue] = await Promise.all([
    prisma.user.count(),
    prisma.property.count(),
    prisma.booking.count(),
    prisma.property.findMany({ where: { isApproved: false }, include: { owner: true, area: true }, take: 10 }),
    prisma.booking.findMany({ include: { property: { select: { name: true } }, user: { include: { studentProfile: true } } }, orderBy: { createdAt: "desc" }, take: 10 }),
    prisma.payment.aggregate({ where: { status: "SUCCESS" }, _sum: { amount: true } }),
  ]);

  const statusColors = { PENDING: "warning", CONFIRMED: "success", CANCELLED: "danger", COMPLETED: "default" } as const;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-8 text-2xl font-bold">Admin Dashboard</h1>

      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { icon: <Users className="h-5 w-5 text-blue-600" />, label: "Total Users", value: userCount },
          { icon: <Building2 className="h-5 w-5 text-green-600" />, label: "Properties", value: propertyCount },
          { icon: <BookOpen className="h-5 w-5 text-purple-600" />, label: "Bookings", value: bookingCount },
          { icon: <IndianRupee className="h-5 w-5 text-yellow-600" />, label: "Revenue", value: formatCurrency(revenue._sum.amount ?? 0) },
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
        {/* Pending Approvals */}
        <Card>
          <CardBody>
            <h2 className="mb-3 font-semibold flex items-center gap-2">
              Pending Property Approvals
              {pendingProperties.length > 0 && (
                <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs text-white">{pendingProperties.length}</span>
              )}
            </h2>
            {pendingProperties.length === 0 ? (
              <p className="text-sm text-gray-400 py-4 text-center">No pending approvals</p>
            ) : (
              <div className="space-y-3">
                {pendingProperties.map((p) => (
                  <div key={p.id} className="flex items-center justify-between rounded-lg border border-gray-100 p-3 dark:border-gray-700">
                    <div>
                      <p className="font-medium text-sm">{p.name}</p>
                      <p className="text-xs text-gray-500">{p.owner.name} · {p.area.name} · {p.type}</p>
                    </div>
                    <ApprovePropertyButton propertyId={p.id} />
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
              <Link href="/admin/bookings" className="text-xs text-blue-600 hover:underline">View all</Link>
            </div>
            <div className="space-y-3">
              {recentBookings.map((b) => (
                <div key={b.id} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{b.user.studentProfile?.name ?? "Student"}</p>
                    <p className="text-xs text-gray-500">{b.property.name} · {formatCurrency(b.grandTotal)}</p>
                  </div>
                  <Badge variant={statusColors[b.status]}>{b.status}</Badge>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Admin Nav */}
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { href: "/admin/users", label: "Manage Users", icon: "👥" },
          { href: "/admin/properties", label: "All Properties", icon: "🏠" },
          { href: "/admin/bookings", label: "All Bookings", icon: "📋" },
          { href: "/admin/payments", label: "Payments", icon: "💰" },
        ].map((l) => (
          <Link key={l.href} href={l.href} className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white p-4 text-sm hover:border-blue-300 hover:shadow-sm dark:border-gray-700 dark:bg-gray-800 transition-all">
            <span>{l.icon}</span> {l.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
