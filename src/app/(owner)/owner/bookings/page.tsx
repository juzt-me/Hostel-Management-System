import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyAccessToken } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/utils/helpers";
import { Card, CardBody } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { CalendarDays } from "lucide-react";

const statusColors = { PENDING: "warning", CONFIRMED: "success", CANCELLED: "danger", COMPLETED: "default" } as const;

export default async function OwnerBookingsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) redirect("/login");
  const { userId } = verifyAccessToken(token);
  const owner = await prisma.ownerProfile.findUnique({ where: { userId } });
  if (!owner) redirect("/login");

  const bookings = await prisma.booking.findMany({
    where: { property: { ownerId: owner.id } },
    include: {
      property: { select: { name: true } },
      room: { select: { roomNumber: true, type: true } },
      user: { include: { studentProfile: true } },
      payment: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">All Bookings</h1>
      {bookings.length === 0 ? (
        <Card><CardBody className="py-16 text-center text-gray-400">
          <CalendarDays className="mx-auto mb-3 h-12 w-12 text-gray-200" />
          <p>No bookings yet</p>
        </CardBody></Card>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <Card key={b.id}><CardBody>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h3 className="font-semibold">{b.property.name}</h3>
                    <Badge variant={statusColors[b.status]}>{b.status}</Badge>
                  </div>
                  <div className="space-y-0.5 text-sm text-gray-500">
                    <p>Student: <span className="font-medium text-gray-700 dark:text-gray-300">{b.user.studentProfile?.name ?? b.user.email}</span></p>
                    <p>Room {b.room.roomNumber} · {b.room.type} Sharing</p>
                    <p>Check-in: {new Date(b.checkInDate).toLocaleDateString("en-IN")} · {b.durationMonths} month(s)</p>
                    <p>Payment: <span className={b.payment?.status === "SUCCESS" ? "text-green-600 font-medium" : "text-yellow-600 font-medium"}>{b.payment?.status ?? "Pending"}</span></p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-blue-600">{formatCurrency(b.grandTotal)}</p>
                  <p className="text-xs text-gray-400">{new Date(b.createdAt).toLocaleDateString("en-IN")}</p>
                </div>
              </div>
            </CardBody></Card>
          ))}
        </div>
      )}
    </div>
  );
}
