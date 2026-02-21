"use client";

import Link from "next/link";

type User = { name: string; role: string };

export function Header({ user }: { user: User | null }) {
  if (!user) return null;

  const nav: { href: string; label: string }[] = [];
  if (user.role === "PRAYER_PARTNER") nav.push({ href: "/feed", label: "Prayer Feed" });
  if (user.role === "MISSIONARY") nav.push({ href: "/dashboard", label: "My Requests" });
  if (user.role === "STAFF") {
    nav.push({ href: "/staff", label: "Moderation" });
    nav.push({ href: "/feed", label: "Feed" });
  }

  async function logout() {
    const res = await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
    });
    if (res.ok) {
      window.location.href = "/";
    }
  }

  return (
    <header className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--white)]/95 backdrop-blur shadow-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="font-semibold text-[var(--ink-black)]">
          HeartCry&apos;s Prayer Network
        </Link>
        <nav className="flex items-center gap-4">
          {nav.map(({ href, label }) => (
            <Link key={href} href={href} className="btn-ghost text-sm">
              {label}
            </Link>
          ))}
          <span className="text-sm text-[var(--muted)]">{user.name}</span>
          <button type="button" onClick={logout} className="btn-ghost text-sm">
            Log out
          </button>
        </nav>
      </div>
    </header>
  );
}
