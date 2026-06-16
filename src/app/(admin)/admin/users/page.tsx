import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyAccessToken } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";
import Badge from "@/components/ui/Badge";

export default async function AdminUsersPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) redirect("/login");
  const { role } = verifyAccessToken(token);
  if (role !== "ADMIN") redirect("/");

  const users = await prisma.user.findMany({
    include: { studentProfile: true, ownerProfile: true, _count: { select: { bookings: true } } },
    orderBy: { createdAt: "desc" },
  });

  const roleColor = { STUDENT: "info", OWNER: "success", ADMIN: "danger" } as const;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">All Users</h1>
        <span className="text-sm text-gray-500">{users.length} total</span>
      </div>
      <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              {["Name", "Email", "Role", "Verified", "Bookings", "Joined"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white dark:divide-gray-700 dark:bg-gray-900">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                <td className="px-4 py-3 font-medium">{u.studentProfile?.name ?? u.ownerProfile?.name ?? "—"}</td>
                <td className="px-4 py-3 text-gray-500">{u.email}</td>
                <td className="px-4 py-3"><Badge variant={roleColor[u.role]}>{u.role}</Badge></td>
                <td className="px-4 py-3">
                  <span className={u.isEmailVerified ? "text-green-600" : "text-yellow-600"}>
                    {u.isEmailVerified ? "✓ Yes" : "✗ No"}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">{u._count.bookings}</td>
                <td className="px-4 py-3 text-gray-400">{new Date(u.createdAt).toLocaleDateString("en-IN")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
