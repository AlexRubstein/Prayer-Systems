import { redirect, notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { Header } from "@/components/Header";
import { prisma } from "@/lib/prisma";
import { AddUpdateClient } from "./AddUpdateClient";
import { EditRequestClient } from "./EditRequestClient";

export const dynamic = "force-dynamic";

export default async function RequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const request = await prisma.prayerRequest.findUnique({
    where: { id },
    include: {
      author: { select: { id: true, name: true, region: true } },
      updates: {
        orderBy: { createdAt: "desc" },
        include: { author: { select: { name: true } } },
      },
    },
  });

  if (!request) notFound();

  if (user.role === "PRAYER_PARTNER") {
    if (request.status !== "APPROVED" || !request.isPublished || request.isConfidential)
      notFound();
  } else if (user.role === "MISSIONARY" && request.authorId !== user.id) {
    notFound();
  }

  const urgencyClass = `badge badge-urgency-${request.urgency.toLowerCase()}`;
  const categoryLabels: Record<string, string> = {
    HEALTH: "Health", FAMILY: "Family", MINISTRY: "Ministry", FINANCIAL: "Financial",
    PERSECUTION: "Persecution", TRAVEL: "Travel", WISDOM: "Wisdom", OTHER: "Other",
  };

  return (
    <div className="min-h-screen">
      <Header user={user} />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <div
          className={`card ${
            (user.role === "MISSIONARY" || user.role === "STAFF") && request.isConfidential
              ? "card-confidential"
              : ""
          }`}
        >
          <div className="flex flex-wrap gap-2">
            <span className={urgencyClass}>{request.urgency}</span>
            <span className="badge bg-[var(--accent-soft)] text-[var(--dark-wine)]">
              {categoryLabels[request.category] ?? request.category}
            </span>
            {(user.role === "MISSIONARY" || user.role === "STAFF") && (
              <span className={`badge badge-status-${request.status.toLowerCase()}`}>
                {request.status}
              </span>
            )}
            {(user.role === "MISSIONARY" || user.role === "STAFF") && request.isConfidential && (
              <span className="badge bg-[var(--accent-soft)] text-[var(--dark-wine)]" title="Not shown on public prayer feed">
                Confidential
              </span>
            )}
          </div>
          <h1 className="mt-4 text-2xl font-bold">{request.title}</h1>
          <p className="mt-2 whitespace-pre-wrap text-[var(--muted)]">{request.content}</p>
          <div className="mt-4 flex gap-4 text-sm text-[var(--muted)]">
            <span>{request.author.name}</span>
            <span>{request.region}</span>
            <span>{new Date(request.createdAt).toLocaleString()}</span>
          </div>
          {user.role === "MISSIONARY" && request.authorId === user.id && request.status === "SUBMITTED" && (
            <EditRequestClient
              request={{
                id: request.id,
                title: request.title,
                content: request.content,
                region: request.region,
                category: request.category,
                urgency: request.urgency,
                isConfidential: request.isConfidential,
              }}
            />
          )}
        </div>

        <div className="mt-8">
          <h2 className="text-lg font-semibold">Update history</h2>
          {request.updates.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--muted)]">No updates yet.</p>
          ) : (
            <ul className="mt-3 space-y-4">
              {request.updates.map((u) => (
                <li key={u.id} className="card border-l-4 border-l-[var(--dark-wine)]">
                  <p className={u.isAnswered ? "text-[var(--success)]" : ""}>
                    {u.content}
                    {u.isAnswered && " ✓ Answered"}
                  </p>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {u.author.name} · {new Date(u.createdAt).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {(user.role === "MISSIONARY" && request.authorId === user.id) || user.role === "STAFF" ? (
          <div className="mt-8">
            <AddUpdateClient requestId={request.id} />
          </div>
        ) : null}
      </main>
    </div>
  );
}
