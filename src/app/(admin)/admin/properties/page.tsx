import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { verifyAccessToken } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/utils/helpers";
import { Card, CardBody } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import ApprovePropertyButton from "../dashboard/ApprovePropertyButton";
import { Eye } from "lucide-react";

export default async function AdminPropertiesPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) redirect("/login");
  const { role } = verifyAccessToken(token);
  if (role !== "ADMIN") redirect("/");

  const properties = await prisma.property.findMany({
    include: { owner: true, area: true, rooms: { take: 1, orderBy: { pricePerMonth: "asc" } }, _count: { select: { bookings: true, reviews: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">All Properties</h1>
        <span className="text-sm text-gray-500">{properties.length} total</span>
      </div>
      <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              {["Property", "Owner", "Area", "Type", "Price", "Bookings", "Status", "Actions"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white dark:divide-gray-700 dark:bg-gray-900">
            {properties.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                <td className="px-4 py-3 font-medium max-w-[180px] truncate">{p.name}</td>
                <td className="px-4 py-3 text-gray-500">{p.owner.name}</td>
                <td className="px-4 py-3 text-gray-500">{p.area.name}</td>
                <td className="px-4 py-3 text-gray-500">{p.type}</td>
                <td className="px-4 py-3 text-blue-600 font-medium">{p.rooms[0] ? formatCurrency(p.rooms[0].pricePerMonth) : "—"}</td>
                <td className="px-4 py-3 text-center">{p._count.bookings}</td>
                <td className="px-4 py-3">
                  <Badge variant={p.isApproved ? "success" : "warning"}>{p.isApproved ? "Approved" : "Pending"}</Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Link href={`/properties/${p.id}`} className="rounded p-1 text-gray-400 hover:text-blue-600"><Eye className="h-4 w-4" /></Link>
                    {!p.isApproved && <ApprovePropertyButton propertyId={p.id} />}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
