"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { EntityImage } from "./EntityImage";
import { getRarityColor } from "@/lib/nav-config";
import {
  formatStatNumber,
  getItemHref,
  getSlotCategoryLabel,
  type ResolvedSlot,
  type ShipCombatStats,
} from "@/lib/combat-stats";
import type { ShipRecord, StatValuePair } from "@/lib/catalog-queries";
import {
  COMPARE_UPDATED_EVENT,
  readCompareTray,
  toggleCompareTrayItem,
} from "@/lib/compare-tray";

interface ShipDetailViewProps {
  mode: "default" | "custom" | "preset";
  ship: ShipRecord;
  slots: ResolvedSlot[];
  combatStats: ShipCombatStats;
  presetMeta?: {
    id: number;
    name: string;
    note: string;
  };
  customizeHref?: string;
  backHref?: string;
  backLabel?: string;
  onSavePresetClick?: () => void;
  onDeletePresetClick?: () => void;
  isDeleting?: boolean;
  compareSlug?: string;
  compareName?: string;
}

function renderStatPair(pair: StatValuePair | undefined, upgraded: boolean, decimals = 0): string {
  if (!pair) return "–";
  const raw = upgraded ? (pair.max ?? pair.base) : (pair.base ?? pair.max);
  if (raw === null || raw === undefined || raw === "") return "–";
  if (typeof raw === "number") {
    const formatted = formatStatNumber(raw, decimals);
    return pair.unit ? `${formatted} ${pair.unit}` : formatted;
  }
  return pair.unit ? `${String(raw)} ${pair.unit}` : String(raw);
}

export function ShipDetailView({
  mode,
  ship,
  slots,
  combatStats,
  presetMeta,
  customizeHref = `/ships/${ship.slug}/customize`,
  backHref = "/ships",
  backLabel = "Ships",
  onSavePresetClick,
  onDeletePresetClick,
  isDeleting = false,
  compareSlug,
  compareName,
}: ShipDetailViewProps) {
  const [statsUpgraded, setStatsUpgraded] = useState(false);
  const [visibilityUpgraded, setVisibilityUpgraded] = useState(false);
  const [isInCompare, setIsInCompare] = useState(false);

  const rarityColor = getRarityColor(ship.rarity);
  const effectiveCompareSlug = compareSlug ?? ship.slug;
  const effectiveCompareName = compareName ?? ship.name;

  useEffect(() => {
    const sync = () => {
      const list = readCompareTray();
      setIsInCompare(list.some((x) => x.slug === effectiveCompareSlug));
    };
    sync();
    window.addEventListener(COMPARE_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(COMPARE_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [effectiveCompareSlug]);

  function handleToggleCompare() {
    const res = toggleCompareTrayItem({
      slug: effectiveCompareSlug,
      name: effectiveCompareName,
      kind: "ship",
    });
    setIsInCompare(res.items.some((x) => x.slug === effectiveCompareSlug));
  }

  const basicKeys = ["Type", "Rarity", "Tier", "Country", "Bonus", "Date", "How to obtain"];
  const extraCharKeys = ["Year", "Displacement", "Length", "Width"];
  const shopEntries = Object.entries(ship.shop || {});

  const consumables: Array<[string, StatValuePair | undefined]> = [
    ["Damage Control", ship.stats.consumableDamageControl],
    ["Countermeasures", ship.stats.consumableCountermeasures],
    ["Ammunition Reserve", ship.stats.consumableAmmoReserve],
    ["Smoke", ship.stats.consumableSmoke],
    ["Electronic Warfare", ship.stats.consumableElectronicWarfare],
    ["Engine Boost", ship.stats.consumableEngineBoost],
    ["Torpedo Countermeasures", ship.stats.consumableTorpedoCountermeasures],
    ["Oxygen Reserve", ship.stats.consumableOxygenReserve],
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 rounded border border-naval-border bg-naval-surface px-3.5 py-2 text-sm font-medium text-zinc-200 hover:border-naval-border-strong hover:text-white focus:outline-none focus:ring-2 focus:ring-accent-primary"
        >
          <span>&larr;</span>
          <span>{backLabel}</span>
        </Link>

        {/* Action Buttons per RULE-05 */}
        <div className="flex flex-wrap items-center gap-2.5">
          {mode === "default" ? (
            <Link
              href={customizeHref}
              className="rounded bg-accent-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus:outline-none focus:ring-2 focus:ring-accent-primary"
            >
              Kustomisasi
            </Link>
          ) : null}

          {mode === "custom" ? (
            <button
              type="button"
              onClick={onSavePresetClick}
              className="rounded bg-accent-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus:outline-none focus:ring-2 focus:ring-accent-primary"
            >
              Simpan Kustomisasi
            </button>
          ) : null}

          {mode === "preset" ? (
            <>
              <Link
                href={customizeHref}
                className="rounded bg-accent-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus:outline-none focus:ring-2 focus:ring-accent-primary"
              >
                Edit Kustomisasi
              </Link>
              <button
                type="button"
                disabled={isDeleting}
                onClick={onDeletePresetClick}
                className="rounded border border-naval-border-strong bg-naval-surface px-4 py-2 text-sm font-semibold text-zinc-200 transition-colors hover:border-red-500/70 hover:text-red-300 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-red-400"
              >
                {isDeleting ? "Menghapus..." : "Hapus Kustomisasi"}
              </button>
            </>
          ) : null}

          <button
            type="button"
            onClick={handleToggleCompare}
            className={`rounded border px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-accent-primary ${
              isInCompare
                ? "border-accent-primary bg-accent-primary/15 text-zinc-100"
                : "border-naval-border-strong bg-naval-surface text-zinc-100 hover:border-naval-border-strong"
            }`}
          >
            {isInCompare ? "In Compare" : "Compare"}
          </button>
        </div>
      </div>

      {/* Preset / Custom Mode Banner */}
      {mode === "custom" ? (
        <div className="rounded border border-naval-border-strong bg-naval-surface px-4 py-3 text-sm text-zinc-200">
          Menampilkan statistik hasil kustomisasi persenjataan sementara. Klik{" "}
          <strong>Simpan Kustomisasi</strong> di kanan atas untuk menyimpannya ke menu Preset.
        </div>
      ) : null}

      {mode === "preset" && presetMeta ? (
        <div className="rounded border border-naval-border-strong bg-naval-surface px-4 py-3">
          <p className="text-xs font-semibold text-accent-upgrade">Preset Tersimpan</p>
          <p className="text-base font-bold text-zinc-100">{presetMeta.name}</p>
          {presetMeta.note ? (
            <p className="mt-1 text-sm text-zinc-300">{presetMeta.note}</p>
          ) : null}
        </div>
      ) : null}

      {/* Overview Section (2-column hero) */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="overflow-hidden rounded border border-naval-border bg-naval-surface lg:col-span-6">
          <div className="relative aspect-[16/9] w-full bg-naval-inset">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 z-10 h-0 w-0 border-r-[42px] border-t-[42px] border-r-transparent"
              style={{ borderTopColor: rarityColor }}
            />
            <EntityImage
              src={ship.imagePath}
              alt={ship.name}
              subtitle={`${ship.rarity} · ${ship.type} · Tier ${ship.tier}`}
            />
          </div>
          <div className="p-5">
            <h1 className="text-2xl font-bold text-zinc-100">{ship.name}</h1>
            <p className="mt-2 text-sm leading-relaxed text-zinc-300">
              {ship.description ||
                `${ship.rarity} Tier ${ship.tier} ${ship.type}${ship.country ? ` (${ship.country})` : ""}.`}
            </p>
          </div>
        </div>

        <div className="space-y-4 rounded border border-naval-border bg-naval-surface p-5 lg:col-span-6">
          <div>
            <h2 className="text-sm font-semibold text-zinc-200">Basic information</h2>
            <table className="mt-2 w-full text-sm">
              <tbody className="divide-y divide-naval-border">
                {basicKeys.map((key) => {
                  const val = ship.characteristics[key];
                  if (!val) return null;
                  return (
                    <tr key={key}>
                      <td className="py-1.5 text-zinc-400">{key}</td>
                      <td className="py-1.5 text-right font-medium text-zinc-100">{val}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {shopEntries.length > 0 ? (
            <div className="border-t border-naval-border pt-3">
              <h2 className="text-sm font-semibold text-zinc-200">Shop</h2>
              <table className="mt-2 w-full text-sm">
                <tbody className="divide-y divide-naval-border">
                  {shopEntries.map(([key, val]) => (
                    <tr key={key}>
                      <td className="py-1.5 text-zinc-400">{key}</td>
                      <td className="tabular-nums py-1.5 text-right font-medium text-zinc-100">
                        {val}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}

          <div className="border-t border-naval-border pt-3">
            <h2 className="text-sm font-semibold text-zinc-200">Characteristics</h2>
            <table className="mt-2 w-full text-sm">
              <tbody className="divide-y divide-naval-border">
                {extraCharKeys.map((key) => {
                  const val = ship.characteristics[key];
                  if (!val) return null;
                  return (
                    <tr key={key}>
                      <td className="py-1.5 text-zinc-400">{key}</td>
                      <td className="tabular-nums py-1.5 text-right font-medium text-zinc-100">
                        {val}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-zinc-100">Statistics</h2>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Core Ship Statistics + UP toggle */}
          <div className="rounded border border-naval-border bg-naval-surface p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-semibold text-zinc-100">Statistics</h3>
              <button
                type="button"
                role="switch"
                aria-checked={statsUpgraded}
                aria-label="Toggle Statistics upgrade"
                onClick={() => setStatsUpgraded((prev) => !prev)}
                className={`rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                  statsUpgraded
                    ? "border-accent-upgrade bg-accent-upgrade/20 text-accent-upgrade"
                    : "border-naval-border-strong bg-naval-inset text-zinc-400"
                }`}
              >
                UP {statsUpgraded ? "ON" : "OFF"}
              </button>
            </div>
            <table className="w-full text-sm">
              <tbody className="divide-y divide-naval-border">
                <tr>
                  <td className="py-2 text-zinc-400">Health</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-zinc-100">
                    {renderStatPair(ship.stats.health, statsUpgraded, 0)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-zinc-400">Speed</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-zinc-100">
                    {renderStatPair(ship.stats.speed, statsUpgraded, 2)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-zinc-400">Maneuvering ability</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-zinc-100">
                    {renderStatPair(ship.stats.maneuveringAbility, statsUpgraded, 2)}
                  </td>
                </tr>
                {ship.stats.carrierDeckResources ? (
                  <tr>
                    <td className="py-2 text-zinc-400">Resource points</td>
                    <td className="tabular-nums py-2 text-right font-semibold text-zinc-100">
                      {renderStatPair(ship.stats.carrierDeckResources, statsUpgraded, 0)}
                    </td>
                  </tr>
                ) : null}
                {ship.stats.oxygenCapacity ? (
                  <tr>
                    <td className="py-2 text-zinc-400">Oxygen capacity</td>
                    <td className="tabular-nums py-2 text-right font-semibold text-zinc-100">
                      {renderStatPair(ship.stats.oxygenCapacity, statsUpgraded, 0)}
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          {/* Visibility + UP toggle */}
          <div className="rounded border border-naval-border bg-naval-surface p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-semibold text-zinc-100">Visibility</h3>
              <button
                type="button"
                role="switch"
                aria-checked={visibilityUpgraded}
                aria-label="Toggle Visibility upgrade"
                onClick={() => setVisibilityUpgraded((prev) => !prev)}
                className={`rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                  visibilityUpgraded
                    ? "border-accent-upgrade bg-accent-upgrade/20 text-accent-upgrade"
                    : "border-naval-border-strong bg-naval-inset text-zinc-400"
                }`}
              >
                UP {visibilityUpgraded ? "ON" : "OFF"}
              </button>
            </div>
            <table className="w-full text-sm">
              <tbody className="divide-y divide-naval-border">
                <tr>
                  <td className="py-2 text-zinc-400">View Range</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-zinc-100">
                    {renderStatPair(ship.stats.viewRange, visibilityUpgraded, 2)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-zinc-400">Aerial Visibility</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-zinc-100">
                    {renderStatPair(ship.stats.aerialVisibility, visibilityUpgraded, 2)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-zinc-400">Surface Visibility</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-zinc-100">
                    {renderStatPair(ship.stats.surfaceVisibility, visibilityUpgraded, 2)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-zinc-400">Underwater Visibility</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-zinc-100">
                    {renderStatPair(ship.stats.underwaterVisibility, visibilityUpgraded, 2)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-zinc-400">Recon Data</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-zinc-100">
                    {renderStatPair(ship.stats.reconData, visibilityUpgraded, 0)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-zinc-400">Stealth</td>
                  <td className="py-2 text-right font-semibold text-zinc-100">
                    {ship.stats.hasStealth?.base ? "Yes" : "No"}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-zinc-400">Movement Penalty</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-zinc-100">
                    {renderStatPair(ship.stats.movementPenalty, visibilityUpgraded, 1)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Maximum potential DPM (Controlled dynamically by UP ON/OFF) */}
        <div className="rounded border border-naval-border bg-naval-surface p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-semibold text-zinc-100">
              Maximum potential DPM
            </h3>
            <button
              type="button"
              role="switch"
              aria-checked={statsUpgraded}
              aria-label="Toggle DPM upgrade"
              onClick={() => setStatsUpgraded((prev) => !prev)}
              className={`rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                statsUpgraded
                  ? "border-accent-upgrade bg-accent-upgrade/20 text-accent-upgrade"
                  : "border-naval-border-strong bg-naval-inset text-zinc-400"
              }`}
            >
              UP {statsUpgraded ? "ON" : "OFF"}
            </button>
          </div>
          <table className="w-full text-sm">
            <tbody className="divide-y divide-naval-border">
              <tr>
                <td className="py-2 font-medium text-zinc-200">Maximum potential DPM</td>
                <td
                  className={`tabular-nums py-2 text-right font-bold ${
                    statsUpgraded ? "text-accent-upgrade" : "text-zinc-100"
                  }`}
                >
                  {formatStatNumber(
                    statsUpgraded
                      ? combatStats.dpm.upgraded.total
                      : combatStats.dpm.base.total
                  )}
                </td>
              </tr>
              <tr>
                <td className="py-2 text-zinc-400">DPM vs surface targets</td>
                <td className="tabular-nums py-2 text-right font-medium text-zinc-200">
                  {formatStatNumber(
                    statsUpgraded
                      ? combatStats.dpm.upgraded.surface
                      : combatStats.dpm.base.surface
                  )}
                </td>
              </tr>
              <tr>
                <td className="py-2 text-zinc-400">DPM vs air targets</td>
                <td className="tabular-nums py-2 text-right font-medium text-zinc-200">
                  {formatStatNumber(
                    statsUpgraded
                      ? combatStats.dpm.upgraded.air
                      : combatStats.dpm.base.air
                  )}
                </td>
              </tr>
              <tr>
                <td className="py-2 text-zinc-400">DPM vs underwater targets</td>
                <td className="tabular-nums py-2 text-right font-medium text-zinc-200">
                  {formatStatNumber(
                    statsUpgraded
                      ? combatStats.dpm.upgraded.underwater
                      : combatStats.dpm.base.underwater
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Burst damage (Controlled dynamically by UP ON/OFF) */}
        <div className="rounded border border-naval-border bg-naval-surface p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-semibold text-zinc-100">Burst damage</h3>
            <button
              type="button"
              role="switch"
              aria-checked={statsUpgraded}
              aria-label="Toggle Burst damage upgrade"
              onClick={() => setStatsUpgraded((prev) => !prev)}
              className={`rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                statsUpgraded
                  ? "border-accent-upgrade bg-accent-upgrade/20 text-accent-upgrade"
                  : "border-naval-border-strong bg-naval-inset text-zinc-400"
              }`}
            >
              UP {statsUpgraded ? "ON" : "OFF"}
            </button>
          </div>
          <table className="w-full text-sm">
            <tbody className="divide-y divide-naval-border">
              <tr>
                <td className="py-2 font-medium text-zinc-200">Total burst damage</td>
                <td
                  className={`tabular-nums py-2 text-right font-bold ${
                    statsUpgraded ? "text-accent-upgrade" : "text-zinc-100"
                  }`}
                >
                  {formatStatNumber(
                    statsUpgraded
                      ? combatStats.burst.upgraded.total
                      : combatStats.burst.base.total
                  )}
                </td>
              </tr>
              <tr>
                <td className="py-2 text-zinc-400">Burst damage vs surface targets</td>
                <td className="tabular-nums py-2 text-right font-medium text-zinc-200">
                  {formatStatNumber(
                    statsUpgraded
                      ? combatStats.burst.upgraded.surface
                      : combatStats.burst.base.surface
                  )}
                </td>
              </tr>
              <tr>
                <td className="py-2 text-zinc-400">Burst damage vs air targets</td>
                <td className="tabular-nums py-2 text-right font-medium text-zinc-200">
                  {formatStatNumber(
                    statsUpgraded
                      ? combatStats.burst.upgraded.air
                      : combatStats.burst.base.air
                  )}
                </td>
              </tr>
              <tr>
                <td className="py-2 text-zinc-400">Burst damage vs underwater targets</td>
                <td className="tabular-nums py-2 text-right font-medium text-zinc-200">
                  {formatStatNumber(
                    statsUpgraded
                      ? combatStats.burst.upgraded.underwater
                      : combatStats.burst.base.underwater
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Consumables */}
        <div className="rounded border border-naval-border bg-naval-surface p-5">
          <h3 className="mb-3 text-base font-semibold text-zinc-100">Consumables</h3>
          <div className="grid grid-cols-1 gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
            {consumables.map(([label, pair]) => {
              if (!pair) return null;
              return (
                <div
                  key={label}
                  className="flex items-center justify-between border-b border-naval-border py-1.5"
                >
                  <span className="text-zinc-400">{label}</span>
                  <span className="tabular-nums font-semibold text-zinc-100">
                    {renderStatPair(pair, false, 0)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Modules / Weapon Slots Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-zinc-100">Modules</h2>
          <span className="text-xs text-zinc-400">
            Slot berlabel LOCKED tetap dan tidak dapat diganti
          </span>
        </div>

        {slots.length === 0 ? (
          <div className="rounded border border-naval-border bg-naval-surface p-6 text-center text-sm text-zinc-400">
            Kapal ini tidak memiliki slot modul terpasang.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {slots.map((slot) => {
              const slotRarityColor = getRarityColor(slot.itemRarity);
              const itemHref = getItemHref(slot);
              return (
                <div
                  key={slot.id}
                  className="flex flex-col overflow-hidden rounded border border-naval-border bg-naval-surface"
                >
                  <Link
                    href={itemHref}
                    className="relative block aspect-[16/9] w-full bg-naval-inset focus:outline-none focus:ring-2 focus:ring-accent-primary"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute left-0 top-0 z-10 h-0 w-0 border-r-[22px] border-t-[22px] border-r-transparent"
                      style={{ borderTopColor: slotRarityColor }}
                    />
                    <div className="absolute bottom-2.5 left-2.5 z-20 flex items-center gap-1.5">
                      <span className="tabular-nums rounded-sm bg-zinc-100 px-1.5 py-0.5 text-[11px] font-bold text-zinc-950">
                        {slot.count}X
                      </span>
                      {slot.locked ? (
                        <span className="rounded-sm bg-amber-400/95 px-1.5 py-0.5 text-[11px] font-bold text-zinc-950">
                          LOCKED
                        </span>
                      ) : null}
                    </div>
                    <EntityImage
                      src={slot.imagePath}
                      alt={slot.itemName}
                      subtitle={getSlotCategoryLabel(slot.slotCategory)}
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <p className="text-xs font-medium text-zinc-400">
                        <span style={{ color: slotRarityColor }}>{slot.itemRarity}</span> ·{" "}
                        {getSlotCategoryLabel(slot.slotCategory)}
                      </p>
                      <h3 className="mt-1 text-sm font-semibold text-zinc-100">
                        <Link href={itemHref} className="hover:text-accent-primary">
                          {slot.itemName}
                        </Link>
                      </h3>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-naval-border pt-3 text-xs">
                      <span className="tabular-nums text-zinc-400">
                        DPM: {formatStatNumber(slot.count * (statsUpgraded ? slot.dpmMax : slot.dpmBase))}
                      </span>
                      <Link
                        href={itemHref}
                        className="rounded-md bg-naval-elevated px-3 py-1.5 font-semibold text-zinc-100 hover:bg-accent-primary"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
