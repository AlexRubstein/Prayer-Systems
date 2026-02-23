"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PrayerRequestCard } from "@/components/PrayerRequestCard";

const ACTIVE_STATUSES = ["SUBMITTED", "APPROVED", "REJECTED"];
const CATEGORIES = ["HEALTH", "FAMILY", "MINISTRY", "FINANCIAL", "PERSECUTION", "TRAVEL", "WISDOM", "OTHER"];
const URGENCIES = ["LOW", "NORMAL", "HIGH", "CRITICAL"];

type Tab = "active" | "archived" | "answered";

export function StaffDashboardClient() {
  const [activeTab, setActiveTab] = useState<Tab>("active");
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [status, setStatus] = useState("");
  const [missionaryId, setMissionaryId] = useState("");
  const [missionaries, setMissionaries] = useState<{ id: string; name: string }[]>([]);
  const [region, setRegion] = useState("");
  const [category, setCategory] = useState("");
  const [urgency, setUrgency] = useState("");

  useEffect(() => {
    fetch("/api/users/missionaries", { credentials: "same-origin" })
      .then((r) => r.json())
      .then((data) => setMissionaries(data.missionaries || []))
      .catch(() => {});
  }, []);

  function load() {
    const params = new URLSearchParams();
    if (activeTab === "answered") {
      params.set("answered", "true");
      if (status) params.set("status", status);
    } else if (activeTab === "archived") {
      params.set("status", "ARCHIVED");
    } else {
      params.set("excludeStatus", "ARCHIVED");
      params.set("excludeAnswered", "true");
      if (status) params.set("status", status);
    }
    if (missionaryId) params.set("missionaryId", missionaryId);
    if (region) params.set("region", region);
    if (category) params.set("category", category);
    if (urgency) params.set("urgency", urgency);
    setLoading(true);
    fetch(`/api/prayer-requests?${params}`, { credentials: "same-origin" })
      .then((r) => r.json())
      .then((data) => setRequests(data.requests || []))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, [activeTab, status, missionaryId, region, category, urgency]);

  useEffect(() => {
    setSelectedIds((prev) => {
      const valid = new Set(requests.map((r) => r.id));
      const next = new Set<string>();
      prev.forEach((id) => {
        if (valid.has(id)) next.add(id);
      });
      return next;
    });
  }, [requests]);

  const regions = Array.from(new Set(requests.map((r) => r.region).filter(Boolean))) as string[];

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    if (selectedIds.size === requests.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(requests.map((r) => r.id)));
  };

  async function exportPdf() {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    const res = await fetch("/api/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ ids }),
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `prayer-requests-${new Date().toISOString().slice(0, 10)}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mt-6 space-y-6">
      <div className="flex border-b border-[var(--border)] gap-1">
        <button
          type="button"
          onClick={() => setActiveTab("active")}
          className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
            activeTab === "active"
              ? "bg-[var(--card-bg)] border border-[var(--border)] border-b-transparent -mb-px text-[var(--text)]"
              : "text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--accent-soft)]"
          }`}
        >
          Active
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("archived")}
          className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
            activeTab === "archived"
              ? "bg-[var(--card-bg)] border border-[var(--border)] border-b-transparent -mb-px text-[var(--text)]"
              : "text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--accent-soft)]"
          }`}
        >
          Archived
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("answered")}
          className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
            activeTab === "answered"
              ? "bg-[var(--card-bg)] border border-[var(--border)] border-b-transparent -mb-px text-[var(--text)]"
              : "text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--accent-soft)]"
          }`}
        >
          Answered
        </button>
      </div>

      <div className="card flex flex-wrap items-end gap-4">
        {(activeTab === "active" || activeTab === "answered") && (
          <div>
            <label className="label">Status</label>
            <select className="input w-36" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All</option>
              {ACTIVE_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
              {activeTab === "answered" && <option value="ARCHIVED">ARCHIVED</option>}
            </select>
          </div>
        )}
        <div>
          <label className="label">Missionary</label>
          <select className="input w-48" value={missionaryId} onChange={(e) => setMissionaryId(e.target.value)}>
            <option value="">All</option>
            {missionaries.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Region</label>
          <select className="input w-40" value={region} onChange={(e) => setRegion(e.target.value)}>
            <option value="">All</option>
            {regions.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Category</label>
          <select className="input w-36" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Urgency</label>
          <select className="input w-32" value={urgency} onChange={(e) => setUrgency(e.target.value)}>
            <option value="">All</option>
            {URGENCIES.map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={exportPdf}
          disabled={selectedIds.size === 0}
        >
          Export selected to PDF ({selectedIds.size})
        </button>
      </div>

      {loading ? (
        <p className="text-[var(--muted)]">Loading...</p>
      ) : requests.length === 0 ? (
        <p className="text-[var(--muted)]">
          {activeTab === "archived" && "No archived requests."}
          {activeTab === "answered" && "No answered prayers match the filters."}
          {activeTab === "active" && "No requests match the filters."}
        </p>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-3 text-sm text-[var(--muted)]">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={requests.length > 0 && selectedIds.size === requests.length}
                onChange={selectAll}
                className="rounded border-[var(--border)]"
              />
              Select all ({requests.length})
            </label>
            {selectedIds.size > 0 && (
              <button
                type="button"
                className="btn-ghost text-xs"
                onClick={() => setSelectedIds(new Set())}
              >
                Clear selection
              </button>
            )}
          </div>
          <ul className="space-y-4">
            {requests.map((req) => (
              <li key={req.id} className="flex flex-col gap-2">
                <div className="flex items-start gap-3">
                  <label className="flex shrink-0 items-center gap-2 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(req.id)}
                      onChange={() => toggleSelect(req.id)}
                      className="rounded border-[var(--border)]"
                    />
                    <span className="sr-only">Select for export</span>
                  </label>
                  <div className="min-w-0 flex-1">
                    <PrayerRequestCard request={req} showStatus showUpdates showConfidential linkToDetail />
                    <StaffActions requestId={req.id} status={req.status} isPublished={req.isPublished} onSuccess={load} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function StaffActions({
  requestId,
  status,
  isPublished,
  onSuccess,
}: {
  requestId: string;
  status: string;
  isPublished: boolean;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function update(payload: { status?: string; isPublished?: boolean }) {
    setLoading(true);
    try {
      const res = await fetch(`/api/prayer-requests/${requestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });
      if (res.ok) onSuccess();
    } finally {
      setLoading(false);
    }
  }

  async function deleteRequest() {
    if (!confirm("Permanently delete this prayer request? This cannot be undone.")) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/prayer-requests/${requestId}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (res.ok) onSuccess();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {status === "SUBMITTED" && (
        <>
          <button
            type="button"
            className="btn-secondary text-[var(--success)] hover:bg-green-500/20"
            onClick={() => update({ status: "APPROVED" })}
            disabled={loading}
          >
            Approve
          </button>
          <button
            type="button"
            className="btn-secondary text-[var(--danger)] hover:bg-red-500/20"
            onClick={() => update({ status: "REJECTED" })}
            disabled={loading}
          >
            Reject
          </button>
        </>
      )}
      {status === "APPROVED" && (
        <button
          type="button"
          className="btn-secondary"
          onClick={() => update({ isPublished: !isPublished })}
          disabled={loading}
        >
          {isPublished ? "Unpublish" : "Publish to feed"}
        </button>
      )}
      {(status === "APPROVED" || status === "REJECTED") && (
        <button
          type="button"
          className="btn-ghost text-[var(--muted)]"
          onClick={() => update({ status: "ARCHIVED" })}
          disabled={loading}
        >
          Archive
        </button>
      )}
      {status === "ARCHIVED" && (
        <button
          type="button"
          className="btn-secondary text-[var(--success)] hover:bg-green-500/20"
          onClick={() => update({ status: "APPROVED" })}
          disabled={loading}
        >
          Unarchive
        </button>
      )}
      <Link href={`/requests/${requestId}`} className="btn-ghost">
        View / Add update
      </Link>
      <button
        type="button"
        className="btn-ghost text-[var(--danger)] hover:bg-red-500/10"
        onClick={deleteRequest}
        disabled={loading || deleting}
      >
        {deleting ? "Deleting..." : "Delete"}
      </button>
    </div>
  );
}
