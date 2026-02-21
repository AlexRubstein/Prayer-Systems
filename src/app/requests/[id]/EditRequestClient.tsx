"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const CATEGORIES = ["HEALTH", "FAMILY", "MINISTRY", "FINANCIAL", "PERSECUTION", "TRAVEL", "WISDOM", "OTHER"];
const URGENCIES = ["LOW", "NORMAL", "HIGH", "CRITICAL"];

type Request = {
  id: string;
  title: string;
  content: string;
  region: string;
  category: string;
  urgency: string;
  isConfidential: boolean;
};

export function EditRequestClient({ request }: { request: Request }) {
  const router = useRouter();
  const [title, setTitle] = useState(request.title);
  const [content, setContent] = useState(request.content);
  const [region, setRegion] = useState(request.region);
  const [category, setCategory] = useState(request.category);
  const [urgency, setUrgency] = useState(request.urgency);
  const [isConfidential, setIsConfidential] = useState(request.isConfidential);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/prayer-requests/${request.id}`, {
        method: "PATCH",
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
        setError(data.error || "Failed to update request");
        return;
      }
      setShowForm(false);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  if (!showForm) {
    return (
      <button
        type="button"
        className="btn-secondary mt-4"
        onClick={() => setShowForm(true)}
      >
        Edit request
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card mt-4 space-y-4">
      <h3 className="font-semibold">Edit prayer request</h3>
      <p className="text-sm text-[var(--muted)]">
        You can edit until staff approves, rejects, or archives this request.
      </p>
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
          {loading ? "Saving..." : "Save changes"}
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            setShowForm(false);
            setTitle(request.title);
            setContent(request.content);
            setRegion(request.region);
            setCategory(request.category);
            setUrgency(request.urgency);
            setIsConfidential(request.isConfidential);
            setError("");
          }}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
