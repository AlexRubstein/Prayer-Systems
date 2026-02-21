"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";

export function LandingHeader() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header
      className="sticky top-0 z-50 flex h-14 items-center justify-between px-4 shadow-md md:px-6"
      style={{ background: "var(--ink-black)" }}
    >
      <Link
        href="/"
        className="text-lg font-semibold text-white hover:text-white/90 md:text-xl"
      >
        HeartCry Missionary Society
      </Link>

      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-white hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/50"
          aria-label="Menu"
          aria-expanded={open}
        >
          <svg
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>
        {open && (
          <div
            className="absolute right-0 top-full mt-1 min-w-[180px] rounded-lg border border-[var(--border)] bg-[var(--white)] py-1 shadow-lg"
            role="menu"
          >
            <Link
              href="/login"
              className="block px-4 py-2 text-sm text-[var(--ink-black)] hover:bg-[var(--platinum)]"
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              Staff login
            </Link>
            <Link
              href="/login"
              className="block px-4 py-2 text-sm text-[var(--ink-black)] hover:bg-[var(--platinum)]"
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              Missionary login
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
