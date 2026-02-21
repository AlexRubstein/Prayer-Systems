"use client";

import { useState } from "react";
/**
 * World map with clickable regions and request dots. viewBox: 0 0 1000 500.
 * Click region to filter; click dot to open quick view for that request.
 */
import mapRegionsData from "@/lib/map-regions.generated.json";

const REGIONS = mapRegionsData as Array<{
  id: string;
  label: string;
  path: string;
  pinX: number;
  pinY: number;
}>;

export type MapRequest = {
  id: string;
  title: string;
  content: string;
  region: string | null;
  category: string;
  urgency: string;
  author: { id: string; name: string; region: string | null };
  [key: string]: unknown;
};

function jitterFromId(id: string): { dx: number; dy: number } {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = ((h << 5) - h + id.charCodeAt(i)) | 0;
  const angle = (Math.abs(h) % 360) * (Math.PI / 180);
  const r = 8 + (Math.abs(h) % 14);
  return { dx: Math.cos(angle) * r, dy: Math.sin(angle) * r };
}

function getDotPosition(request: MapRequest): { x: number; y: number } | null {
  if (!request.region) return null;
  const region = REGIONS.find((r) => r.label === request.region);
  if (!region) return null;
  const { dx, dy } = jitterFromId(request.id);
  return { x: region.pinX + dx, y: region.pinY + dy };
}

type WorldMapProps = {
  regionCounts: Record<string, number>;
  selectedRegion: string;
  onRegionClick: (region: string) => void;
  requests?: MapRequest[];
  onRequestClick?: (request: MapRequest) => void;
};

export function WorldMap({
  regionCounts,
  selectedRegion,
  onRegionClick,
  requests = [],
  onRequestClick,
}: WorldMapProps) {
  const [hoveredDotId, setHoveredDotId] = useState<string | null>(null);
  const dots = requests
    .filter((r) => r.region)
    .map((req) => ({ request: req, pos: getDotPosition(req) }))
    .filter((d): d is { request: MapRequest; pos: { x: number; y: number } } => d.pos !== null);

  return (
    <div className="w-full overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card-bg)] p-4">
      <svg
        viewBox="0 0 1000 500"
        className="h-auto w-full max-h-[340px] min-h-[220px]"
        style={{ aspectRatio: "2 / 1" }}
        preserveAspectRatio="xMidYMid meet"
      >
        {REGIONS.map(({ id, label, path, pinX, pinY }) => {
          const count = regionCounts[label] ?? 0;
          const selected = selectedRegion === label;
          return (
            <g key={id}>
              <path
                d={path}
                fill="var(--dark-wine)"
                stroke="var(--dark-wine)"
                strokeWidth={selected ? 2.5 : 1}
                strokeLinejoin="round"
                strokeLinecap="round"
                opacity={selected ? 0.5 : 0.25}
                className="cursor-pointer transition-opacity hover:opacity-40 outline-none focus:outline-none"
                style={{ outline: "none" }}
                onClick={() => onRegionClick(label)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onRegionClick(label);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`${label}${count > 0 ? `, ${count} prayer request${count !== 1 ? "s" : ""}` : ""}. Click to filter.`}
              />
            </g>
          );
        })}
        {dots.map(({ request, pos }) => {
          const isHovered = hoveredDotId === request.id;
          return (
            <g
              key={request.id}
              className="cursor-pointer outline-none focus:outline-none"
              style={{ outline: "none" }}
              onClick={(e) => {
                e.stopPropagation();
                onRequestClick?.(request);
              }}
              onMouseEnter={() => setHoveredDotId(request.id)}
              onMouseLeave={() => setHoveredDotId(null)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  e.stopPropagation();
                  onRequestClick?.(request);
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={`Prayer request: ${request.title}. Click to view.`}
            >
              <circle
                cx={pos.x}
                cy={pos.y}
                r={isHovered ? 7 : 5}
                fill="var(--dark-wine)"
                stroke="var(--white)"
                strokeWidth={1.5}
                className="map-dot"
                style={{ transition: "r 0.15s ease-out" }}
              />
            </g>
          );
        })}
      </svg>
      {selectedRegion && (
        <p className="mt-2 text-center text-sm text-[var(--muted)]">
          Showing requests in <strong className="text-[var(--ink-black)]">{selectedRegion}</strong>
          {" · "}
          <button
            type="button"
            onClick={() => onRegionClick("")}
            className="text-[var(--dark-wine)] hover:underline outline-none focus:outline-none"
            style={{ outline: "none" }}
          >
            Clear filter
          </button>
        </p>
      )}
    </div>
  );
}
