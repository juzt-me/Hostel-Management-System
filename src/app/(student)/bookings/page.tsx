import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { verifyAccessToken } from "@/lib/jwt";
import { getUserBookings } from "@/services/booking.service";
import { formatCurrency } from "@/utils/helpers";
import { Card, CardBody } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import CancelButton from "./CancelButton";
import PaymentSuccessBanner from "./PaymentSuccessBanner";
import { CheckCircle2 } from "lucide-react";

const statusColors = {
  PENDING: "warning",
  CONFIRMED: "success",
  CANCELLED: "danger",
  COMPLETED: "default",
} as const;

interface PageProps {
  searchParams: Promise<{ success?: string }>;
}

export default async function BookingsPage({ searchParams }: PageProps) {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) redirect("/login");

  const { userId } = verifyAccessToken(token);
  const bookings = await getUserBookings(userId);
  const { success } = await searchParams;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">My Bookings</h1>

      {/* Payment success banner */}
      {success && <PaymentSuccessBanner bookingId={success} />}

      {bookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center text-gray-400">
          <CheckCircle2 className="mb-3 h-14 w-14 text-gray-200" />
          <p className="font-medium">No bookings yet</p>
          <Link href="/properties" className="mt-3 text-sm text-blue-600 hover:underline">
            Browse properties →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <Card key={b.id}>
              <CardBody>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="font-semibold truncate">{b.property.name}</h3>
                      <Badge variant={statusColors[b.status]}>{b.status}</Badge>
                    </div>

                    <div className="space-y-0.5 text-sm text-gray-500">
                      <p>Room {b.room.roomNumber} · {b.room.type} Sharing</p>
                      <p>
                        Check-in: <span className="font-medium text-gray-700 dark:text-gray-300">{new Date(b.checkInDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                        {" "}· {b.durationMonths} month{b.durationMonths > 1 ? "s" : ""}
                      </p>
                      <p>
                        Payment:{" "}
                        <span className={
                          b.payment?.status === "SUCCESS" ? "font-medium text-green-600" :
                          b.payment?.status === "REFUNDED" ? "font-medium text-orange-500" :
                          "font-medium text-yellow-600"
                        }>
                          {b.payment?.status ?? "Pending"}
                        </span>
                        {b.payment?.razorpayPaymentId && (
                          <span className="ml-2 font-mono text-xs text-gray-400">
                            {b.payment.razorpayPaymentId}
                          </span>
                        )}
                      </p>
                    </div>

                    <p className="mt-2 text-lg font-bold text-blue-600">
                      {formatCurrency(b.grandTotal)}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    {(b.status === "PENDING" || b.status === "CONFIRMED") && (
                      <CancelButton bookingId={b.id} />
                    )}
                    {b.status === "PENDING" && !b.payment?.razorpayPaymentId && (
                      <Link
                        href={`/properties/${b.propertyId}`}
                        className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                      >
                        Pay Now
                      </Link>
                    )}
                  </div>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
