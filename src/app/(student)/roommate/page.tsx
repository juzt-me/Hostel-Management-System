import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyAccessToken } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";
import { getRoommateMatchScore } from "@/utils/helpers";
import { Card, CardBody } from "@/components/ui/Card";
import RoommateForm from "./RoommateForm";

export default async function RoommatePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) redirect("/login");
  const { userId } = verifyAccessToken(token);

  const myProfile = await prisma.roommateMatch.findUnique({ where: { userId } });
  const allProfiles = myProfile
    ? await prisma.roommateMatch.findMany({
        where: { userId: { not: userId } },
        include: { user: { include: { studentProfile: true } } },
      })
    : [];

  const matches = myProfile
    ? allProfiles
        .map((p) => ({
          ...p,
          score: getRoommateMatchScore(
            myProfile as unknown as Record<string, string | null>,
            p as unknown as Record<string, string | null>
          ),
        }))
        .filter((m) => m.score >= 50)
        .sort((a, b) => b.score - a.score)
        .slice(0, 10)
    : [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold">Roommate Matching</h1>
      <p className="mb-6 text-gray-500 text-sm">Find compatible roommates based on college, lifestyle, and preferences.</p>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 font-semibold">Your Preferences</h2>
          <RoommateForm initialData={myProfile} />
        </div>

        <div>
          <h2 className="mb-3 font-semibold">Top Matches ({matches.length})</h2>
          {!myProfile ? (
            <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-gray-400">
              Fill in your preferences to see matches
            </div>
          ) : matches.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-gray-400">
              No matches found yet. More students joining soon!
            </div>
          ) : (
            <div className="space-y-3">
              {matches.map((m) => (
                <Card key={m.id}>
                  <CardBody>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600 font-bold flex-shrink-0">
                        {m.user.studentProfile?.name?.[0] ?? "S"}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{m.user.studentProfile?.name ?? "Student"}</p>
                        <p className="text-xs text-gray-500">{m.college} · {m.department}</p>
                      </div>
                      <div className="text-right">
                        <div className={`text-lg font-bold ${m.score >= 90 ? "text-green-600" : m.score >= 70 ? "text-blue-600" : "text-yellow-600"}`}>
                          {m.score}%
                        </div>
                        <p className="text-xs text-gray-400">match</p>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {[m.foodPreference, m.studySchedule, m.sleepSchedule].filter(Boolean).map((tag) => (
                        <span key={tag} className="rounded-full bg-gray-100 px-2 py-0.5 text-xs dark:bg-gray-700">{tag}</span>
                      ))}
                    </div>
                  </CardBody>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
