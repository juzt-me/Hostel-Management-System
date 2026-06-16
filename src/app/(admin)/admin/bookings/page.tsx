import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { verifyAccessToken } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/utils/helpers";
import Badge from "@/components/ui/Badge";

const statusColors = { PENDING: "warning", CONFIRMED: "success", CANCELLED: "danger", COMPLETED: "default" } as const;

export default async function AdminBookingsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) redirect("/login");
  const { role } = verifyAccessToken(token);
  if (role !== "ADMIN") redirect("/");

  const bookings = await prisma.booking.findMany({
    include: {
      user: { include: { studentProfile: true } },
      property: { select: { id: true, name: true } },
      room: { select: { roomNumber: true, type: true } },
      payment: { select: { status: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">All Bookings</h1>
        <span className="text-sm text-gray-500">{bookings.length} total</span>
      </div>
      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              {["Student", "Property", "Room", "Check-in", "Duration", "Total", "Status", "Payment"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white dark:divide-gray-700 dark:bg-gray-900">
            {bookings.map((b) => (
              <tr key={b.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                <td className="px-4 py-3 font-medium">{b.user.studentProfile?.name ?? "Student"}</td>
                <td className="px-4 py-3 max-w-[160px] truncate">
                  <Link href={`/properties/${b.property.id}`} className="text-blue-600 hover:underline">
                    {b.property.name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-gray-500">#{b.room.roomNumber} · {b.room.type}</td>
                <td className="px-4 py-3 text-gray-500">{new Date(b.checkInDate).toLocaleDateString("en-IN")}</td>
                <td className="px-4 py-3 text-center">{b.durationMonths}m</td>
                <td className="px-4 py-3 font-semibold text-blue-600">{formatCurrency(b.grandTotal)}</td>
                <td className="px-4 py-3"><Badge variant={statusColors[b.status]}>{b.status}</Badge></td>
                <td className="px-4 py-3">
                  {b.payment ? (
                    <Badge variant={b.payment.status === "SUCCESS" ? "success" : b.payment.status === "FAILED" ? "danger" : "warning"}>
                      {b.payment.status}
                    </Badge>
                  ) : (
                    <span className="text-gray-400 text-xs">—</span>
                  )}
                </td>
              </tr>
            ))}
            {bookings.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-400">No bookings found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
