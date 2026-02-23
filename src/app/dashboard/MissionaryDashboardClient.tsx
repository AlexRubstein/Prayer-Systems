"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PrayerRequestCard } from "@/components/PrayerRequestCard";

export function MissionaryDashboardClient() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  function load() {
    setLoading(true);
    fetch("/api/prayer-requests", { credentials: "same-origin" })
      .then((r) => r.json())
      .then((data) => setRequests(data.requests || []))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="mt-6 space-y-6">
      <button
        type="button"
        className="btn-primary"
        onClick={() => setShowForm((s) => !s)}
      >
        {showForm ? "Cancel" : "+ New prayer request"}
      </button>

      {showForm && (
        <CreateRequestForm
          onSuccess={() => {
            setShowForm(false);
            load();
          }}
          onCancel={() => setShowForm(false)}
        />
      )}

      {loading ? (
        <p className="text-[var(--muted)]">Loading...</p>
      ) : requests.length === 0 ? (
        <p className="text-[var(--muted)]">You haven't submitted any prayer requests yet.</p>
      ) : (
        <ul className="space-y-4">
          {requests.map((req) => (
            <li key={req.id}>
              <PrayerRequestCard
                request={req}
                showStatus
                showUpdates
                linkToDetail
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const CATEGORIES = ["HEALTH", "FAMILY", "MINISTRY", "FINANCIAL", "PERSECUTION", "TRAVEL", "WISDOM", "OTHER"];
const URGENCIES = ["LOW", "NORMAL", "HIGH", "CRITICAL"];

function CreateRequestForm({
  onSuccess,
  onCancel,
}: {
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [region, setRegion] = useState("");
  const [category, setCategory] = useState("MINISTRY");
  const [urgency, setUrgency] = useState("NORMAL");
  const [isConfidential, setIsConfidential] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/prayer-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          title,
          content,
          region,
          category,
          urgency,
          isConfidential,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to create request");
        return;
      }
      onSuccess();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-4">
      <h3 className="font-semibold">New prayer request</h3>
      {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
      <div>
        <label className="label">Title</label>
        <input
          type="text"
          className="input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          maxLength={200}
        />
      </div>
      <div>
        <label className="label">Content</label>
        <textarea
          className="input min-h-[120px]"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
          maxLength={10000}
        />
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div>
          <label className="label">Region</label>
          <input
            type="text"
            className="input"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="label">Category</label>
          <select
            className="input input--white"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Urgency</label>
          <select
            className="input input--white"
            value={urgency}
            onChange={(e) => setUrgency(e.target.value)}
          >
            {URGENCIES.map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={isConfidential}
          onChange={(e) => setIsConfidential(e.target.checked)}
        />
        Confidential (not shown on public feed)
      </label>
      <div className="flex gap-2">
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? "Submitting..." : "Submit for review"}
        </button>
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
