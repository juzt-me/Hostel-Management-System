import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyAccessToken } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/utils/helpers";
import Badge from "@/components/ui/Badge";
import { Card, CardBody } from "@/components/ui/Card";
import { IndianRupee, CheckCircle, XCircle, Clock } from "lucide-react";

export default async function AdminPaymentsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) redirect("/login");
  const { role } = verifyAccessToken(token);
  if (role !== "ADMIN") redirect("/");

  const [payments, stats] = await Promise.all([
    prisma.payment.findMany({
      include: {
        booking: {
          include: {
            user: { include: { studentProfile: true } },
            property: { select: { name: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.payment.groupBy({
      by: ["status"],
      _count: { _all: true },
      _sum: { amount: true },
    }),
  ]);

  const totalRevenue = stats.find((s) => s.status === "SUCCESS")?._sum.amount ?? 0;
  const successCount = stats.find((s) => s.status === "SUCCESS")?._count._all ?? 0;
  const failedCount = stats.find((s) => s.status === "FAILED")?._count._all ?? 0;
  const pendingCount = stats.find((s) => s.status === "PENDING")?._count._all ?? 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Payments</h1>
        <span className="text-sm text-gray-500">{payments.length} total</span>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { icon: <IndianRupee className="h-5 w-5 text-green-600" />, label: "Total Revenue", value: formatCurrency(totalRevenue) },
          { icon: <CheckCircle className="h-5 w-5 text-green-600" />, label: "Successful", value: successCount },
          { icon: <XCircle className="h-5 w-5 text-red-600" />, label: "Failed", value: failedCount },
          { icon: <Clock className="h-5 w-5 text-yellow-600" />, label: "Pending", value: pendingCount },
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

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              {["Student", "Property", "Amount", "Razorpay Order ID", "Payment ID", "Status", "Date"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white dark:divide-gray-700 dark:bg-gray-900">
            {payments.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                <td className="px-4 py-3 font-medium">{p.booking.user.studentProfile?.name ?? "Student"}</td>
                <td className="px-4 py-3 max-w-[160px] truncate text-gray-500">{p.booking.property.name}</td>
                <td className="px-4 py-3 font-semibold text-blue-600">{formatCurrency(p.amount)}</td>
                <td className="px-4 py-3 text-xs text-gray-400 font-mono">{p.razorpayOrderId ?? "—"}</td>
                <td className="px-4 py-3 text-xs text-gray-400 font-mono">{p.razorpayPaymentId ?? "—"}</td>
                <td className="px-4 py-3">
                  <Badge variant={p.status === "SUCCESS" ? "success" : p.status === "FAILED" ? "danger" : p.status === "REFUNDED" ? "info" : "warning"}>
                    {p.status}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-gray-400">{new Date(p.createdAt).toLocaleDateString("en-IN")}</td>
              </tr>
            ))}
            {payments.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">No payments found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
