import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <h1 className="text-2xl font-bold text-[var(--ink-black)]">Page not found</h1>
      <p className="mt-2 text-[var(--muted)]">The page you're looking for doesn't exist or has been moved.</p>
      <Link href="/" className="btn-primary mt-6">
        Back to home
      </Link>
    </div>
  );
}
