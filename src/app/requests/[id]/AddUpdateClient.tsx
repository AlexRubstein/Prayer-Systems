"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AddUpdateClient({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [isAnswered, setIsAnswered] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/prayer-requests/${requestId}/updates`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ content, isAnswered }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to add update");
        return;
      }
      setContent("");
      setIsAnswered(false);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card mt-4 space-y-3">
      <h3 className="font-medium">Add update</h3>
      {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
      <textarea
        className="input min-h-[100px]"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        required
        placeholder="Share an update or answered prayer..."
      />
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={isAnswered}
          onChange={(e) => setIsAnswered(e.target.checked)}
        />
        Mark as answered prayer
      </label>
      <button type="submit" className="btn-primary" disabled={loading}>
        {loading ? "Saving..." : "Add update"}
      </button>
    </form>
  );
}
