import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { Header } from "@/components/Header";
import { PrayerFeedClient } from "./PrayerFeedClient";

export const dynamic = "force-dynamic";

export default async function FeedPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "PRAYER_PARTNER" && user.role !== "STAFF") redirect("/dashboard");

  return (
    <div className="min-h-screen">
      <Header user={user} />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="text-2xl font-bold">Prayer Feed</h1>
        <p className="mt-1 text-[var(--muted)]">
          Approved and published requests. Filter and sort to focus your prayers.
        </p>
        <PrayerFeedClient />
      </main>
    </div>
  );
}
