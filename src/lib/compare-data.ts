import type { DatabaseSync } from "node:sqlite";
import { getDefaultSqlite } from "@/db";
import { ensureSeeded } from "@/db/seed";
import {
  getAircraftDetailBySlug,
  getModuleDetailBySlug,
  getShipDetailBySlug,
  getUuvDetailBySlug,
  type AircraftDetailRecord,
  type ModuleDetailRecord,
  type ShipRecord,
  type UuvDetailRecord,
} from "./catalog-queries";
import {
  calculateShipCombatStats,
  type ResolvedSlot,
  type ShipCombatStats,
} from "./combat-stats";
import { parsePresetCompareSlug } from "./customization";
import { getPresetById } from "./presets";
import type { CompareKind } from "./compare-tray";

export interface CompareShipColumn {
  id: string;
  isPreset: boolean;
  presetId?: number;
  presetName?: string;
  presetNote?: string;
  href: string;
  ship: ShipRecord;
  slots: ResolvedSlot[];
  combatStats: ShipCombatStats;
}

export type CompareResult =
  | { kind: "ship"; columns: CompareShipColumn[] }
  | { kind: "module"; columns: ModuleDetailRecord[] }
  | { kind: "aircraft"; columns: AircraftDetailRecord[] }
  | { kind: "uuv"; columns: UuvDetailRecord[] };

function dedupeSlugs(slugs: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of slugs) {
    const s = raw.trim();
    if (!s || seen.has(s)) continue;
    seen.add(s);
    out.push(s);
    if (out.length >= 3) break;
  }
  return out;
}

export function resolveCompareItems(
  kind: CompareKind,
  rawSlugs: string[],
  client: DatabaseSync = getDefaultSqlite()
): CompareResult {
  ensureSeeded(client);
  const slugs = dedupeSlugs(rawSlugs);

  if (kind === "ship") {
    const columns: CompareShipColumn[] = [];
    for (const slug of slugs) {
      const presetId = parsePresetCompareSlug(slug);
      if (presetId !== null) {
        const presetDetail = getPresetById(presetId, client);
        if (presetDetail) {
          columns.push({
            id: `preset:${presetDetail.preset.id}`,
            isPreset: true,
            presetId: presetDetail.preset.id,
            presetName: presetDetail.preset.name,
            presetNote: presetDetail.preset.note,
            href: `/presets/${presetDetail.preset.id}`,
            ship: presetDetail.ship,
            slots: presetDetail.slots,
            combatStats: presetDetail.combatStats,
          });
        }
        continue;
      }

      const detail = getShipDetailBySlug(slug, client);
      if (detail) {
        columns.push({
          id: detail.ship.slug,
          isPreset: false,
          href: `/ships/${detail.ship.slug}`,
          ship: detail.ship,
          slots: detail.slots,
          combatStats: calculateShipCombatStats(detail.slots),
        });
      }
    }
    return { kind: "ship", columns };
  }

  if (kind === "module") {
    const findCategoryStmt = client.prepare(
      `SELECT category FROM modules WHERE slug = ?`
    );
    const columns: ModuleDetailRecord[] = [];
    for (const slug of slugs) {
      const row = findCategoryStmt.get(slug) as { category: string } | undefined;
      if (!row) continue;
      const mod = getModuleDetailBySlug(row.category, slug, client);
      if (mod) columns.push(mod);
    }
    return { kind: "module", columns };
  }

  if (kind === "aircraft") {
    const findCategoryStmt = client.prepare(
      `SELECT category FROM aircraft WHERE slug = ?`
    );
    const columns: AircraftDetailRecord[] = [];
    for (const slug of slugs) {
      const row = findCategoryStmt.get(slug) as { category: string } | undefined;
      if (!row) continue;
      const air = getAircraftDetailBySlug(row.category, slug, client);
      if (air) columns.push(air);
    }
    return { kind: "aircraft", columns };
  }

  const columns: UuvDetailRecord[] = [];
  for (const slug of slugs) {
    const uuv = getUuvDetailBySlug(slug, client);
    if (uuv) columns.push(uuv);
  }
  return { kind: "uuv", columns };
}
