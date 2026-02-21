import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { Header } from "@/components/Header";
import { StaffDashboardClient } from "./StaffDashboardClient";

export const dynamic = "force-dynamic";

export default async function StaffPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "STAFF") redirect("/dashboard");

  return (
    <div className="min-h-screen">
      <Header user={user} />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-2xl font-bold">Moderation dashboard</h1>
        <p className="mt-1 text-[var(--muted)]">
          Review submissions, approve or reject, publish to the feed, and export data.
        </p>
        <StaffDashboardClient />
      </main>
    </div>
  );
}
