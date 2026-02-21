import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import Link from "next/link";
import { LandingHeader } from "@/components/LandingHeader";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) {
    if (user.role === "PRAYER_PARTNER") redirect("/feed");
    if (user.role === "MISSIONARY") redirect("/dashboard");
    if (user.role === "STAFF") redirect("/staff");
    redirect("/feed");
  }
  return (
    <div className="flex min-h-screen flex-col">
      <LandingHeader />
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg text-center">
          <h1 className="text-3xl font-bold tracking-tight text-[var(--ink-black)] md:text-4xl">
            Join HeartCry&apos;s Prayer Network
          </h1>
          <p className="mt-4 text-[var(--muted)]">
            Pray for missionaries and their families around the world. Stay updated on prayer requests and see how God is answering.
          </p>
          <p className="mt-6 text-sm font-medium text-[var(--ink-black)]">
            Sign in or register as a prayer partner to get started.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <Link href="/login" className="btn-primary">
              Sign in
            </Link>
            <Link href="/register" className="btn-secondary">
              Register
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
