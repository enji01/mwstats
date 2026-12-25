"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useMemo } from "react";
import { EntityImage } from "./EntityImage";
import { getRarityColor } from "@/lib/nav-config";
import {
  calculateShipCombatStats,
  formatStatNumber,
  getSlotCategoryLabel,
  type ResolvedSlot,
} from "@/lib/combat-stats";
import {
  applyCandidateOverridesToSlots,
  encodeSlotOverrides,
  isTierCompatible,
  type SlotCandidateItem,
} from "@/lib/customization";
import type { ShipRecord } from "@/lib/catalog-queries";

interface ShipCustomizeClientProps {
  ship: ShipRecord;
  defaultSlots: ResolvedSlot[];
  candidatesByKey: Record<string, SlotCandidateItem[]>;
  initialOverrides?: Record<number, string>;
  presetId?: number;
}

export function ShipCustomizeClient({
  ship,
  defaultSlots,
  candidatesByKey,
  initialOverrides = {},
  presetId,
}: ShipCustomizeClientProps) {
  const router = useRouter();
  const [overrides, setOverrides] = useState<Record<number, string>>(initialOverrides);
  const [filterByShipTier, setFilterByShipTier] = useState(true);
  const [activeSlotId, setActiveSlotId] = useState<number | null>(null);
  const [pickerQuery, setPickerQuery] = useState("");
  const [previewUpgraded, setPreviewUpgraded] = useState(false);

  const candidateLookup = useMemo(() => {
    const map = new Map<string, SlotCandidateItem>();
    for (const list of Object.values(candidatesByKey)) {
      for (const item of list) {
        map.set(item.slug, item);
      }
    }
    return map;
  }, [candidatesByKey]);

  const currentSlots = useMemo(
    () => applyCandidateOverridesToSlots(defaultSlots, overrides, candidateLookup),
    [defaultSlots, overrides, candidateLookup]
  );

  const combatStats = useMemo(
    () => calculateShipCombatStats(currentSlots),
    [currentSlots]
  );

  const activeSlot = useMemo(
    () => defaultSlots.find((s) => s.id === activeSlotId && !s.locked) ?? null,
    [defaultSlots, activeSlotId]
  );

  const pickerCandidates = useMemo(() => {
    if (!activeSlot) return [];
    const key = `${activeSlot.itemKind}:${activeSlot.slotCategory}`;
    const rawList = candidatesByKey[key] ?? [];
    const q = pickerQuery.trim().toLowerCase();
    return rawList.filter((c) => {
      if (filterByShipTier && !isTierCompatible(c.tier, ship.tier)) {
        return false;
      }
      if (q && !c.name.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [activeSlot, candidatesByKey, filterByShipTier, ship.tier, pickerQuery]);

  function handleSelectCandidate(candidateSlug: string) {
    if (!activeSlot) return;
    setOverrides((prev) => {
      const next = { ...prev };
      if (candidateSlug === activeSlot.itemSlug) {
        delete next[activeSlot.id];
      } else {
        next[activeSlot.id] = candidateSlug;
      }
      return next;
    });
    setActiveSlotId(null);
    setPickerQuery("");
  }

  function handleDone() {
    const encoded = encodeSlotOverrides(overrides);
    const params = new URLSearchParams();
    if (encoded) params.set("slots", encoded);
    if (presetId) params.set("presetId", String(presetId));
    const qs = params.toString();
    router.push(`/ships/${ship.slug}/custom${qs ? `?${qs}` : ""}`);
  }

  const backHref = presetId ? `/presets/${presetId}` : `/ships/${ship.slug}`;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 rounded border border-naval-border bg-naval-surface px-3.5 py-2 text-sm font-medium text-zinc-200 hover:border-naval-border-strong"
          >
            <span>&larr;</span>
            <span>Kembali</span>
          </Link>
          <div>
            <p className="text-xs text-zinc-400">Kustomisasi Persenjataan · Tier {ship.tier}</p>
            <h1 className="text-xl font-bold text-zinc-100 sm:text-2xl">{ship.name}</h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            role="switch"
            aria-checked={filterByShipTier}
            onClick={() => setFilterByShipTier((prev) => !prev)}
            className={`rounded border px-3 py-2 text-xs font-semibold transition-colors ${
              filterByShipTier
                ? "border-accent-primary bg-accent-primary/15 text-zinc-100"
                : "border-naval-border-strong bg-naval-surface text-zinc-300"
            }`}
          >
            Filter sesuai Tier kapal: {filterByShipTier ? "ON" : "OFF"}
          </button>

          {Object.keys(overrides).length > 0 ? (
            <button
              type="button"
              onClick={() => setOverrides({})}
              className="rounded border border-naval-border-strong bg-naval-surface px-3 py-2 text-xs font-semibold text-zinc-300 hover:border-naval-border-strong"
            >
              Reset Default
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleDone}
            className="rounded bg-accent-primary px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus:outline-none focus:ring-2 focus:ring-accent-primary"
          >
            Selesai
          </button>
        </div>
      </div>

      {/* Live Preview DPM & Burst Summary (Dynamic UP ON/OFF) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-zinc-400">
            Preview Damage Kalkulasi
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={previewUpgraded}
            aria-label="Toggle customize preview upgrade"
            onClick={() => setPreviewUpgraded((prev) => !prev)}
            className={`rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
              previewUpgraded
                ? "border-accent-upgrade bg-accent-upgrade/20 text-accent-upgrade"
                : "border-naval-border-strong bg-naval-surface text-zinc-300"
            }`}
          >
            UP {previewUpgraded ? "ON" : "OFF"}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded border border-naval-border bg-naval-surface p-4">
            <p className="text-xs font-medium text-zinc-400">
              Preview Maximum potential DPM
            </p>
            <p
              className={`tabular-nums mt-1.5 text-xl font-bold ${
                previewUpgraded ? "text-accent-upgrade" : "text-zinc-100"
              }`}
            >
              {formatStatNumber(
                previewUpgraded
                  ? combatStats.dpm.upgraded.total
                  : combatStats.dpm.base.total
              )}
            </p>
          </div>

          <div className="rounded border border-naval-border bg-naval-surface p-4">
            <p className="text-xs font-medium text-zinc-400">Preview Burst damage</p>
            <p
              className={`tabular-nums mt-1.5 text-xl font-bold ${
                previewUpgraded ? "text-accent-upgrade" : "text-zinc-100"
              }`}
            >
              {formatStatNumber(
                previewUpgraded
                  ? combatStats.burst.upgraded.total
                  : combatStats.burst.base.total
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Slots Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {currentSlots.map((slot) => {
          const rarityColor = getRarityColor(slot.itemRarity);
          const isModified = Boolean(overrides[slot.id]);

          return (
            <div
              key={slot.id}
              className={`flex flex-col overflow-hidden rounded border bg-naval-surface ${
                slot.locked
                  ? "border-naval-border opacity-85"
                  : isModified
                    ? "border-accent-upgrade/70"
                    : "border-naval-border"
              }`}
            >
              <div className="relative aspect-[16/9] w-full bg-naval-inset">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 top-0 z-10 h-0 w-0 border-r-[32px] border-t-[32px] border-r-transparent"
                  style={{ borderTopColor: rarityColor }}
                />
                <div className="absolute left-2.5 top-2.5 z-20 flex items-center gap-1.5">
                  <span className="tabular-nums rounded bg-zinc-100 px-2 py-0.5 text-xs font-extrabold text-zinc-950">
                    {slot.count}X
                  </span>
                  {slot.locked ? (
                    <span className="rounded bg-amber-500/90 px-2 py-0.5 text-[11px] font-bold text-zinc-950">
                      LOCKED
                    </span>
                  ) : isModified ? (
                    <span className="rounded bg-emerald-500 px-2 py-0.5 text-[11px] font-bold text-zinc-950">
                      CUSTOM
                    </span>
                  ) : null}
                </div>
                <EntityImage
                  src={slot.imagePath}
                  alt={slot.itemName}
                  subtitle={getSlotCategoryLabel(slot.slotCategory)}
                />
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <p className="text-xs text-zinc-400">
                    <span style={{ color: rarityColor }}>{slot.itemRarity}</span> ·{" "}
                    {getSlotCategoryLabel(slot.slotCategory)}
                  </p>
                  <h2 className="mt-1 text-sm font-semibold text-zinc-100">
                    {slot.itemName}
                  </h2>
                  <p className="tabular-nums mt-2 text-xs text-zinc-400">
                    DPM: {formatStatNumber(slot.count * slot.dpmBase)} ➔{" "}
                    <span className="text-accent-upgrade">
                      {formatStatNumber(slot.count * slot.dpmMax)}
                    </span>
                  </p>
                  <p className="tabular-nums text-xs text-zinc-400">
                    Burst: {formatStatNumber(slot.count * slot.burstBase)} ➔{" "}
                    <span className="text-accent-upgrade">
                      {formatStatNumber(slot.count * slot.burstMax)}
                    </span>
                  </p>
                </div>

                <div className="mt-4 border-t border-naval-border pt-3">
                  {slot.locked ? (
                    <p className="text-center text-xs font-semibold text-amber-400">
                      Slot terkunci permanen
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setPickerQuery("");
                        setActiveSlotId(slot.id);
                      }}
                      className="w-full rounded bg-accent-primary px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-hover focus:outline-none focus:ring-2 focus:ring-accent-primary"
                    >
                      Ganti Senjata
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Weapon Picker Drawer/Modal (Conditional Unmount) */}
      {activeSlot ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Pilih ${getSlotCategoryLabel(activeSlot.slotCategory)}`}
        >
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setActiveSlotId(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded border border-naval-border bg-naval-sidebar">
            <div className="flex items-center justify-between border-b border-naval-border px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-zinc-100">
                  Pilih {getSlotCategoryLabel(activeSlot.slotCategory)} ({activeSlot.count}X)
                </h2>
                <p className="text-xs text-zinc-400">
                  {filterByShipTier
                    ? `Menampilkan Tier ≤ ${ship.tier}`
                    : "Menampilkan semua Tier"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSlotId(null)}
                className="rounded border border-naval-border-strong px-3 py-1 text-xs font-semibold text-zinc-300 hover:border-naval-border-strong"
              >
                Close
              </button>
            </div>

            <div className="border-b border-naval-border px-5 py-3">
              <input
                type="search"
                value={pickerQuery}
                onChange={(e) => setPickerQuery(e.target.value)}
                placeholder="Cari nama senjata..."
                aria-label="Cari senjata"
                className="w-full rounded border border-naval-border bg-naval-canvas px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-accent-primary focus:outline-none"
              />
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto p-5">
              {pickerCandidates.length === 0 ? (
                <p className="py-8 text-center text-sm text-zinc-400">
                  Tidak ada senjata yang cocok dengan pencarian atau filter Tier.
                </p>
              ) : (
                pickerCandidates.map((cand) => {
                  const candRarityColor = getRarityColor(cand.rarity);
                  const currentSlug = overrides[activeSlot.id] ?? activeSlot.itemSlug;
                  const selected = currentSlug === cand.slug;

                  return (
                    <div
                      key={cand.slug}
                      className={`flex items-center justify-between gap-3 rounded border p-3 ${
                        selected
                          ? "border-accent-upgrade bg-accent-upgrade/10"
                          : "border-naval-border bg-naval-surface hover:border-naval-border-strong"
                      }`}
                    >
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded border border-naval-border bg-naval-inset sm:h-16 sm:w-16">
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute left-0 top-0 z-10 h-0 w-0 border-r-[14px] border-t-[14px] border-r-transparent"
                          style={{ borderTopColor: candRarityColor }}
                        />
                        <EntityImage
                          src={cand.imagePath}
                          alt={cand.name}
                          className="scale-110 object-cover object-center"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-zinc-400">
                          <span style={{ color: candRarityColor }}>{cand.rarity}</span> · Tier{" "}
                          {cand.tier}
                          {cand.target ? ` · ${cand.target}` : ""}
                        </p>
                        <p className="truncate text-sm font-semibold text-zinc-100">
                          {cand.name}
                        </p>
                        <p className="tabular-nums mt-1 text-xs text-zinc-400">
                          DPM:{" "}
                          <span className={previewUpgraded ? "text-accent-upgrade" : "text-zinc-200"}>
                            {formatStatNumber(previewUpgraded ? cand.dpmMax : cand.dpmBase)}
                          </span>{" "}
                          · Burst:{" "}
                          <span className={previewUpgraded ? "text-accent-upgrade" : "text-zinc-200"}>
                            {formatStatNumber(previewUpgraded ? cand.burstMax : cand.burstBase)}
                          </span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectCandidate(cand.slug)}
                        className="shrink-0 rounded bg-accent-primary px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
                      >
                        {selected ? "Terpasang" : "Pilih"}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
