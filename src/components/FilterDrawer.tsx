"use client";

import { useState, useEffect } from "react";
import {
  EMPTY_FILTER_STATE,
  type CatalogFilterOptions,
  type CatalogFilterState,
} from "@/lib/filter-catalog";

interface FilterDrawerProps {
  open: boolean;
  title: string;
  options: CatalogFilterOptions;
  activeFilter: CatalogFilterState;
  onClose: () => void;
  onApply: (next: CatalogFilterState) => void;
}

export function FilterDrawer({
  open,
  title,
  options,
  activeFilter,
  onClose,
  onApply,
}: FilterDrawerProps) {
  const [draft, setDraft] = useState<CatalogFilterState>(activeFilter);

  useEffect(() => {
    if (open) {
      setDraft(activeFilter);
    }
  }, [open, activeFilter]);

  if (!open) return null;

  function toggleValue(key: "tiers" | "rarities" | "types" | "countries", val: string) {
    setDraft((prev) => {
      const current = prev[key];
      const next = current.includes(val)
        ? current.filter((x) => x !== val)
        : [...current, val];
      return { ...prev, [key]: next };
    });
  }

  function handleReset() {
    setDraft(EMPTY_FILTER_STATE);
    onApply(EMPTY_FILTER_STATE);
    onClose();
  }

  function handleApply() {
    onApply(draft);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <div
        className="fixed inset-0 bg-black/70"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full max-w-sm flex-col border-l border-naval-border bg-naval-sidebar">
        <div className="flex items-center justify-between border-b border-naval-border px-5 py-4">
          <h2 className="text-base font-bold text-zinc-100">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-naval-border-strong px-2.5 py-1 text-xs font-semibold text-zinc-300 hover:border-naval-border-strong"
          >
            Close
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <div>
            <label htmlFor="filter-name-input" className="block text-xs font-semibold text-zinc-300">
              Filter by name
            </label>
            <input
              id="filter-name-input"
              type="text"
              value={draft.query}
              onChange={(e) => setDraft((p) => ({ ...p, query: e.target.value }))}
              placeholder="Ketik nama unit..."
              className="mt-1.5 w-full rounded border border-naval-border bg-naval-canvas px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-accent-primary focus:outline-none"
            />
          </div>

          {options.tiers.length > 0 ? (
            <div>
              <h3 className="mb-2 text-xs font-semibold text-zinc-300">Tier</h3>
              <div className="flex flex-wrap gap-2">
                {options.tiers.map((t) => {
                  const checked = draft.tiers.includes(t);
                  return (
                    <label
                      key={t}
                      className={`cursor-pointer rounded border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        checked
                          ? "border-accent-primary bg-accent-primary/15 text-zinc-100"
                          : "border-naval-border bg-naval-surface text-zinc-300 hover:border-naval-border-strong"
                      }`}
                    >
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={checked}
                        onChange={() => toggleValue("tiers", t)}
                      />
                      Tier {t}
                    </label>
                  );
                })}
              </div>
            </div>
          ) : null}

          {options.rarities.length > 0 ? (
            <div>
              <h3 className="mb-2 text-xs font-semibold text-zinc-300">Rarity</h3>
              <div className="flex flex-wrap gap-2">
                {options.rarities.map((r) => {
                  const checked = draft.rarities.includes(r);
                  return (
                    <label
                      key={r}
                      className={`cursor-pointer rounded border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        checked
                          ? "border-accent-primary bg-accent-primary/15 text-zinc-100"
                          : "border-naval-border bg-naval-surface text-zinc-300 hover:border-naval-border-strong"
                      }`}
                    >
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={checked}
                        onChange={() => toggleValue("rarities", r)}
                      />
                      {r}
                    </label>
                  );
                })}
              </div>
            </div>
          ) : null}

          {options.types.length > 1 ? (
            <div>
              <h3 className="mb-2 text-xs font-semibold text-zinc-300">Type</h3>
              <div className="grid grid-cols-2 gap-1.5">
                {options.types.map((tp) => {
                  const checked = draft.types.includes(tp);
                  return (
                    <label
                      key={tp}
                      className={`flex cursor-pointer items-center gap-2 rounded border px-2.5 py-1.5 text-xs transition-colors ${
                        checked
                          ? "border-accent-primary bg-accent-primary/20 text-blue-200"
                          : "border-naval-border bg-naval-surface text-zinc-300 hover:border-naval-border-strong"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleValue("types", tp)}
                        className="accent-blue-500"
                      />
                      <span className="truncate">{tp}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          ) : null}

          {options.countries.length > 1 ? (
            <div>
              <h3 className="mb-2 text-xs font-semibold text-zinc-300">Country</h3>
              <div className="grid max-h-48 grid-cols-2 gap-1.5 overflow-y-auto pr-1">
                {options.countries.map((c) => {
                  const checked = draft.countries.includes(c);
                  return (
                    <label
                      key={c}
                      className={`flex cursor-pointer items-center gap-2 rounded border px-2.5 py-1.5 text-xs transition-colors ${
                        checked
                          ? "border-accent-primary bg-accent-primary/20 text-blue-200"
                          : "border-naval-border bg-naval-surface text-zinc-300 hover:border-naval-border-strong"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleValue("countries", c)}
                        className="accent-blue-500"
                      />
                      <span className="truncate">{c}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex items-center gap-2 border-t border-naval-border p-4">
          <button
            type="button"
            onClick={handleReset}
            className="flex-1 rounded border border-naval-border-strong bg-naval-surface px-4 py-2.5 text-sm font-semibold text-zinc-300 hover:border-naval-border-strong"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="flex-1 rounded bg-accent-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover"
          >
            Apply filters
          </button>
        </div>
      </aside>
    </div>
  );
}
