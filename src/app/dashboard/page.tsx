import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { Header } from "@/components/Header";
import { MissionaryDashboardClient } from "./MissionaryDashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "MISSIONARY") redirect("/feed");

  return (
    <div className="min-h-screen">
      <Header user={user} />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="text-2xl font-bold">My prayer requests</h1>
        <p className="mt-1 text-[var(--muted)]">
          Create and manage your requests. Add updates and track approval status.
        </p>
        <MissionaryDashboardClient />
      </main>
    </div>
  );
}
