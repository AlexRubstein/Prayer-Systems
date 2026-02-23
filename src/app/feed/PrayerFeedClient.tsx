"use client";

import { useEffect, useMemo, useState } from "react";
import { PrayerRequestCard } from "@/components/PrayerRequestCard";
import { WorldMap } from "@/components/WorldMap";

const SORT_OPTIONS = [
  { value: "createdAt", label: "Date" },
  { value: "missionary", label: "Missionary" },
  { value: "urgency", label: "Urgency" },
  { value: "region", label: "Region" },
  { value: "category", label: "Category" },
];
const CATEGORIES = ["HEALTH", "FAMILY", "MINISTRY", "FINANCIAL", "PERSECUTION", "TRAVEL", "WISDOM", "OTHER"];
const URGENCIES = ["LOW", "NORMAL", "HIGH", "CRITICAL"];
const CATEGORY_LABELS: Record<string, string> = {
  HEALTH: "Health", FAMILY: "Family", MINISTRY: "Ministry", FINANCIAL: "Financial",
  PERSECUTION: "Persecution", TRAVEL: "Travel", WISDOM: "Wisdom", OTHER: "Other",
};
const URGENCY_LABELS: Record<string, string> = {
  LOW: "Low", NORMAL: "Normal", HIGH: "High", CRITICAL: "Critical",
};

type FeedTab = "current" | "answered";

export function PrayerFeedClient() {
  const [feedTab, setFeedTab] = useState<FeedTab>("current");
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [missionaryId, setMissionaryId] = useState("");
  const [missionaries, setMissionaries] = useState<{ id: string; name: string }[]>([]);
  const [region, setRegion] = useState("");
  const [category, setCategory] = useState("");
  const [urgency, setUrgency] = useState("");
  const [sort, setSort] = useState("createdAt");
  const [order, setOrder] = useState<"asc" | "desc">("desc");

  useEffect(() => {
    const params = new URLSearchParams();
    params.set("view", "feed");
    if (feedTab === "answered") params.set("answered", "true");
    else params.set("excludeAnswered", "true");
    if (missionaryId) params.set("missionaryId", missionaryId);
    if (region) params.set("region", region);
    if (category) params.set("category", category);
    if (urgency) params.set("urgency", urgency);
    params.set("sort", sort);
    params.set("order", order);
    setLoading(true);
    fetch(`/api/prayer-requests?${params}`, { credentials: "same-origin" })
      .then((r) => r.json())
      .then((data) => {
        setRequests(data.requests || []);
      })
      .finally(() => setLoading(false));
  }, [feedTab, missionaryId, region, category, urgency, sort, order]);

  useEffect(() => {
    fetch("/api/users/missionaries", { credentials: "same-origin" })
      .then((r) => r.json())
      .then((data) => setMissionaries(data.missionaries || []))
      .catch(() => {});
  }, []);

  const regions = Array.from(new Set(requests.map((r) => r.region).filter(Boolean))) as string[];

  const regionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    requests.forEach((r) => {
      if (r.region) {
        counts[r.region] = (counts[r.region] ?? 0) + 1;
      }
    });
    return counts;
  }, [requests]);

  const [quickViewRequest, setQuickViewRequest] = useState<any>(null);

  return (
    <div className="mt-6 space-y-6">
      <section aria-label="Prayer requests by region">
        <WorldMap
          regionCounts={regionCounts}
          selectedRegion={region}
          onRegionClick={setRegion}
          requests={requests}
          onRequestClick={setQuickViewRequest}
        />
      </section>
      <div className="flex border-b border-[var(--border)] gap-1">
        <button
          type="button"
          onClick={() => setFeedTab("current")}
          className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
            feedTab === "current"
              ? "bg-[var(--card-bg)] border border-[var(--border)] border-b-transparent -mb-px text-[var(--text)]"
              : "text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--accent-soft)]"
          }`}
        >
          Current
        </button>
        <button
          type="button"
          onClick={() => setFeedTab("answered")}
          className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
            feedTab === "answered"
              ? "bg-[var(--card-bg)] border border-[var(--border)] border-b-transparent -mb-px text-[var(--text)]"
              : "text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--accent-soft)]"
          }`}
        >
          Answered
        </button>
      </div>

      <div className="card flex flex-wrap gap-4">
        <div>
          <label className="label">Missionary</label>
          <select
            className="input w-48"
            value={missionaryId}
            onChange={(e) => setMissionaryId(e.target.value)}
          >
            <option value="">All</option>
            {missionaries.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Region</label>
          <select
            className="input w-40"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
          >
            <option value="">All</option>
            {regions.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Category</label>
          <select
            className="input w-36"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Urgency</label>
          <select
            className="input w-32"
            value={urgency}
            onChange={(e) => setUrgency(e.target.value)}
          >
            <option value="">All</option>
            {URGENCIES.map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Sort</label>
          <div className="flex gap-1">
            <select
              className="input w-36"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setOrder((o) => (o === "asc" ? "desc" : "asc"))}
            >
              {order === "desc" ? "v" : "^"}
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <p className="text-[var(--muted)]">Loading...</p>
      ) : requests.length === 0 ? (
        <p className="text-[var(--muted)]">
          {feedTab === "answered" ? "No answered prayers match your filters." : "No prayer requests match your filters."}
        </p>
      ) : (
        <ul className="space-y-4">
          {requests.map((req) => (
            <li key={req.id}>
              <PrayerRequestCard request={req} showStatus={false} showUpdates linkToDetail />
            </li>
          ))}
        </ul>
      )}

      {quickViewRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setQuickViewRequest(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-view-title"
        >
          <div
            className="card max-h-[85vh] w-full max-w-lg overflow-y-auto shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h2 id="quick-view-title" className="text-lg font-semibold text-[var(--text)]">
                {quickViewRequest.title}
              </h2>
              <button
                type="button"
                onClick={() => setQuickViewRequest(null)}
                className="btn-ghost -mt-1 shrink-0 rounded p-1 text-[var(--muted)] hover:bg-[var(--accent-soft)]"
                aria-label="Close"
              >
                x
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <span className={`badge badge-urgency-${(quickViewRequest.urgency || "").toLowerCase()}`}>
                {URGENCY_LABELS[quickViewRequest.urgency] ?? quickViewRequest.urgency}
              </span>
              <span className="badge bg-[var(--accent-soft)] text-[var(--dark-wine)]">
                {CATEGORY_LABELS[quickViewRequest.category] ?? quickViewRequest.category}
              </span>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm text-[var(--muted)]">
              {quickViewRequest.content}
            </p>
            <p className="mt-3 text-xs text-[var(--muted)]">
              {quickViewRequest.author?.name}
              {quickViewRequest.region && ` - ${quickViewRequest.region}`}
            </p>
            <div className="mt-4 flex gap-3">
              <a
                href={`/requests/${quickViewRequest.id}`}
                className="btn-primary text-sm"
              >
                View full request
              </a>
              <button
                type="button"
                onClick={() => setQuickViewRequest(null)}
                className="btn-secondary text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
