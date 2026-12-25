"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { EntityImage } from "./EntityImage";
import { getRarityColor } from "@/lib/nav-config";
import { formatStatNumber, getSlotCategoryLabel } from "@/lib/combat-stats";
import {
  buildComparePageHref,
  clearCompareTray,
  readCompareTray,
  removeCompareTrayItem,
  toggleCompareTrayItem,
  type CompareKind,
} from "@/lib/compare-tray";
import type { CompareResult } from "@/lib/compare-data";
import type { StatValuePair } from "@/lib/catalog-queries";
import type { ComparePickerOption } from "@/app/api/compare-options/route";

interface CompareClientProps {
  result: CompareResult;
  hasQueryItems: boolean;
}

interface CompareRow {
  label: string;
  values?: Array<number | null>;
  displays: string[];
  lowerIsBetter?: boolean;
}

const SLOT_INDICES = [0, 1, 2] as const;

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
  if (typeof raw === "boolean") return raw ? "Yes" : "No";
  if (typeof raw === "number") {
    const formatted = formatStatNumber(raw, decimals);
    return pair.unit ? `${formatted} ${pair.unit}` : formatted;
  }
  return pair.unit ? `${String(raw)} ${pair.unit}` : String(raw);
}

function findBestIndexValue(
  values: Array<number | null> | undefined,
  lowerIsBetter = false
): number | null {
  if (!values) return null;
  const nums = values.filter((v): v is number => v !== null && Number.isFinite(v));
  if (nums.length < 2) return null;
  const best = lowerIsBetter ? Math.min(...nums) : Math.max(...nums);
  const worst = lowerIsBetter ? Math.max(...nums) : Math.min(...nums);
  if (best === worst) return null;
  return best;
}

function padThree<T>(columns: T[]): Array<T | null> {
  return SLOT_INDICES.map((i) => columns[i] ?? null);
}

function buildTextRow(
  label: string,
  slots: Array<string | undefined | null>
): CompareRow {
  return {
    label,
    displays: slots.map((s) => (s && String(s).trim() ? String(s) : "–")),
  };
}

function buildStatRow(
  label: string,
  pairs: Array<StatValuePair | undefined>,
  upgraded: boolean,
  decimals = 0,
  lowerIsBetter = false
): CompareRow {
  return {
    label,
    values: pairs.map((p) => readPairNum(p, upgraded)),
    displays: pairs.map((p) => formatPairDisplay(p, upgraded, decimals)),
    lowerIsBetter,
  };
}

export function CompareClient({ result, hasQueryItems }: CompareClientProps) {
  const router = useRouter();
  const [upgraded, setUpgraded] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerOptions, setPickerOptions] = useState<ComparePickerOption[]>([]);
  const [pickerLoading, setPickerLoading] = useState(false);
  const [pickerQuery, setPickerQuery] = useState("");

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

  async function handleOpenAddPicker() {
    setPickerOpen(true);
    setPickerQuery("");
    if (pickerOptions.length > 0) return;
    setPickerLoading(true);
    try {
      const res = await fetch(`/api/compare-options?kind=${result.kind}`);
      if (res.ok) {
        const data = (await res.json()) as { options?: ComparePickerOption[] };
        setPickerOptions(data.options ?? []);
      }
    } finally {
      setPickerLoading(false);
    }
  }

  function handleSelectOption(opt: ComparePickerOption) {
    const res = toggleCompareTrayItem({
      slug: opt.slug,
      name: opt.name,
      kind: result.kind,
    });
    setPickerOpen(false);
    if (res.items.length > 0) {
      router.push(buildComparePageHref(res.items));
    }
  }

  const activeIds = useMemo(() => {
    if (result.kind === "ship") return new Set(result.columns.map((c) => c.id));
    return new Set(result.columns.map((c) => c.slug));
  }, [result]);

  const filteredPickerOptions = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    return pickerOptions
      .filter((opt) => !activeIds.has(opt.slug))
      .filter((opt) => !q || opt.name.toLowerCase().includes(q) || opt.subtitle.toLowerCase().includes(q))
      .slice(0, 60);
  }, [pickerOptions, activeIds, pickerQuery]);

  if (result.columns.length === 0) {
    return (
      <div className="mx-auto max-w-5xl space-y-6">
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
            Perbandingan seluruh statistik berdampingan · Nilai terbaik ditandai hijau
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
          onAddSlot={handleOpenAddPicker}
        />
      ) : null}

      {result.kind === "module" ? (
        <ModuleCompareTable
          columns={result.columns}
          upgraded={upgraded}
          onRemove={handleRemoveColumn}
          onAddSlot={handleOpenAddPicker}
        />
      ) : null}

      {result.kind === "aircraft" ? (
        <AircraftCompareTable
          columns={result.columns}
          upgraded={upgraded}
          onRemove={handleRemoveColumn}
          onAddSlot={handleOpenAddPicker}
        />
      ) : null}

      {result.kind === "uuv" ? (
        <UuvCompareTable
          columns={result.columns}
          upgraded={upgraded}
          onRemove={handleRemoveColumn}
          onAddSlot={handleOpenAddPicker}
        />
      ) : null}

      {pickerOpen ? (
        <CompareAddModal
          kind={result.kind}
          query={pickerQuery}
          loading={pickerLoading}
          options={filteredPickerOptions}
          onQueryChange={setPickerQuery}
          onSelect={handleSelectOption}
          onClose={() => setPickerOpen(false)}
        />
      ) : null}
    </div>
  );
}

function EmptySlotHeader({ onAdd }: { onAdd: () => void }) {
  return (
    <th className="min-w-[200px] p-4 text-left align-top font-normal">
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={onAdd}
          aria-label="Tambah unit ke Compare"
          className="flex aspect-[16/9] w-full flex-col items-center justify-center gap-1.5 rounded border border-dashed border-naval-border-strong bg-naval-inset/50 text-zinc-400 transition-colors hover:border-accent-primary hover:bg-naval-hover hover:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-accent-primary"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded border border-naval-border-strong bg-naval-surface text-xl font-bold leading-none">
            +
          </span>
          <span className="text-xs font-medium">Tambah Unit</span>
        </button>
        <p className="text-xs text-zinc-500">Slot kosong</p>
      </div>
    </th>
  );
}

function CompareAddModal({
  kind,
  query,
  loading,
  options,
  onQueryChange,
  onSelect,
  onClose,
}: {
  kind: CompareKind;
  query: string;
  loading: boolean;
  options: ComparePickerOption[];
  onQueryChange: (val: string) => void;
  onSelect: (opt: ComparePickerOption) => void;
  onClose: () => void;
}) {
  const kindTitle: Record<CompareKind, string> = {
    ship: "Ships / Preset",
    module: "Modules",
    aircraft: "Aircraft",
    uuv: "Unmanned Vessels",
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Tambah ${kindTitle[kind]} ke Compare`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-black/75"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden rounded border border-naval-border-strong bg-naval-sidebar shadow-2xl">
        <div className="flex items-center justify-between border-b border-naval-border px-5 py-4">
          <h2 className="text-base font-bold text-zinc-100">
            Tambah {kindTitle[kind]} untuk Compare
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-naval-border-strong px-3 py-1 text-xs font-semibold text-zinc-300 hover:text-white"
          >
            Close
          </button>
        </div>

        <div className="border-b border-naval-border px-5 py-3">
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={`Cari ${kindTitle[kind]}...`}
            aria-label="Cari unit untuk compare"
            className="w-full rounded border border-naval-border bg-naval-canvas px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-accent-primary focus:outline-none"
          />
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto p-5">
          {loading ? (
            <p className="py-8 text-center text-sm text-zinc-400">Memuat daftar...</p>
          ) : options.length === 0 ? (
            <p className="py-8 text-center text-sm text-zinc-400">
              Tidak ada unit yang cocok.
            </p>
          ) : (
            options.map((opt) => (
              <div
                key={opt.slug}
                className="flex items-center justify-between gap-3 rounded border border-naval-border bg-naval-surface p-2.5 hover:border-naval-border-strong"
              >
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded border border-naval-border bg-naval-inset">
                  <EntityImage
                    src={opt.imagePath}
                    alt={opt.name}
                    className="object-cover object-center"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-zinc-100">
                    {opt.name}
                  </p>
                  <p className="text-xs text-zinc-400">{opt.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelect(opt)}
                  className="shrink-0 rounded bg-accent-primary px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-accent-hover"
                >
                  Pilih
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function CompareRowsBody({
  sections,
  slotCount = 3,
}: {
  sections: Array<{ title: string; rows: CompareRow[] }>;
  slotCount?: number;
}) {
  return (
    <tbody className="divide-y divide-naval-border">
      {sections.map((section) => {
        if (section.rows.length === 0) return null;
        return (
          <SectionGroup
            key={section.title}
            title={section.title}
            rows={section.rows}
            slotCount={slotCount}
          />
        );
      })}
    </tbody>
  );
}

function SectionGroup({
  title,
  rows,
  slotCount,
}: {
  title: string;
  rows: CompareRow[];
  slotCount: number;
}) {
  return (
    <>
      <tr className="bg-naval-elevated/60">
        <td
          colSpan={slotCount + 1}
          className="px-4 py-2 text-xs font-bold text-zinc-300"
        >
          {title}
        </td>
      </tr>
      {rows.map((row) => {
        const best = findBestIndexValue(row.values, row.lowerIsBetter);
        return (
          <tr key={`${title}-${row.label}`} className="hover:bg-naval-hover/40">
            <td className="px-4 py-2.5 text-zinc-400">{row.label}</td>
            {SLOT_INDICES.map((idx) => {
              const disp = row.displays[idx] ?? "–";
              const val = row.values?.[idx] ?? null;
              const isBest = best !== null && val !== null && val === best;
              const isEmpty = disp === "–";
              return (
                <td
                  key={`${title}-${row.label}-${idx}`}
                  className={`tabular-nums px-4 py-2.5 ${
                    isBest
                      ? "font-bold text-accent-upgrade"
                      : isEmpty
                        ? "text-zinc-500"
                        : "font-medium text-zinc-100"
                  }`}
                >
                  {disp}
                </td>
              );
            })}
          </tr>
        );
      })}
    </>
  );
}

function ShipCompareTable({
  columns,
  upgraded,
  onRemove,
  onAddSlot,
}: {
  columns: Extract<CompareResult, { kind: "ship" }>["columns"];
  upgraded: boolean;
  onRemove: (id: string) => void;
  onAddSlot: () => void;
}) {
  const padded = padThree(columns);

  const basicRows: CompareRow[] = [
    buildTextRow("Type", padded.map((c) => c?.ship.type)),
    buildTextRow("Rarity", padded.map((c) => c?.ship.rarity)),
    buildTextRow("Tier", padded.map((c) => c?.ship.tier)),
    buildTextRow("Country", padded.map((c) => c?.ship.country)),
    buildTextRow("Bonus", padded.map((c) => c?.ship.bonus)),
    buildTextRow("Date", padded.map((c) => c?.ship.characteristics?.Date)),
    buildTextRow("How to obtain", padded.map((c) => c?.ship.howToObtain)),
    buildTextRow("Year", padded.map((c) => c?.ship.characteristics?.Year)),
    buildTextRow("Displacement", padded.map((c) => c?.ship.characteristics?.Displacement)),
    buildTextRow("Length", padded.map((c) => c?.ship.characteristics?.Length)),
    buildTextRow("Width", padded.map((c) => c?.ship.characteristics?.Width)),
  ];

  const shopKeys = Array.from(
    new Set(columns.flatMap((c) => Object.keys(c.ship.shop || {})))
  );
  const shopRows = shopKeys.map((k) =>
    buildTextRow(k, padded.map((c) => c?.ship.shop?.[k]))
  );

  const statRows: CompareRow[] = [
    buildStatRow("Health", padded.map((c) => c?.ship.stats.health), upgraded, 0),
    buildStatRow("Speed", padded.map((c) => c?.ship.stats.speed), upgraded, 2),
    buildStatRow(
      "Maneuvering ability",
      padded.map((c) => c?.ship.stats.maneuveringAbility),
      upgraded,
      2
    ),
    buildStatRow(
      "Resource points",
      padded.map((c) => c?.ship.stats.carrierDeckResources),
      upgraded,
      0
    ),
    buildStatRow(
      "Oxygen capacity",
      padded.map((c) => c?.ship.stats.oxygenCapacity),
      upgraded,
      0
    ),
  ];

  const damageRows: CompareRow[] = [
    {
      label: "Maximum potential DPM",
      values: padded.map((c) =>
        c ? (upgraded ? c.combatStats.dpm.upgraded.total : c.combatStats.dpm.base.total) : null
      ),
      displays: padded.map((c) =>
        c
          ? formatStatNumber(
              upgraded ? c.combatStats.dpm.upgraded.total : c.combatStats.dpm.base.total
            )
          : "–"
      ),
    },
    {
      label: "DPM vs surface targets",
      values: padded.map((c) =>
        c
          ? upgraded
            ? c.combatStats.dpm.upgraded.surface
            : c.combatStats.dpm.base.surface
          : null
      ),
      displays: padded.map((c) =>
        c
          ? formatStatNumber(
              upgraded ? c.combatStats.dpm.upgraded.surface : c.combatStats.dpm.base.surface
            )
          : "–"
      ),
    },
    {
      label: "DPM vs air targets",
      values: padded.map((c) =>
        c ? (upgraded ? c.combatStats.dpm.upgraded.air : c.combatStats.dpm.base.air) : null
      ),
      displays: padded.map((c) =>
        c
          ? formatStatNumber(
              upgraded ? c.combatStats.dpm.upgraded.air : c.combatStats.dpm.base.air
            )
          : "–"
      ),
    },
    {
      label: "DPM vs underwater targets",
      values: padded.map((c) =>
        c
          ? upgraded
            ? c.combatStats.dpm.upgraded.underwater
            : c.combatStats.dpm.base.underwater
          : null
      ),
      displays: padded.map((c) =>
        c
          ? formatStatNumber(
              upgraded
                ? c.combatStats.dpm.upgraded.underwater
                : c.combatStats.dpm.base.underwater
            )
          : "–"
      ),
    },
    {
      label: "Burst damage",
      values: padded.map((c) =>
        c
          ? upgraded
            ? c.combatStats.burst.upgraded.total
            : c.combatStats.burst.base.total
          : null
      ),
      displays: padded.map((c) =>
        c
          ? formatStatNumber(
              upgraded ? c.combatStats.burst.upgraded.total : c.combatStats.burst.base.total
            )
          : "–"
      ),
    },
    {
      label: "Burst vs surface targets",
      values: padded.map((c) =>
        c
          ? upgraded
            ? c.combatStats.burst.upgraded.surface
            : c.combatStats.burst.base.surface
          : null
      ),
      displays: padded.map((c) =>
        c
          ? formatStatNumber(
              upgraded
                ? c.combatStats.burst.upgraded.surface
                : c.combatStats.burst.base.surface
            )
          : "–"
      ),
    },
    {
      label: "Burst vs air targets",
      values: padded.map((c) =>
        c
          ? upgraded
            ? c.combatStats.burst.upgraded.air
            : c.combatStats.burst.base.air
          : null
      ),
      displays: padded.map((c) =>
        c
          ? formatStatNumber(
              upgraded ? c.combatStats.burst.upgraded.air : c.combatStats.burst.base.air
            )
          : "–"
      ),
    },
    {
      label: "Burst vs underwater targets",
      values: padded.map((c) =>
        c
          ? upgraded
            ? c.combatStats.burst.upgraded.underwater
            : c.combatStats.burst.base.underwater
          : null
      ),
      displays: padded.map((c) =>
        c
          ? formatStatNumber(
              upgraded
                ? c.combatStats.burst.upgraded.underwater
                : c.combatStats.burst.base.underwater
            )
          : "–"
      ),
    },
  ];

  const visibilityRows: CompareRow[] = [
    buildStatRow("View Range", padded.map((c) => c?.ship.stats.viewRange), upgraded, 2),
    buildStatRow(
      "Aerial Visibility",
      padded.map((c) => c?.ship.stats.aerialVisibility),
      upgraded,
      2,
      true
    ),
    buildStatRow(
      "Surface Visibility",
      padded.map((c) => c?.ship.stats.surfaceVisibility),
      upgraded,
      2,
      true
    ),
    buildStatRow(
      "Underwater Visibility",
      padded.map((c) => c?.ship.stats.underwaterVisibility),
      upgraded,
      2,
      true
    ),
    buildStatRow("Recon Data", padded.map((c) => c?.ship.stats.reconData), upgraded, 0),
    buildTextRow(
      "Stealth",
      padded.map((c) => (c ? (c.ship.stats.hasStealth?.base ? "Yes" : "No") : null))
    ),
    buildStatRow(
      "Movement Penalty",
      padded.map((c) => c?.ship.stats.movementPenalty),
      upgraded,
      1,
      true
    ),
  ];

  const consumableDefs: Array<[string, string]> = [
    ["Damage Control", "consumableDamageControl"],
    ["Countermeasures", "consumableCountermeasures"],
    ["Ammunition Reserve", "consumableAmmoReserve"],
    ["Smoke", "consumableSmoke"],
    ["Electronic Warfare", "consumableElectronicWarfare"],
    ["Engine Boost", "consumableEngineBoost"],
    ["Torpedo Countermeasures", "consumableTorpedoCountermeasures"],
    ["Oxygen Reserve", "consumableOxygenReserve"],
  ];
  const consumableRows = consumableDefs
    .filter(([, key]) => columns.some((c) => c.ship.stats[key]))
    .map(([label, key]) =>
      buildStatRow(label, padded.map((c) => c?.ship.stats[key]), false, 0)
    );

  return (
    <div className="overflow-x-auto rounded border border-naval-border bg-naval-surface">
      <table className="w-full min-w-[780px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-naval-border bg-naval-inset/40 align-top">
            <th className="w-56 p-4 text-left text-xs font-semibold text-zinc-400">
              Unit / Atribut
            </th>
            {padded.map((col, idx) => {
              if (!col) {
                return <EmptySlotHeader key={`empty-${idx}`} onAdd={onAddSlot} />;
              }
              const rarityColor = getRarityColor(col.ship.rarity);
              return (
                <th key={col.id} className="min-w-[200px] p-4 text-left font-normal">
                  <div className="space-y-2.5">
                    <div className="relative aspect-[16/9] overflow-hidden rounded border border-naval-border bg-naval-inset">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute left-0 top-0 z-10 h-0 w-0 border-r-[22px] border-t-[22px] border-r-transparent"
                        style={{ borderTopColor: rarityColor }}
                      />
                      {col.isPreset ? (
                        <span className="absolute right-2 top-2 z-20 rounded-sm bg-accent-primary px-2 py-0.5 text-[10px] font-bold text-white">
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
        <CompareRowsBody
          sections={[
            { title: "Basic & Characteristics", rows: [...basicRows, ...shopRows] },
            { title: "Statistics", rows: statRows },
            { title: "Maximum potential DPM & Burst damage", rows: damageRows },
            { title: "Visibility", rows: visibilityRows },
            { title: "Consumables", rows: consumableRows },
          ]}
        />
        <tbody className="divide-y divide-naval-border">
          <tr className="align-top">
            <td className="px-4 py-3 text-zinc-400">Modules / Slot Senjata</td>
            {padded.map((col, idx) => (
              <td key={col ? `${col.id}-slots` : `empty-slots-${idx}`} className="px-4 py-3">
                {!col ? (
                  <span className="text-zinc-500">–</span>
                ) : (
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
                          <span className="rounded-sm bg-amber-400/90 px-1.5 py-0.5 text-[10px] font-bold text-zinc-950">
                            LOCKED
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                )}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

const MODULE_WEAPON_FIELDS: Array<{
  key: string;
  label: string;
  decimals?: number;
  lowerIsBetter?: boolean;
}> = [
  { key: "weaponFireRange", label: "Range", decimals: 2 },
  { key: "weaponMinFireRange", label: "Min range", decimals: 2, lowerIsBetter: true },
  { key: "ammoCount", label: "Ammo count", decimals: 0 },
  { key: "weaponReload", label: "Reload time", decimals: 2, lowerIsBetter: true },
  { key: "weaponClipSize", label: "Clip size", decimals: 0 },
  { key: "weaponFireRate", label: "Fire rate", decimals: 2 },
  { key: "lockTimeMax", label: "Lock-on time", decimals: 2, lowerIsBetter: true },
  { key: "projectileDamage", label: "Damage per shot", decimals: 0 },
  { key: "projectileDamageWithCriticalDamage", label: "Damage with crit", decimals: 0 },
  { key: "criticalDamageChance", label: "Critical damage chance", decimals: 0 },
  { key: "aoeDamage", label: "AoE damage", decimals: 0 },
  { key: "aoeDamageRadius", label: "AoE radius", decimals: 2 },
  { key: "weaponLaunchCount", label: "Shots in volley", decimals: 0 },
  { key: "weaponFireCount", label: "Projectiles per shot", decimals: 0 },
  { key: "projectileStartSpeed", label: "Projectile start speed", decimals: 2 },
  { key: "projectileSpeed", label: "Projectile max speed", decimals: 2 },
  { key: "projectileAcceleration", label: "Projectile acceleration", decimals: 2 },
  { key: "projectileHealth", label: "Projectile health", decimals: 0 },
  { key: "projectileSpread", label: "Dispersion / spread", decimals: 2, lowerIsBetter: true },
  { key: "weaponLaunchDelayMax", label: "Launch delay", decimals: 2, lowerIsBetter: true },
  { key: "bulletGuidance", label: "Guidance" },
  { key: "flightAltitude", label: "Flight altitude" },
  { key: "projectileRicochet", label: "Ricochet" },
  { key: "susceptibleToCountermeasures", label: "Countermeasures vulnerable" },
];

function ModuleCompareTable({
  columns,
  upgraded,
  onRemove,
  onAddSlot,
}: {
  columns: Extract<CompareResult, { kind: "module" }>["columns"];
  upgraded: boolean;
  onRemove: (slug: string) => void;
  onAddSlot: () => void;
}) {
  const padded = padThree(columns);

  const infoRows: CompareRow[] = [
    buildTextRow("Category", padded.map((m) => (m ? getSlotCategoryLabel(m.category) : null))),
    buildTextRow("Subcategory", padded.map((m) => m?.subcategory)),
    buildTextRow("Rarity", padded.map((m) => m?.rarity)),
    buildTextRow("Tier", padded.map((m) => m?.tier)),
    buildTextRow("Control type", padded.map((m) => m?.controlType)),
    buildTextRow("Target", padded.map((m) => m?.target)),
    buildTextRow("Underwater launch", padded.map((m) => m?.underwaterLaunch)),
    buildTextRow("Country", padded.map((m) => m?.country)),
    buildTextRow("Date", padded.map((m) => m?.characteristics?.Date)),
    buildTextRow("How to obtain", padded.map((m) => m?.howToObtain)),
  ];

  const shopKeys = Array.from(new Set(columns.flatMap((m) => Object.keys(m.shop || {}))));
  const shopRows = shopKeys.map((k) =>
    buildTextRow(k, padded.map((m) => m?.shop?.[k]))
  );

  const damageRows: CompareRow[] = [
    {
      label: "Maximum potential DPM",
      values: padded.map((m) => (m ? (upgraded ? m.dpmMax : m.dpmBase) : null)),
      displays: padded.map((m) =>
        m ? formatStatNumber(upgraded ? m.dpmMax : m.dpmBase) : "–"
      ),
    },
    {
      label: "Burst damage",
      values: padded.map((m) => (m ? (upgraded ? m.burstMax : m.burstBase) : null)),
      displays: padded.map((m) =>
        m ? formatStatNumber(upgraded ? m.burstMax : m.burstBase) : "–"
      ),
    },
  ];

  const weaponRows = MODULE_WEAPON_FIELDS.filter((f) =>
    columns.some((m) => m.weapons[0]?.[f.key])
  ).map((f) =>
    buildStatRow(
      f.label,
      padded.map((m) => m?.weapons[0]?.[f.key]),
      upgraded,
      f.decimals ?? 0,
      f.lowerIsBetter
    )
  );

  return (
    <GenericItemCompareTable
      headers={padded.map((m) =>
        m
          ? {
              slug: m.slug,
              name: m.name,
              rarity: m.rarity,
              subtitle: `${getSlotCategoryLabel(m.category)} · Tier ${m.tier}`,
              imagePath: m.imagePath,
              href: `/modules/${m.category}/${m.slug}`,
            }
          : null
      )}
      sections={[
        { title: "Basic & Characteristics", rows: [...infoRows, ...shopRows] },
        { title: "Vital & Weapon Statistics", rows: [...damageRows, ...weaponRows] },
      ]}
      onRemove={onRemove}
      onAddSlot={onAddSlot}
    />
  );
}

function AircraftCompareTable({
  columns,
  upgraded,
  onRemove,
  onAddSlot,
}: {
  columns: Extract<CompareResult, { kind: "aircraft" }>["columns"];
  upgraded: boolean;
  onRemove: (slug: string) => void;
  onAddSlot: () => void;
}) {
  const padded = padThree(columns);

  const infoRows: CompareRow[] = [
    buildTextRow("Category", padded.map((a) => (a ? getSlotCategoryLabel(a.category) : null))),
    buildTextRow("Rarity", padded.map((a) => a?.rarity)),
    buildTextRow("Tier", padded.map((a) => a?.tier)),
    buildTextRow("Country", padded.map((a) => a?.country)),
    buildTextRow("Date", padded.map((a) => a?.characteristics?.Date)),
    buildTextRow("How to obtain", padded.map((a) => a?.howToObtain)),
  ];

  const shopKeys = Array.from(new Set(columns.flatMap((a) => Object.keys(a.shop || {}))));
  const shopRows = shopKeys.map((k) =>
    buildTextRow(k, padded.map((a) => a?.shop?.[k]))
  );

  const flightRows: CompareRow[] = [
    buildStatRow("Health", padded.map((a) => a?.stats.health), upgraded, 0),
    buildStatRow("Minimum speed", padded.map((a) => a?.stats.speedMin), upgraded, 2),
    buildStatRow("Maximum speed", padded.map((a) => a?.stats.speedMax), upgraded, 2),
    buildStatRow("Afterburner speed", padded.map((a) => a?.stats.speedAfterburner), upgraded, 2),
    buildStatRow("Maneuvering ability", padded.map((a) => a?.stats.maneuveringAbility), upgraded, 1),
    buildStatRow("Squadron size", padded.map((a) => a?.stats.squadronSize), upgraded, 0),
    buildStatRow("Aviation reserve", padded.map((a) => a?.stats.aviationReserve), upgraded, 0),
    buildStatRow("Cooldown", padded.map((a) => a?.stats.cooldown), upgraded, 0, true),
  ];

  const visibilityRows: CompareRow[] = [
    buildStatRow("View Range", padded.map((a) => a?.stats.viewRange), upgraded, 2),
    buildStatRow("Aerial Visibility", padded.map((a) => a?.stats.aerialVisibility), upgraded, 2, true),
    buildStatRow("Surface Visibility", padded.map((a) => a?.stats.surfaceVisibility), upgraded, 2, true),
    buildStatRow("Underwater Visibility", padded.map((a) => a?.stats.underwaterVisibility), upgraded, 2, true),
    buildTextRow(
      "Stealth",
      padded.map((a) => (a ? (a.stats.hasStealth?.base ? "Yes" : "No") : null))
    ),
  ];

  const damageRows: CompareRow[] = [
    {
      label: "Maximum potential DPM",
      values: padded.map((a) => (a ? (upgraded ? a.dpmMax : a.dpmBase) : null)),
      displays: padded.map((a) => (a ? formatStatNumber(upgraded ? a.dpmMax : a.dpmBase) : "–")),
    },
    {
      label: "DPM vs surface targets",
      values: padded.map((a) => (a ? (upgraded ? a.dpmSurfaceMax : a.dpmSurfaceBase) : null)),
      displays: padded.map((a) =>
        a ? formatStatNumber(upgraded ? a.dpmSurfaceMax : a.dpmSurfaceBase) : "–"
      ),
    },
    {
      label: "DPM vs air targets",
      values: padded.map((a) => (a ? (upgraded ? a.dpmAirMax : a.dpmAirBase) : null)),
      displays: padded.map((a) =>
        a ? formatStatNumber(upgraded ? a.dpmAirMax : a.dpmAirBase) : "–"
      ),
    },
    {
      label: "DPM vs underwater targets",
      values: padded.map((a) =>
        a ? (upgraded ? a.dpmUnderwaterMax : a.dpmUnderwaterBase) : null
      ),
      displays: padded.map((a) =>
        a ? formatStatNumber(upgraded ? a.dpmUnderwaterMax : a.dpmUnderwaterBase) : "–"
      ),
    },
    {
      label: "Total burst damage",
      values: padded.map((a) => (a ? (upgraded ? a.burstMax : a.burstBase) : null)),
      displays: padded.map((a) =>
        a ? formatStatNumber(upgraded ? a.burstMax : a.burstBase) : "–"
      ),
    },
    {
      label: "Burst vs surface targets",
      values: padded.map((a) =>
        a ? (upgraded ? a.burstSurfaceMax : a.burstSurfaceBase) : null
      ),
      displays: padded.map((a) =>
        a ? formatStatNumber(upgraded ? a.burstSurfaceMax : a.burstSurfaceBase) : "–"
      ),
    },
    {
      label: "Burst vs air targets",
      values: padded.map((a) => (a ? (upgraded ? a.burstAirMax : a.burstAirBase) : null)),
      displays: padded.map((a) =>
        a ? formatStatNumber(upgraded ? a.burstAirMax : a.burstAirBase) : "–"
      ),
    },
    {
      label: "Burst vs underwater targets",
      values: padded.map((a) =>
        a ? (upgraded ? a.burstUnderwaterMax : a.burstUnderwaterBase) : null
      ),
      displays: padded.map((a) =>
        a ? formatStatNumber(upgraded ? a.burstUnderwaterMax : a.burstUnderwaterBase) : "–"
      ),
    },
  ];

  return (
    <GenericItemCompareTable
      headers={padded.map((a) =>
        a
          ? {
              slug: a.slug,
              name: a.name,
              rarity: a.rarity,
              subtitle: `${getSlotCategoryLabel(a.category)} · Tier ${a.tier}`,
              imagePath: a.imagePath,
              href: `/aircraft/${a.category}/${a.slug}`,
            }
          : null
      )}
      sections={[
        { title: "Basic & Characteristics", rows: [...infoRows, ...shopRows] },
        { title: "Flight Statistics", rows: flightRows },
        { title: "Visibility", rows: visibilityRows },
        { title: "Maximum potential DPM & Burst damage", rows: damageRows },
      ]}
      onRemove={onRemove}
      onAddSlot={onAddSlot}
    />
  );
}

function UuvCompareTable({
  columns,
  upgraded,
  onRemove,
  onAddSlot,
}: {
  columns: Extract<CompareResult, { kind: "uuv" }>["columns"];
  upgraded: boolean;
  onRemove: (slug: string) => void;
  onAddSlot: () => void;
}) {
  const padded = padThree(columns);

  const infoRows: CompareRow[] = [
    buildTextRow("Type", padded.map((u) => u?.type)),
    buildTextRow("Rarity", padded.map((u) => u?.rarity)),
    buildTextRow("Tier", padded.map((u) => u?.tier)),
    buildTextRow("Country", padded.map((u) => u?.country)),
    buildTextRow("Date", padded.map((u) => u?.characteristics?.Date)),
    buildTextRow("How to obtain", padded.map((u) => u?.howToObtain)),
  ];

  const shopKeys = Array.from(new Set(columns.flatMap((u) => Object.keys(u.shop || {}))));
  const shopRows = shopKeys.map((k) =>
    buildTextRow(k, padded.map((u) => u?.shop?.[k]))
  );

  const hullRows: CompareRow[] = [
    buildStatRow("Health", padded.map((u) => u?.stats.health), upgraded, 0),
    buildStatRow("Speed", padded.map((u) => u?.stats.speed), upgraded, 2),
    buildStatRow("Maneuvering ability", padded.map((u) => u?.stats.maneuveringAbility), upgraded, 2),
    buildStatRow("Oxygen capacity", padded.map((u) => u?.stats.oxygenCapacity), upgraded, 0),
    buildStatRow("Resource points", padded.map((u) => u?.stats.carrierDeckResources), upgraded, 0),
    buildTextRow(
      "Stealth",
      padded.map((u) => (u ? (u.stats.hasStealth?.base ? "Yes" : "No") : null))
    ),
  ];

  const damageRows: CompareRow[] = [
    {
      label: "Maximum potential DPM",
      values: padded.map((u) => (u ? (upgraded ? u.dpmMax : u.dpmBase) : null)),
      displays: padded.map((u) => (u ? formatStatNumber(upgraded ? u.dpmMax : u.dpmBase) : "–")),
    },
    {
      label: "DPM vs surface targets",
      values: padded.map((u) => (u ? (upgraded ? u.dpmSurfaceMax : u.dpmSurfaceBase) : null)),
      displays: padded.map((u) =>
        u ? formatStatNumber(upgraded ? u.dpmSurfaceMax : u.dpmSurfaceBase) : "–"
      ),
    },
    {
      label: "DPM vs air targets",
      values: padded.map((u) => (u ? (upgraded ? u.dpmAirMax : u.dpmAirBase) : null)),
      displays: padded.map((u) =>
        u ? formatStatNumber(upgraded ? u.dpmAirMax : u.dpmAirBase) : "–"
      ),
    },
    {
      label: "DPM vs underwater targets",
      values: padded.map((u) =>
        u ? (upgraded ? u.dpmUnderwaterMax : u.dpmUnderwaterBase) : null
      ),
      displays: padded.map((u) =>
        u ? formatStatNumber(upgraded ? u.dpmUnderwaterMax : u.dpmUnderwaterBase) : "–"
      ),
    },
    {
      label: "Burst damage",
      values: padded.map((u) => (u ? (upgraded ? u.burstMax : u.burstBase) : null)),
      displays: padded.map((u) =>
        u ? formatStatNumber(upgraded ? u.burstMax : u.burstBase) : "–"
      ),
    },
    {
      label: "Burst vs surface targets",
      values: padded.map((u) =>
        u ? (upgraded ? u.burstSurfaceMax : u.burstSurfaceBase) : null
      ),
      displays: padded.map((u) =>
        u ? formatStatNumber(upgraded ? u.burstSurfaceMax : u.burstSurfaceBase) : "–"
      ),
    },
    {
      label: "Burst vs air targets",
      values: padded.map((u) => (u ? (upgraded ? u.burstAirMax : u.burstAirBase) : null)),
      displays: padded.map((u) =>
        u ? formatStatNumber(upgraded ? u.burstAirMax : u.burstAirBase) : "–"
      ),
    },
    {
      label: "Burst vs underwater targets",
      values: padded.map((u) =>
        u ? (upgraded ? u.burstUnderwaterMax : u.burstUnderwaterBase) : null
      ),
      displays: padded.map((u) =>
        u ? formatStatNumber(upgraded ? u.burstUnderwaterMax : u.burstUnderwaterBase) : "–"
      ),
    },
  ];

  const consumableDefs: Array<[string, string]> = [
    ["Damage Control", "consumableDamageControl"],
    ["Countermeasures", "consumableCountermeasures"],
    ["Ammunition Reserve", "consumableAmmoReserve"],
    ["Smoke", "consumableSmoke"],
    ["Torpedo Countermeasures", "consumableTorpedoCountermeasures"],
  ];
  const consumableRows = consumableDefs
    .filter(([, key]) => columns.some((u) => u.stats[key]))
    .map(([label, key]) =>
      buildStatRow(label, padded.map((u) => u?.stats[key]), false, 0)
    );

  return (
    <GenericItemCompareTable
      headers={padded.map((u) =>
        u
          ? {
              slug: u.slug,
              name: u.name,
              rarity: u.rarity,
              subtitle: `${u.type} · Tier ${u.tier}`,
              imagePath: u.imagePath,
              href: `/uuvs/${u.slug}`,
            }
          : null
      )}
      sections={[
        { title: "Basic & Characteristics", rows: [...infoRows, ...shopRows] },
        { title: "Hull Statistics", rows: hullRows },
        { title: "DPM & Burst Damage", rows: damageRows },
        { title: "Consumables", rows: consumableRows },
      ]}
      onRemove={onRemove}
      onAddSlot={onAddSlot}
    />
  );
}

function GenericItemCompareTable({
  headers,
  sections,
  onRemove,
  onAddSlot,
}: {
  headers: Array<{
    slug: string;
    name: string;
    rarity: string;
    subtitle: string;
    imagePath: string;
    href: string;
  } | null>;
  sections: Array<{ title: string; rows: CompareRow[] }>;
  onRemove: (slug: string) => void;
  onAddSlot: () => void;
}) {
  return (
    <div className="overflow-x-auto rounded border border-naval-border bg-naval-surface">
      <table className="w-full min-w-[780px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-naval-border bg-naval-inset/40 align-top">
            <th className="w-56 p-4 text-left text-xs font-semibold text-zinc-400">
              Unit / Metrik
            </th>
            {headers.map((h, idx) => {
              if (!h) {
                return <EmptySlotHeader key={`empty-${idx}`} onAdd={onAddSlot} />;
              }
              const rarityColor = getRarityColor(h.rarity);
              return (
                <th key={h.slug} className="min-w-[200px] p-4 text-left font-normal">
                  <div className="space-y-2.5">
                    <div className="relative aspect-[16/9] overflow-hidden rounded border border-naval-border bg-naval-inset">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute left-0 top-0 z-10 h-0 w-0 border-r-[22px] border-t-[22px] border-r-transparent"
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
        <CompareRowsBody sections={sections} />
      </table>
    </div>
  );
}
