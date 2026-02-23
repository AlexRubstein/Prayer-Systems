import Link from "next/link";

type Urgency = "LOW" | "NORMAL" | "HIGH" | "CRITICAL";
type RequestStatus = "SUBMITTED" | "APPROVED" | "REJECTED" | "ARCHIVED";

type Update = {
  id: string;
  content: string;
  isAnswered: boolean;
  createdAt: string;
  author?: { name: string };
};

type Request = {
  id: string;
  title: string;
  content: string;
  region: string;
  category: string;
  urgency: Urgency;
  status: RequestStatus;
  isPublished: boolean;
  isConfidential?: boolean;
  createdAt: string;
  updatedAt: string;
  author: { id: string; name: string; region: string | null };
  updates?: Update[];
};

const URGENCY_LABELS: Record<Urgency, string> = {
  LOW: "Low",
  NORMAL: "Normal",
  HIGH: "High",
  CRITICAL: "Critical",
};

const CATEGORY_LABELS: Record<string, string> = {
  HEALTH: "Health",
  FAMILY: "Family",
  MINISTRY: "Ministry",
  FINANCIAL: "Financial",
  PERSECUTION: "Persecution",
  TRAVEL: "Travel",
  WISDOM: "Wisdom",
  OTHER: "Other",
};

export function PrayerRequestCard({
  request,
  showStatus = false,
  showUpdates = true,
  showConfidential = false,
  linkToDetail = true,
}: {
  request: Request;
  showStatus?: boolean;
  showUpdates?: boolean;
  showConfidential?: boolean;
  linkToDetail?: boolean;
}) {
  const urgencyClass = `badge badge-urgency-${request.urgency.toLowerCase()}`;
  const statusClass = `badge badge-status-${request.status.toLowerCase()}`;
  const isConfidential = showConfidential && request.isConfidential;

  const content = (
    <div
      className={`card transition-colors ${isConfidential ? "card-confidential" : "hover:border-[var(--dark-wine)]/50"}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className={urgencyClass}>{URGENCY_LABELS[request.urgency]}</span>
        <span className="badge bg-[var(--accent-soft)] text-[var(--dark-wine)]">
          {CATEGORY_LABELS[request.category] ?? request.category}
        </span>
        {showStatus && <span className={statusClass}>{request.status}</span>}
        {request.isPublished && (
          <span className="badge bg-[var(--accent-soft)] text-[var(--success)]">Published</span>
        )}
        {isConfidential && (
          <span className="badge bg-[var(--accent-soft)] text-[var(--dark-wine)]" title="Not shown on public prayer feed">
            Confidential
          </span>
        )}
      </div>
      <h3 className="mt-3 font-semibold text-[var(--text)]">{request.title}</h3>
      <p className="mt-1 line-clamp-3 text-sm text-[var(--muted)]">{request.content}</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
        <span>{request.author.name}</span>
        <span>{request.region}</span>
        <span>{new Date(request.createdAt).toLocaleDateString()}</span>
      </div>
      {showUpdates && request.updates && request.updates.length > 0 && (
        <div className="mt-4 border-t border-[var(--border)] pt-3">
          <p className="text-xs font-medium text-[var(--muted)]">Updates</p>
          <ul className="mt-1 space-y-1">
            {request.updates.slice(0, 3).map((u) => (
              <li key={u.id} className="text-sm">
                <span className={u.isAnswered ? "text-[var(--success)]" : ""}>
                  {u.content.slice(0, 120)}
                  {u.content.length > 120 ? "..." : ""}
                  {u.isAnswered && " Answered"}
                </span>
              </li>
            ))}
            {request.updates.length > 3 && (
              <li className="text-xs text-[var(--muted)]">
                +{request.updates.length - 3} more
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );

  if (linkToDetail) {
    return <Link href={`/requests/${request.id}`}>{content}</Link>;
  }
  return content;
}
