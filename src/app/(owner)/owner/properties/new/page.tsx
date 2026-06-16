import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyAccessToken } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";
import NewPropertyForm from "./NewPropertyForm";

export default async function NewPropertyPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) redirect("/login");
  verifyAccessToken(token);

  const areas = await prisma.area.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Add New Property</h1>
      <NewPropertyForm areas={areas} />
    </div>
  );
}
