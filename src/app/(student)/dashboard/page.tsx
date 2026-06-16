import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { verifyAccessToken } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/utils/helpers";
import { Card, CardBody } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { CalendarDays, Heart, ShoppingCart, Bell, BookOpen, Clock } from "lucide-react";

async function getDashboardData(userId: string) {
  const [bookings, cart, wishlist, notifications] = await Promise.all([
    prisma.booking.findMany({
      where: { userId },
      include: { property: { select: { name: true, images: true, area: true } } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.cart.findUnique({ where: { userId }, include: { _count: { select: { items: true } } } }),
    prisma.wishlist.findUnique({ where: { userId }, include: { _count: { select: { items: true } } } }),
    prisma.notification.findMany({ where: { userId, isRead: false }, take: 5, orderBy: { createdAt: "desc" } }),
  ]);
  return { bookings, cart, wishlist, notifications };
}

export default async function StudentDashboard() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) redirect("/login");

  const { userId } = verifyAccessToken(token);
  const profile = await prisma.studentProfile.findUnique({ where: { userId } });
  const { bookings, cart, wishlist, notifications } = await getDashboardData(userId);

  const activeBooking = bookings.find((b) => b.status === "CONFIRMED");
  const statusColors = { PENDING: "warning", CONFIRMED: "success", CANCELLED: "danger", COMPLETED: "default" } as const;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Welcome back, {profile?.name ?? "Student"} 👋
          </h1>
          <p className="text-sm text-gray-500 mt-1">{profile?.collegeName ?? "Your Smart Stay dashboard"}</p>
        </div>
        <Link href="/profile" className="text-sm text-blue-600 hover:underline">Edit Profile</Link>
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { icon: <BookOpen className="h-5 w-5 text-blue-600" />, label: "Total Bookings", value: bookings.length, href: "/bookings" },
          { icon: <CalendarDays className="h-5 w-5 text-green-600" />, label: "Active Booking", value: activeBooking ? 1 : 0, href: "/bookings" },
          { icon: <Heart className="h-5 w-5 text-red-500" />, label: "Wishlist", value: wishlist?._count.items ?? 0, href: "/wishlist" },
          { icon: <ShoppingCart className="h-5 w-5 text-purple-500" />, label: "Cart Items", value: cart?._count.items ?? 0, href: "/cart" },
        ].map((s) => (
          <Link key={s.label} href={s.href}>
            <Card className="hover:border-blue-300 transition-colors cursor-pointer">
              <CardBody className="flex items-center gap-3">
                <div className="rounded-lg bg-gray-50 p-2 dark:bg-gray-700">{s.icon}</div>
                <div>
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-xs text-gray-500">{s.label}</p>
                </div>
              </CardBody>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Active Booking */}
        {activeBooking && (
          <Card>
            <CardBody>
              <h2 className="mb-3 font-semibold flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-green-600" /> Active Booking
              </h2>
              <div className="flex items-start gap-3">
                <div className="flex-1">
                  <p className="font-medium">{activeBooking.property.name}</p>
                  <p className="text-sm text-gray-500">{activeBooking.property.area.name}, Coimbatore</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Check-in: {new Date(activeBooking.checkInDate).toLocaleDateString("en-IN")}
                    · {activeBooking.durationMonths} month(s)
                  </p>
                  <p className="mt-2 font-semibold text-blue-600">{formatCurrency(activeBooking.grandTotal)}</p>
                </div>
                <Badge variant="success">Active</Badge>
              </div>
            </CardBody>
          </Card>
        )}

        {/* Recent Bookings */}
        <Card>
          <CardBody>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold flex items-center gap-2">
                <Clock className="h-4 w-4" /> Recent Bookings
              </h2>
              <Link href="/bookings" className="text-xs text-blue-600 hover:underline">View all</Link>
            </div>
            {bookings.length === 0 ? (
              <p className="text-sm text-gray-400 py-4 text-center">No bookings yet. <Link href="/properties" className="text-blue-600">Browse properties</Link></p>
            ) : (
              <div className="space-y-3">
                {bookings.slice(0, 4).map((b) => (
                  <div key={b.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium line-clamp-1">{b.property.name}</p>
                      <p className="text-xs text-gray-400">{new Date(b.createdAt).toLocaleDateString("en-IN")}</p>
                    </div>
                    <Badge variant={statusColors[b.status]}>{b.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        {/* Notifications */}
        {notifications.length > 0 && (
          <Card>
            <CardBody>
              <h2 className="mb-3 font-semibold flex items-center gap-2">
                <Bell className="h-4 w-4 text-yellow-500" /> Notifications
              </h2>
              <div className="space-y-3">
                {notifications.map((n) => (
                  <div key={n.id} className="flex gap-2">
                    <div className="h-2 w-2 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium">{n.title}</p>
                      <p className="text-xs text-gray-500">{n.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        )}

        {/* Quick Links */}
        <Card>
          <CardBody>
            <h2 className="mb-3 font-semibold">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-2">
              {[
                { href: "/properties", label: "Browse Properties", icon: "🏠" },
                { href: "/roommate", label: "Find Roommate", icon: "👥" },
                { href: "/wishlist", label: "My Wishlist", icon: "❤️" },
                { href: "/profile", label: "Edit Profile", icon: "👤" },
              ].map((l) => (
                <Link key={l.href} href={l.href} className="flex items-center gap-2 rounded-lg border border-gray-200 p-3 text-sm hover:border-blue-300 hover:bg-blue-50 dark:border-gray-700 dark:hover:bg-blue-900/20 transition-colors">
                  <span>{l.icon}</span> {l.label}
                </Link>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
