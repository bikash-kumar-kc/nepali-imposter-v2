"use client";

import { useEffect } from "react";
import { categories } from "@/lib/words";

type Props = {
  open: boolean;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onClose: () => void;
};

export default function CategorySheet({ open, selectedId, onSelect, onClose }: Props) {
  useEffect(() => {
    if (!open) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [open]);

  return (
    <div
      aria-hidden={!open}
      className={`fixed inset-0 z-50 flex items-end justify-center transition-opacity ${
        open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-ink/40"
        style={{ transition: "opacity 200ms ease" }}
      />

      {/* Sheet */}
      <div
        className="relative z-10 w-full max-w-md rounded-t-2xl bg-paper px-5 pb-8 pt-4 shadow-[0_-8px_30px_rgba(0,0,0,0.12)]"
        style={{
          transform: open ? "translateY(0)" : "translateY(100%)",
          transition: "transform 280ms cubic-bezier(0.32, 0.72, 0, 1)",
          maxHeight: "82dvh",
        }}
      >
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-border" />
        <h2 className="font-display mb-4 text-lg font-semibold text-ink">
          Choose a category
        </h2>

        <div
          className="flex flex-col gap-2 overflow-y-auto pb-2"
          style={{ maxHeight: "60dvh" }}
        >
          <button
            onClick={() => {
              onSelect(null);
              onClose();
            }}
            className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-left transition-colors ${
              selectedId === null
                ? "border-crimson bg-crimson text-white"
                : "border-border bg-surface text-ink"
            }`}
          >
            <span className="text-sm font-medium">Random mix</span>
            <span className={`text-sm ${selectedId === null ? "text-white/80" : "text-ink-soft"}`}>
              All categories
            </span>
          </button>
          {categories.map((c) => {
            const active = selectedId === c.id;
            return (
              <button
                key={c.id}
                onClick={() => {
                  onSelect(c.id);
                  onClose();
                }}
                className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-left transition-colors ${
                  active
                    ? "border-crimson bg-crimson text-white"
                    : "border-border bg-surface text-ink"
                }`}
              >
                <span className="text-sm font-medium">{c.name}</span>
                <span className={`text-sm ${active ? "text-white/80" : "text-ink-soft"}`}>
                  {c.nameNe}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
