"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { EntityImage } from "./EntityImage";
import { getRarityColor } from "@/lib/nav-config";
import { formatStatNumber, getSlotCategoryLabel } from "@/lib/combat-stats";
import {
  buildComparePageHref,
  clearCompareTray,
  readCompareTray,
  removeCompareTrayItem,
} from "@/lib/compare-tray";
import type { CompareResult } from "@/lib/compare-data";
import type { StatValuePair } from "@/lib/catalog-queries";

interface CompareClientProps {
  result: CompareResult;
  hasQueryItems: boolean;
}

function readPairNum(
  pair: StatValuePair | undefined,
  upgraded: boolean
): number | null {
  if (!pair) return null;
  const raw = upgraded ? (pair.max ?? pair.base) : (pair.base ?? pair.max);
  return typeof raw === "number" && Number.isFinite(raw) ? raw : null;
}

function formatPairDisplay(
  pair: StatValuePair | undefined,
  upgraded: boolean,
  decimals = 0
): string {
  if (!pair) return "–";
  const raw = upgraded ? (pair.max ?? pair.base) : (pair.base ?? pair.max);
  if (raw === null || raw === undefined || raw === "") return "–";
  if (typeof raw === "number") {
    const formatted = formatStatNumber(raw, decimals);
    return pair.unit ? `${formatted} ${pair.unit}` : formatted;
  }
  return pair.unit ? `${String(raw)} ${pair.unit}` : String(raw);
}

function findBestMax(values: Array<number | null>): number | null {
  const nums = values.filter((v): v is number => v !== null && Number.isFinite(v));
  if (nums.length < 2) return null;
  const max = Math.max(...nums);
  const min = Math.min(...nums);
  if (max === min) return null;
  return max;
}

export function CompareClient({ result, hasQueryItems }: CompareClientProps) {
  const router = useRouter();
  const [upgraded, setUpgraded] = useState(false);

  useEffect(() => {
    if (!hasQueryItems) {
      const tray = readCompareTray();
      if (tray.length > 0) {
        router.replace(buildComparePageHref(tray));
      }
    }
  }, [hasQueryItems, router]);

  function handleRemoveColumn(slug: string) {
    const next = removeCompareTrayItem(slug);
    if (next.length > 0) {
      router.push(buildComparePageHref(next));
      return;
    }
    router.push("/compare");
  }

  function handleClear() {
    clearCompareTray();
    router.push("/compare");
  }

  if (result.columns.length === 0) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-zinc-100">Compare Unit</h1>
        </div>
        <div className="rounded border border-naval-border bg-naval-surface p-10 text-center">
          <p className="text-base font-semibold text-zinc-200">
            Belum ada item dipilih untuk dibandingkan
          </p>
          <p className="mt-2 text-sm text-zinc-400">
            Klik tombol Compare pada maksimal 3 Ships/Preset, Modules, Aircraft, atau
            Unmanned Vessels yang sejenis, lalu buka halaman ini.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              href="/ships"
              className="rounded bg-accent-primary px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
            >
              Jelajahi Ships
            </Link>
            <Link
              href="/presets"
              className="rounded border border-naval-border-strong bg-naval-inset px-4 py-2 text-sm font-semibold text-zinc-200 hover:border-naval-border-strong"
            >
              Lihat Preset
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">
            Compare ({result.columns.length}/3)
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Perbandingan statistik berdampingan · Angka terbaik ditandai hijau
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            role="switch"
            aria-checked={upgraded}
            aria-label="Toggle compare upgrade stats"
            onClick={() => setUpgraded((prev) => !prev)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
              upgraded
                ? "border-accent-upgrade bg-accent-upgrade/20 text-accent-upgrade"
                : "border-naval-border-strong bg-naval-surface text-zinc-300"
            }`}
          >
            UP {upgraded ? "ON" : "OFF"}
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="rounded border border-naval-border-strong bg-naval-surface px-3.5 py-1.5 text-xs font-semibold text-zinc-300 hover:border-red-500 hover:text-red-300"
          >
            Clear All
          </button>
        </div>
      </div>

      {result.kind === "ship" ? (
        <ShipCompareTable
          columns={result.columns}
          upgraded={upgraded}
          onRemove={handleRemoveColumn}
        />
      ) : null}

      {result.kind === "module" ? (
        <ModuleCompareTable
          columns={result.columns}
          upgraded={upgraded}
          onRemove={handleRemoveColumn}
        />
      ) : null}

      {result.kind === "aircraft" ? (
        <AircraftCompareTable
          columns={result.columns}
          upgraded={upgraded}
          onRemove={handleRemoveColumn}
        />
      ) : null}

      {result.kind === "uuv" ? (
        <UuvCompareTable
          columns={result.columns}
          upgraded={upgraded}
          onRemove={handleRemoveColumn}
        />
      ) : null}
    </div>
  );
}

function ShipCompareTable({
  columns,
  upgraded,
  onRemove,
}: {
  columns: Extract<CompareResult, { kind: "ship" }>["columns"];
  upgraded: boolean;
  onRemove: (id: string) => void;
}) {
  const numericRows: Array<{
    label: string;
    values: Array<number | null>;
    displays: string[];
  }> = [
    {
      label: "Health",
      values: columns.map((c) => readPairNum(c.ship.stats.health, upgraded)),
      displays: columns.map((c) => formatPairDisplay(c.ship.stats.health, upgraded, 0)),
    },
    {
      label: "Speed",
      values: columns.map((c) => readPairNum(c.ship.stats.speed, upgraded)),
      displays: columns.map((c) => formatPairDisplay(c.ship.stats.speed, upgraded, 2)),
    },
    {
      label: "Maneuvering ability",
      values: columns.map((c) => readPairNum(c.ship.stats.maneuveringAbility, upgraded)),
      displays: columns.map((c) =>
        formatPairDisplay(c.ship.stats.maneuveringAbility, upgraded, 2)
      ),
    },
    {
      label: "Maximum potential DPM (Sebelum Upgrade)",
      values: columns.map((c) => c.combatStats.dpm.base.total),
      displays: columns.map((c) => formatStatNumber(c.combatStats.dpm.base.total)),
    },
    {
      label: "Maximum potential DPM (Sesudah Upgrade)",
      values: columns.map((c) => c.combatStats.dpm.upgraded.total),
      displays: columns.map((c) => formatStatNumber(c.combatStats.dpm.upgraded.total)),
    },
    {
      label: "DPM vs surface (Sesudah Upgrade)",
      values: columns.map((c) => c.combatStats.dpm.upgraded.surface),
      displays: columns.map((c) => formatStatNumber(c.combatStats.dpm.upgraded.surface)),
    },
    {
      label: "DPM vs air (Sesudah Upgrade)",
      values: columns.map((c) => c.combatStats.dpm.upgraded.air),
      displays: columns.map((c) => formatStatNumber(c.combatStats.dpm.upgraded.air)),
    },
    {
      label: "DPM vs underwater (Sesudah Upgrade)",
      values: columns.map((c) => c.combatStats.dpm.upgraded.underwater),
      displays: columns.map((c) => formatStatNumber(c.combatStats.dpm.upgraded.underwater)),
    },
    {
      label: "Burst damage (Sebelum Upgrade)",
      values: columns.map((c) => c.combatStats.burst.base.total),
      displays: columns.map((c) => formatStatNumber(c.combatStats.burst.base.total)),
    },
    {
      label: "Burst damage (Sesudah Upgrade)",
      values: columns.map((c) => c.combatStats.burst.upgraded.total),
      displays: columns.map((c) => formatStatNumber(c.combatStats.burst.upgraded.total)),
    },
    {
      label: "Burst vs surface (Sesudah Upgrade)",
      values: columns.map((c) => c.combatStats.burst.upgraded.surface),
      displays: columns.map((c) => formatStatNumber(c.combatStats.burst.upgraded.surface)),
    },
    {
      label: "Burst vs air (Sesudah Upgrade)",
      values: columns.map((c) => c.combatStats.burst.upgraded.air),
      displays: columns.map((c) => formatStatNumber(c.combatStats.burst.upgraded.air)),
    },
    {
      label: "Burst vs underwater (Sesudah Upgrade)",
      values: columns.map((c) => c.combatStats.burst.upgraded.underwater),
      displays: columns.map((c) =>
        formatStatNumber(c.combatStats.burst.upgraded.underwater)
      ),
    },
    {
      label: "Radar range",
      values: columns.map((c) => readPairNum(c.ship.stats.radarRange, upgraded)),
      displays: columns.map((c) =>
        formatPairDisplay(c.ship.stats.radarRange, upgraded, 2)
      ),
    },
    {
      label: "Sonar range",
      values: columns.map((c) => readPairNum(c.ship.stats.sonarRange, upgraded)),
      displays: columns.map((c) =>
        formatPairDisplay(c.ship.stats.sonarRange, upgraded, 2)
      ),
    },
  ];

  return (
    <div className="overflow-x-auto rounded border border-naval-border bg-naval-surface">
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-naval-border bg-naval-inset/60 align-top">
            <th className="w-56 p-4 text-left text-xs font-semibold text-zinc-400">
              Unit / Atribut
            </th>
            {columns.map((col) => {
              const rarityColor = getRarityColor(col.ship.rarity);
              return (
                <th key={col.id} className="min-w-[210px] p-4 text-left font-normal">
                  <div className="space-y-2.5">
                    <div className="relative aspect-[16/9] overflow-hidden rounded border border-naval-border bg-naval-inset">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute left-0 top-0 z-10 h-0 w-0 border-r-[28px] border-t-[28px] border-r-transparent"
                        style={{ borderTopColor: rarityColor }}
                      />
                      {col.isPreset ? (
                        <span className="absolute right-2 top-2 z-20 rounded bg-accent-primary px-2 py-0.5 text-[10px] font-bold text-white">
                          PRESET
                        </span>
                      ) : null}
                      <EntityImage
                        src={col.ship.imagePath}
                        alt={col.ship.name}
                        subtitle={`Tier ${col.ship.tier}`}
                      />
                    </div>
                    <div>
                      {col.isPreset ? (
                        <p className="text-xs font-bold text-accent-upgrade">
                          {col.presetName}
                        </p>
                      ) : null}
                      <Link
                        href={col.href}
                        className="text-sm font-bold text-zinc-100 hover:text-accent-primary"
                      >
                        {col.ship.name}
                      </Link>
                      <p className="text-xs text-zinc-400">
                        <span style={{ color: rarityColor }}>{col.ship.rarity}</span> ·{" "}
                        {col.ship.type} · Tier {col.ship.tier}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(col.id)}
                      className="rounded border border-naval-border-strong px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:border-red-500 hover:text-red-300"
                    >
                      Hapus
                    </button>
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-naval-border">
          {numericRows.map((row) => {
            const best = findBestMax(row.values);
            return (
              <tr key={row.label} className="hover:bg-naval-hover/40">
                <td className="px-4 py-2.5 text-zinc-400">{row.label}</td>
                {row.displays.map((disp, idx) => {
                  const val = row.values[idx];
                  const isBest = best !== null && val !== null && val === best;
                  return (
                    <td
                      key={`${row.label}-${columns[idx].id}`}
                      className={`tabular-nums px-4 py-2.5 ${
                        isBest ? "font-bold text-accent-upgrade" : "font-medium text-zinc-100"
                      }`}
                    >
                      {disp}
                    </td>
                  );
                })}
              </tr>
            );
          })}
          <tr className="align-top">
            <td className="px-4 py-3 text-zinc-400">Modules / Slot Senjata</td>
            {columns.map((col) => (
              <td key={`${col.id}-slots`} className="px-4 py-3">
                <ul className="space-y-1.5 text-xs">
                  {col.slots.map((slot) => (
                    <li
                      key={slot.id}
                      className="flex items-center justify-between gap-2 rounded border border-naval-border bg-naval-inset px-2.5 py-1.5"
                    >
                      <span className="text-zinc-200">
                        <strong className="tabular-nums">{slot.count}X</strong>{" "}
                        {slot.itemName}
                      </span>
                      {slot.locked ? (
                        <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                          LOCKED
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function ModuleCompareTable({
  columns,
  upgraded,
  onRemove,
}: {
  columns: Extract<CompareResult, { kind: "module" }>["columns"];
  upgraded: boolean;
  onRemove: (slug: string) => void;
}) {
  const rows: Array<{
    label: string;
    values: Array<number | null>;
    displays: string[];
  }> = [
    {
      label: "DPM",
      values: columns.map((m) => (upgraded ? m.dpmMax : m.dpmBase)),
      displays: columns.map((m) => formatStatNumber(upgraded ? m.dpmMax : m.dpmBase)),
    },
    {
      label: "Burst Damage",
      values: columns.map((m) => (upgraded ? m.burstMax : m.burstBase)),
      displays: columns.map((m) => formatStatNumber(upgraded ? m.burstMax : m.burstBase)),
    },
    {
      label: "Damage per shot",
      values: columns.map((m) => readPairNum(m.weapons[0]?.damage, upgraded)),
      displays: columns.map((m) => formatPairDisplay(m.weapons[0]?.damage, upgraded, 0)),
    },
    {
      label: "Range",
      values: columns.map((m) => readPairNum(m.weapons[0]?.range, upgraded)),
      displays: columns.map((m) => formatPairDisplay(m.weapons[0]?.range, upgraded, 2)),
    },
    {
      label: "Target",
      values: columns.map(() => null),
      displays: columns.map((m) => m.target || "–"),
    },
  ];

  return (
    <GenericItemCompareTable
      headers={columns.map((m) => ({
        slug: m.slug,
        name: m.name,
        rarity: m.rarity,
        subtitle: `${getSlotCategoryLabel(m.category)} · Tier ${m.tier}`,
        imagePath: m.imagePath,
        href: `/modules/${m.category}/${m.slug}`,
      }))}
      rows={rows}
      onRemove={onRemove}
    />
  );
}

function AircraftCompareTable({
  columns,
  upgraded,
  onRemove,
}: {
  columns: Extract<CompareResult, { kind: "aircraft" }>["columns"];
  upgraded: boolean;
  onRemove: (slug: string) => void;
}) {
  const rows = [
    {
      label: "Maximum potential DPM",
      values: columns.map((a) => (upgraded ? a.dpmMax : a.dpmBase)),
      displays: columns.map((a) => formatStatNumber(upgraded ? a.dpmMax : a.dpmBase)),
    },
    {
      label: "DPM vs surface",
      values: columns.map((a) => (upgraded ? a.dpmSurfaceMax : a.dpmSurfaceBase)),
      displays: columns.map((a) =>
        formatStatNumber(upgraded ? a.dpmSurfaceMax : a.dpmSurfaceBase)
      ),
    },
    {
      label: "DPM vs air",
      values: columns.map((a) => (upgraded ? a.dpmAirMax : a.dpmAirBase)),
      displays: columns.map((a) => formatStatNumber(upgraded ? a.dpmAirMax : a.dpmAirBase)),
    },
    {
      label: "DPM vs underwater",
      values: columns.map((a) => (upgraded ? a.dpmUnderwaterMax : a.dpmUnderwaterBase)),
      displays: columns.map((a) =>
        formatStatNumber(upgraded ? a.dpmUnderwaterMax : a.dpmUnderwaterBase)
      ),
    },
    {
      label: "Burst damage",
      values: columns.map((a) => (upgraded ? a.burstMax : a.burstBase)),
      displays: columns.map((a) => formatStatNumber(upgraded ? a.burstMax : a.burstBase)),
    },
    {
      label: "Health",
      values: columns.map((a) => readPairNum(a.stats.health, upgraded)),
      displays: columns.map((a) => formatPairDisplay(a.stats.health, upgraded, 0)),
    },
    {
      label: "Speed",
      values: columns.map((a) => readPairNum(a.stats.speed, upgraded)),
      displays: columns.map((a) => formatPairDisplay(a.stats.speed, upgraded, 2)),
    },
  ];

  return (
    <GenericItemCompareTable
      headers={columns.map((a) => ({
        slug: a.slug,
        name: a.name,
        rarity: a.rarity,
        subtitle: `${getSlotCategoryLabel(a.category)} · Tier ${a.tier}`,
        imagePath: a.imagePath,
        href: `/aircraft/${a.category}/${a.slug}`,
      }))}
      rows={rows}
      onRemove={onRemove}
    />
  );
}

function UuvCompareTable({
  columns,
  upgraded,
  onRemove,
}: {
  columns: Extract<CompareResult, { kind: "uuv" }>["columns"];
  upgraded: boolean;
  onRemove: (slug: string) => void;
}) {
  const rows = [
    {
      label: "Maximum potential DPM",
      values: columns.map((u) => (upgraded ? u.dpmMax : u.dpmBase)),
      displays: columns.map((u) => formatStatNumber(upgraded ? u.dpmMax : u.dpmBase)),
    },
    {
      label: "DPM vs surface",
      values: columns.map((u) => (upgraded ? u.dpmSurfaceMax : u.dpmSurfaceBase)),
      displays: columns.map((u) =>
        formatStatNumber(upgraded ? u.dpmSurfaceMax : u.dpmSurfaceBase)
      ),
    },
    {
      label: "DPM vs underwater",
      values: columns.map((u) => (upgraded ? u.dpmUnderwaterMax : u.dpmUnderwaterBase)),
      displays: columns.map((u) =>
        formatStatNumber(upgraded ? u.dpmUnderwaterMax : u.dpmUnderwaterBase)
      ),
    },
    {
      label: "Burst damage",
      values: columns.map((u) => (upgraded ? u.burstMax : u.burstBase)),
      displays: columns.map((u) => formatStatNumber(upgraded ? u.burstMax : u.burstBase)),
    },
    {
      label: "Health",
      values: columns.map((u) => readPairNum(u.stats.health, upgraded)),
      displays: columns.map((u) => formatPairDisplay(u.stats.health, upgraded, 0)),
    },
    {
      label: "Speed",
      values: columns.map((u) => readPairNum(u.stats.speed, upgraded)),
      displays: columns.map((u) => formatPairDisplay(u.stats.speed, upgraded, 2)),
    },
  ];

  return (
    <GenericItemCompareTable
      headers={columns.map((u) => ({
        slug: u.slug,
        name: u.name,
        rarity: u.rarity,
        subtitle: `${u.type} · Tier ${u.tier}`,
        imagePath: u.imagePath,
        href: `/uuvs/${u.slug}`,
      }))}
      rows={rows}
      onRemove={onRemove}
    />
  );
}

function GenericItemCompareTable({
  headers,
  rows,
  onRemove,
}: {
  headers: Array<{
    slug: string;
    name: string;
    rarity: string;
    subtitle: string;
    imagePath: string;
    href: string;
  }>;
  rows: Array<{ label: string; values: Array<number | null>; displays: string[] }>;
  onRemove: (slug: string) => void;
}) {
  return (
    <div className="overflow-x-auto rounded border border-naval-border bg-naval-surface">
      <table className="w-full min-w-[580px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-naval-border bg-naval-inset/60 align-top">
            <th className="w-52 p-4 text-left text-xs font-semibold text-zinc-400">
              Unit / Metrik
            </th>
            {headers.map((h) => {
              const rarityColor = getRarityColor(h.rarity);
              return (
                <th key={h.slug} className="min-w-[190px] p-4 text-left font-normal">
                  <div className="space-y-2.5">
                    <div className="relative aspect-[16/9] overflow-hidden rounded border border-naval-border bg-naval-inset">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute left-0 top-0 z-10 h-0 w-0 border-r-[28px] border-t-[28px] border-r-transparent"
                        style={{ borderTopColor: rarityColor }}
                      />
                      <EntityImage src={h.imagePath} alt={h.name} subtitle={h.subtitle} />
                    </div>
                    <div>
                      <Link
                        href={h.href}
                        className="text-sm font-bold text-zinc-100 hover:text-accent-primary"
                      >
                        {h.name}
                      </Link>
                      <p className="text-xs text-zinc-400">
                        <span style={{ color: rarityColor }}>{h.rarity}</span> · {h.subtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(h.slug)}
                      className="rounded border border-naval-border-strong px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:border-red-500 hover:text-red-300"
                    >
                      Hapus
                    </button>
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-naval-border">
          {rows.map((row) => {
            const best = findBestMax(row.values);
            return (
              <tr key={row.label} className="hover:bg-naval-hover/40">
                <td className="px-4 py-2.5 text-zinc-400">{row.label}</td>
                {row.displays.map((disp, idx) => {
                  const val = row.values[idx];
                  const isBest = best !== null && val !== null && val === best;
                  return (
                    <td
                      key={`${row.label}-${headers[idx].slug}`}
                      className={`tabular-nums px-4 py-2.5 ${
                        isBest ? "font-bold text-accent-upgrade" : "font-medium text-zinc-100"
                      }`}
                    >
                      {disp}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
