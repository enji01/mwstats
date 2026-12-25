import type { DatabaseSync } from "node:sqlite";
import { getDefaultSqlite } from "@/db";
import { ensureSeeded } from "@/db/seed";
import {
  NAV_MODULE_CATEGORIES,
  NAV_AIRCRAFT_CATEGORIES,
  getRarityColor,
} from "./nav-config";
import { calculateShipCombatStats, type ResolvedSlot, type ShipCombatStats, type SlotItemKind } from "./combat-stats";
import {
  applyCandidateOverridesToSlots,
  decodeSlotOverrides,
  validateSlotOverrides,
  type SlotCandidateItem,
} from "./customization";

export { NAV_MODULE_CATEGORIES, NAV_AIRCRAFT_CATEGORIES, getRarityColor };

export interface StatValuePair {
  base?: number | string | null;
  max?: number | string | null;
  unit?: string | null;
}

export interface ShipRecord {
  id: number;
  slug: string;
  name: string;
  description: string;
  type: string;
  rarity: string;
  tier: string;
  country: string;
  bonus: string;
  howToObtain: string;
  imagePath: string;
  characteristics: Record<string, string>;
  shop: Record<string, string>;
  stats: Record<string, StatValuePair>;
}

export interface ShipDetailData {
  ship: ShipRecord;
  slots: ResolvedSlot[];
}

export interface ShipSummary {
  id: number;
  slug: string;
  name: string;
  type: string;
  rarity: string;
  tier: string;
  country: string;
  howToObtain: string;
  imagePath: string;
}

export function listShips(client: DatabaseSync = getDefaultSqlite()): ShipSummary[] {
  ensureSeeded(client);
  const rows = client
    .prepare(
      `SELECT id, slug, name, type, rarity, tier, country, how_to_obtain, image_path
       FROM ships
       ORDER BY release_order ASC, name ASC`
    )
    .all() as Array<{
    id: number;
    slug: string;
    name: string;
    type: string;
    rarity: string;
    tier: string;
    country: string;
    how_to_obtain: string;
    image_path: string;
  }>;

  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    type: r.type,
    rarity: r.rarity,
    tier: r.tier,
    country: r.country,
    howToObtain: r.how_to_obtain,
    imagePath: r.image_path,
  }));
}

export function resolveSlotItems(
  slotRows: Array<{
    id: number;
    slot_order: number;
    slot_category: string;
    item_kind: string;
    count: number;
    locked: number;
    default_item_slug: string;
    default_item_name: string;
    default_item_rarity: string;
  }>,
  overrides: Map<number, { itemSlug: string; itemKind: SlotItemKind }> = new Map(),
  client: DatabaseSync = getDefaultSqlite()
): ResolvedSlot[] {
  const selectModule = client.prepare(
    `SELECT slug, name, category, rarity, image_path, dpm_base, dpm_max, burst_base, burst_max,
            can_target_surface, can_target_air, can_target_underwater
     FROM modules WHERE slug = ?`
  );
  const selectAircraft = client.prepare(
    `SELECT slug, name, category, rarity, image_path,
            dpm_base, dpm_max, dpm_surface_base, dpm_surface_max, dpm_air_base, dpm_air_max,
            dpm_underwater_base, dpm_underwater_max,
            burst_base, burst_max, burst_surface_base, burst_surface_max,
            burst_air_base, burst_air_max, burst_underwater_base, burst_underwater_max
     FROM aircraft WHERE slug = ?`
  );
  const selectUuv = client.prepare(
    `SELECT slug, name, rarity, image_path,
            dpm_base, dpm_max, dpm_surface_base, dpm_surface_max, dpm_air_base, dpm_air_max,
            dpm_underwater_base, dpm_underwater_max,
            burst_base, burst_max, burst_surface_base, burst_surface_max,
            burst_air_base, burst_air_max, burst_underwater_base, burst_underwater_max
     FROM uuvs WHERE slug = ?`
  );

  return slotRows.map((row) => {
    const locked = row.locked === 1;
    const override = !locked ? overrides.get(row.id) : undefined;
    const itemSlug = override?.itemSlug ?? row.default_item_slug;
    const itemKind = (override?.itemKind ?? row.item_kind) as SlotItemKind;

    if (itemKind === "module") {
      const m = selectModule.get(itemSlug) as
        | {
            slug: string;
            name: string;
            category: string;
            rarity: string;
            image_path: string;
            dpm_base: number;
            dpm_max: number;
            burst_base: number;
            burst_max: number;
            can_target_surface: number;
            can_target_air: number;
            can_target_underwater: number;
          }
        | undefined;
      if (m) {
        return {
          id: row.id,
          slotOrder: row.slot_order,
          slotCategory: row.slot_category,
          itemKind: "module",
          count: row.count,
          locked,
          itemSlug: m.slug,
          itemName: m.name,
          itemRarity: m.rarity,
          imagePath: m.image_path,
          dpmBase: m.dpm_base,
          dpmMax: m.dpm_max,
          burstBase: m.burst_base,
          burstMax: m.burst_max,
          canTargetSurface: m.can_target_surface === 1,
          canTargetAir: m.can_target_air === 1,
          canTargetUnderwater: m.can_target_underwater === 1,
        };
      }
    }

    if (itemKind === "aircraft") {
      const a = selectAircraft.get(itemSlug) as
        | {
            slug: string;
            name: string;
            category: string;
            rarity: string;
            image_path: string;
            dpm_base: number;
            dpm_max: number;
            dpm_surface_base: number;
            dpm_surface_max: number;
            dpm_air_base: number;
            dpm_air_max: number;
            dpm_underwater_base: number;
            dpm_underwater_max: number;
            burst_base: number;
            burst_max: number;
            burst_surface_base: number;
            burst_surface_max: number;
            burst_air_base: number;
            burst_air_max: number;
            burst_underwater_base: number;
            burst_underwater_max: number;
          }
        | undefined;
      if (a) {
        return {
          id: row.id,
          slotOrder: row.slot_order,
          slotCategory: row.slot_category,
          itemKind: "aircraft",
          count: row.count,
          locked,
          itemSlug: a.slug,
          itemName: a.name,
          itemRarity: a.rarity,
          imagePath: a.image_path,
          dpmBase: a.dpm_base,
          dpmMax: a.dpm_max,
          burstBase: a.burst_base,
          burstMax: a.burst_max,
          canTargetSurface: a.dpm_surface_base > 0 || a.burst_surface_base > 0,
          canTargetAir: a.dpm_air_base > 0 || a.burst_air_base > 0,
          canTargetUnderwater: a.dpm_underwater_base > 0 || a.burst_underwater_base > 0,
          dpmSurfaceBase: a.dpm_surface_base,
          dpmSurfaceMax: a.dpm_surface_max,
          dpmAirBase: a.dpm_air_base,
          dpmAirMax: a.dpm_air_max,
          dpmUnderwaterBase: a.dpm_underwater_base,
          dpmUnderwaterMax: a.dpm_underwater_max,
          burstSurfaceBase: a.burst_surface_base,
          burstSurfaceMax: a.burst_surface_max,
          burstAirBase: a.burst_air_base,
          burstAirMax: a.burst_air_max,
          burstUnderwaterBase: a.burst_underwater_base,
          burstUnderwaterMax: a.burst_underwater_max,
        };
      }
    }

    if (itemKind === "uuv") {
      const u = selectUuv.get(itemSlug) as
        | {
            slug: string;
            name: string;
            rarity: string;
            image_path: string;
            dpm_base: number;
            dpm_max: number;
            dpm_surface_base: number;
            dpm_surface_max: number;
            dpm_air_base: number;
            dpm_air_max: number;
            dpm_underwater_base: number;
            dpm_underwater_max: number;
            burst_base: number;
            burst_max: number;
            burst_surface_base: number;
            burst_surface_max: number;
            burst_air_base: number;
            burst_air_max: number;
            burst_underwater_base: number;
            burst_underwater_max: number;
          }
        | undefined;
      if (u) {
        return {
          id: row.id,
          slotOrder: row.slot_order,
          slotCategory: row.slot_category,
          itemKind: "uuv",
          count: row.count,
          locked,
          itemSlug: u.slug,
          itemName: u.name,
          itemRarity: u.rarity,
          imagePath: u.image_path,
          dpmBase: u.dpm_base,
          dpmMax: u.dpm_max,
          burstBase: u.burst_base,
          burstMax: u.burst_max,
          canTargetSurface: u.dpm_surface_base > 0 || u.burst_surface_base > 0,
          canTargetAir: u.dpm_air_base > 0 || u.burst_air_base > 0,
          canTargetUnderwater: u.dpm_underwater_base > 0 || u.burst_underwater_base > 0,
          dpmSurfaceBase: u.dpm_surface_base,
          dpmSurfaceMax: u.dpm_surface_max,
          dpmAirBase: u.dpm_air_base,
          dpmAirMax: u.dpm_air_max,
          dpmUnderwaterBase: u.dpm_underwater_base,
          dpmUnderwaterMax: u.dpm_underwater_max,
          burstSurfaceBase: u.burst_surface_base,
          burstSurfaceMax: u.burst_surface_max,
          burstAirBase: u.burst_air_base,
          burstAirMax: u.burst_air_max,
          burstUnderwaterBase: u.burst_underwater_base,
          burstUnderwaterMax: u.burst_underwater_max,
        };
      }
    }

    return {
      id: row.id,
      slotOrder: row.slot_order,
      slotCategory: row.slot_category,
      itemKind,
      count: row.count,
      locked,
      itemSlug,
      itemName: row.default_item_name,
      itemRarity: row.default_item_rarity,
      imagePath: `/assets/${itemKind === "uuv" ? "uuvs" : itemKind === "aircraft" ? "aircraft" : "modules"}/${itemSlug}.png`,
      dpmBase: 0,
      dpmMax: 0,
      burstBase: 0,
      burstMax: 0,
      canTargetSurface: false,
      canTargetAir: false,
      canTargetUnderwater: false,
    };
  });
}

export function getShipDetailBySlug(
  slug: string,
  client: DatabaseSync = getDefaultSqlite()
): ShipDetailData | null {
  ensureSeeded(client);
  const shipRow = client
    .prepare(
      `SELECT id, slug, name, description, type, rarity, tier, country, bonus, how_to_obtain,
              image_path, characteristics_json, shop_json, stats_json
       FROM ships WHERE slug = ?`
    )
    .get(slug) as
    | {
        id: number;
        slug: string;
        name: string;
        description: string;
        type: string;
        rarity: string;
        tier: string;
        country: string;
        bonus: string;
        how_to_obtain: string;
        image_path: string;
        characteristics_json: string;
        shop_json: string;
        stats_json: string;
      }
    | undefined;

  if (!shipRow) return null;

  const slotRows = client
    .prepare(
      `SELECT id, slot_order, slot_category, item_kind, count, locked,
              default_item_slug, default_item_name, default_item_rarity
       FROM ship_slots
       WHERE ship_id = ?
       ORDER BY slot_order ASC`
    )
    .all(shipRow.id) as Array<{
    id: number;
    slot_order: number;
    slot_category: string;
    item_kind: string;
    count: number;
    locked: number;
    default_item_slug: string;
    default_item_name: string;
    default_item_rarity: string;
  }>;

  const slots = resolveSlotItems(slotRows, new Map(), client);

  return {
    ship: {
      id: shipRow.id,
      slug: shipRow.slug,
      name: shipRow.name,
      description: shipRow.description,
      type: shipRow.type,
      rarity: shipRow.rarity,
      tier: shipRow.tier,
      country: shipRow.country,
      bonus: shipRow.bonus,
      howToObtain: shipRow.how_to_obtain,
      imagePath: shipRow.image_path,
      characteristics: JSON.parse(shipRow.characteristics_json),
      shop: JSON.parse(shipRow.shop_json),
      stats: JSON.parse(shipRow.stats_json),
    },
    slots,
  };
}

export interface ModuleSummary {
  id: number;
  slug: string;
  name: string;
  category: string;
  subcategory: string;
  rarity: string;
  tier: string;
  country: string;
  target: string;
  howToObtain: string;
  imagePath: string;
  dpmBase: number;
  dpmMax: number;
  burstBase: number;
  burstMax: number;
}

export interface ModuleDetailRecord extends ModuleSummary {
  description: string;
  controlType: string;
  canTargetSurface: boolean;
  canTargetAir: boolean;
  canTargetUnderwater: boolean;
  underwaterLaunch: string;
  characteristics: Record<string, string>;
  shop: Record<string, string>;
  weapons: Array<Record<string, StatValuePair>>;
}

export interface AircraftSummary {
  id: number;
  slug: string;
  name: string;
  category: string;
  rarity: string;
  tier: string;
  country: string;
  howToObtain: string;
  imagePath: string;
  dpmBase: number;
  dpmMax: number;
  burstBase: number;
  burstMax: number;
}

export interface AircraftDetailRecord extends AircraftSummary {
  description: string;
  dpmSurfaceBase: number;
  dpmSurfaceMax: number;
  dpmAirBase: number;
  dpmAirMax: number;
  dpmUnderwaterBase: number;
  dpmUnderwaterMax: number;
  burstSurfaceBase: number;
  burstSurfaceMax: number;
  burstAirBase: number;
  burstAirMax: number;
  burstUnderwaterBase: number;
  burstUnderwaterMax: number;
  characteristics: Record<string, string>;
  shop: Record<string, string>;
  stats: Record<string, StatValuePair>;
}

export interface UuvSummary {
  id: number;
  slug: string;
  name: string;
  type: string;
  rarity: string;
  tier: string;
  country: string;
  howToObtain: string;
  imagePath: string;
  dpmBase: number;
  dpmMax: number;
  burstBase: number;
  burstMax: number;
}

export interface UuvDetailRecord extends UuvSummary {
  description: string;
  dpmSurfaceBase: number;
  dpmSurfaceMax: number;
  dpmAirBase: number;
  dpmAirMax: number;
  dpmUnderwaterBase: number;
  dpmUnderwaterMax: number;
  burstSurfaceBase: number;
  burstSurfaceMax: number;
  burstAirBase: number;
  burstAirMax: number;
  burstUnderwaterBase: number;
  burstUnderwaterMax: number;
  characteristics: Record<string, string>;
  shop: Record<string, string>;
  stats: Record<string, StatValuePair>;
  slots: Array<{
    slotOrder: number;
    slotCategory: string;
    itemKind: string;
    count: number;
    locked: boolean;
    defaultItemSlug: string;
    defaultItemName: string;
    defaultItemRarity: string;
  }>;
}

const ORDER_CLAUSE = `
  ORDER BY release_order ASC, name ASC
`;

export function listModulesByCategory(
  category: string,
  client: DatabaseSync = getDefaultSqlite()
): ModuleSummary[] {
  ensureSeeded(client);
  const rows = client
    .prepare(
      `SELECT id, slug, name, category, subcategory, rarity, tier, country, target, how_to_obtain,
              image_path, dpm_base, dpm_max, burst_base, burst_max
       FROM modules
       WHERE category = ?
       ${ORDER_CLAUSE}`
    )
    .all(category) as Array<{
    id: number;
    slug: string;
    name: string;
    category: string;
    subcategory: string;
    rarity: string;
    tier: string;
    country: string;
    target: string;
    how_to_obtain: string;
    image_path: string;
    dpm_base: number;
    dpm_max: number;
    burst_base: number;
    burst_max: number;
  }>;

  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    category: r.category,
    subcategory: r.subcategory,
    rarity: r.rarity,
    tier: r.tier,
    country: r.country,
    target: r.target,
    howToObtain: r.how_to_obtain,
    imagePath: r.image_path,
    dpmBase: r.dpm_base,
    dpmMax: r.dpm_max,
    burstBase: r.burst_base,
    burstMax: r.burst_max,
  }));
}

export function getModuleDetailBySlug(
  category: string,
  slug: string,
  client: DatabaseSync = getDefaultSqlite()
): ModuleDetailRecord | null {
  ensureSeeded(client);
  const r = client
    .prepare(
      `SELECT id, slug, name, description, category, subcategory, rarity, tier, country, control_type, target,
              can_target_surface, can_target_air, can_target_underwater, underwater_launch,
              how_to_obtain, image_path, dpm_base, dpm_max, burst_base, burst_max,
              characteristics_json, shop_json, stats_json
       FROM modules WHERE category = ? AND slug = ?`
    )
    .get(category, slug) as
    | {
        id: number;
        slug: string;
        name: string;
        description: string;
        category: string;
        subcategory: string;
        rarity: string;
        tier: string;
        country: string;
        control_type: string;
        target: string;
        can_target_surface: number;
        can_target_air: number;
        can_target_underwater: number;
        underwater_launch: string;
        how_to_obtain: string;
        image_path: string;
        dpm_base: number;
        dpm_max: number;
        burst_base: number;
        burst_max: number;
        characteristics_json: string;
        shop_json: string;
        stats_json: string;
      }
    | undefined;

  if (!r) return null;
  const parsedStats = JSON.parse(r.stats_json) as {
    weapons?: Array<Record<string, StatValuePair>>;
  };

  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    description: r.description ?? "",
    category: r.category,
    subcategory: r.subcategory,
    rarity: r.rarity,
    tier: r.tier,
    country: r.country,
    controlType: r.control_type,
    target: r.target,
    canTargetSurface: r.can_target_surface === 1,
    canTargetAir: r.can_target_air === 1,
    canTargetUnderwater: r.can_target_underwater === 1,
    underwaterLaunch: r.underwater_launch,
    howToObtain: r.how_to_obtain,
    imagePath: r.image_path,
    dpmBase: r.dpm_base,
    dpmMax: r.dpm_max,
    burstBase: r.burst_base,
    burstMax: r.burst_max,
    characteristics: JSON.parse(r.characteristics_json),
    shop: JSON.parse(r.shop_json),
    weapons: parsedStats.weapons ?? [],
  };
}

export function listAircraftByCategory(
  category: string,
  client: DatabaseSync = getDefaultSqlite()
): AircraftSummary[] {
  ensureSeeded(client);
  const rows = client
    .prepare(
      `SELECT id, slug, name, category, rarity, tier, country, how_to_obtain,
              image_path, dpm_base, dpm_max, burst_base, burst_max
       FROM aircraft
       WHERE category = ?
       ${ORDER_CLAUSE}`
    )
    .all(category) as Array<{
    id: number;
    slug: string;
    name: string;
    category: string;
    rarity: string;
    tier: string;
    country: string;
    how_to_obtain: string;
    image_path: string;
    dpm_base: number;
    dpm_max: number;
    burst_base: number;
    burst_max: number;
  }>;

  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    category: r.category,
    rarity: r.rarity,
    tier: r.tier,
    country: r.country,
    howToObtain: r.how_to_obtain,
    imagePath: r.image_path,
    dpmBase: r.dpm_base,
    dpmMax: r.dpm_max,
    burstBase: r.burst_base,
    burstMax: r.burst_max,
  }));
}

export function getAircraftDetailBySlug(
  category: string,
  slug: string,
  client: DatabaseSync = getDefaultSqlite()
): AircraftDetailRecord | null {
  ensureSeeded(client);
  const r = client
    .prepare(
      `SELECT id, slug, name, description, category, rarity, tier, country, how_to_obtain, image_path,
              dpm_base, dpm_max, dpm_surface_base, dpm_surface_max, dpm_air_base, dpm_air_max,
              dpm_underwater_base, dpm_underwater_max,
              burst_base, burst_max, burst_surface_base, burst_surface_max,
              burst_air_base, burst_air_max, burst_underwater_base, burst_underwater_max,
              characteristics_json, shop_json, stats_json
       FROM aircraft WHERE category = ? AND slug = ?`
    )
    .get(category, slug) as
    | {
        id: number;
        slug: string;
        name: string;
        description: string;
        category: string;
        rarity: string;
        tier: string;
        country: string;
        how_to_obtain: string;
        image_path: string;
        dpm_base: number;
        dpm_max: number;
        dpm_surface_base: number;
        dpm_surface_max: number;
        dpm_air_base: number;
        dpm_air_max: number;
        dpm_underwater_base: number;
        dpm_underwater_max: number;
        burst_base: number;
        burst_max: number;
        burst_surface_base: number;
        burst_surface_max: number;
        burst_air_base: number;
        burst_air_max: number;
        burst_underwater_base: number;
        burst_underwater_max: number;
        characteristics_json: string;
        shop_json: string;
        stats_json: string;
      }
    | undefined;

  if (!r) return null;
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    description: r.description ?? "",
    category: r.category,
    rarity: r.rarity,
    tier: r.tier,
    country: r.country,
    howToObtain: r.how_to_obtain,
    imagePath: r.image_path,
    dpmBase: r.dpm_base,
    dpmMax: r.dpm_max,
    dpmSurfaceBase: r.dpm_surface_base,
    dpmSurfaceMax: r.dpm_surface_max,
    dpmAirBase: r.dpm_air_base,
    dpmAirMax: r.dpm_air_max,
    dpmUnderwaterBase: r.dpm_underwater_base,
    dpmUnderwaterMax: r.dpm_underwater_max,
    burstBase: r.burst_base,
    burstMax: r.burst_max,
    burstSurfaceBase: r.burst_surface_base,
    burstSurfaceMax: r.burst_surface_max,
    burstAirBase: r.burst_air_base,
    burstAirMax: r.burst_air_max,
    burstUnderwaterBase: r.burst_underwater_base,
    burstUnderwaterMax: r.burst_underwater_max,
    characteristics: JSON.parse(r.characteristics_json),
    shop: JSON.parse(r.shop_json),
    stats: JSON.parse(r.stats_json),
  };
}

export function listUuvs(client: DatabaseSync = getDefaultSqlite()): UuvSummary[] {
  ensureSeeded(client);
  const rows = client
    .prepare(
      `SELECT id, slug, name, type, rarity, tier, country, how_to_obtain,
              image_path, dpm_base, dpm_max, burst_base, burst_max
       FROM uuvs
       WHERE is_locked_only = 0
       ${ORDER_CLAUSE}`
    )
    .all() as Array<{
    id: number;
    slug: string;
    name: string;
    type: string;
    rarity: string;
    tier: string;
    country: string;
    how_to_obtain: string;
    image_path: string;
    dpm_base: number;
    dpm_max: number;
    burst_base: number;
    burst_max: number;
  }>;

  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    type: r.type,
    rarity: r.rarity,
    tier: r.tier,
    country: r.country,
    howToObtain: r.how_to_obtain,
    imagePath: r.image_path,
    dpmBase: r.dpm_base,
    dpmMax: r.dpm_max,
    burstBase: r.burst_base,
    burstMax: r.burst_max,
  }));
}

export function getUuvDetailBySlug(
  slug: string,
  client: DatabaseSync = getDefaultSqlite()
): UuvDetailRecord | null {
  ensureSeeded(client);
  const r = client
    .prepare(
      `SELECT id, slug, name, description, type, rarity, tier, country, how_to_obtain, image_path,
              dpm_base, dpm_max, dpm_surface_base, dpm_surface_max, dpm_air_base, dpm_air_max,
              dpm_underwater_base, dpm_underwater_max,
              burst_base, burst_max, burst_surface_base, burst_surface_max,
              burst_air_base, burst_air_max, burst_underwater_base, burst_underwater_max,
              characteristics_json, shop_json, stats_json, slots_json
       FROM uuvs WHERE slug = ?`
    )
    .get(slug) as
    | {
        id: number;
        slug: string;
        name: string;
        description: string;
        type: string;
        rarity: string;
        tier: string;
        country: string;
        how_to_obtain: string;
        image_path: string;
        dpm_base: number;
        dpm_max: number;
        dpm_surface_base: number;
        dpm_surface_max: number;
        dpm_air_base: number;
        dpm_air_max: number;
        dpm_underwater_base: number;
        dpm_underwater_max: number;
        burst_base: number;
        burst_max: number;
        burst_surface_base: number;
        burst_surface_max: number;
        burst_air_base: number;
        burst_air_max: number;
        burst_underwater_base: number;
        burst_underwater_max: number;
        characteristics_json: string;
        shop_json: string;
        stats_json: string;
        slots_json: string;
      }
    | undefined;

  if (!r) return null;
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    description: r.description ?? "",
    type: r.type,
    rarity: r.rarity,
    tier: r.tier,
    country: r.country,
    howToObtain: r.how_to_obtain,
    imagePath: r.image_path,
    dpmBase: r.dpm_base,
    dpmMax: r.dpm_max,
    dpmSurfaceBase: r.dpm_surface_base,
    dpmSurfaceMax: r.dpm_surface_max,
    dpmAirBase: r.dpm_air_base,
    dpmAirMax: r.dpm_air_max,
    dpmUnderwaterBase: r.dpm_underwater_base,
    dpmUnderwaterMax: r.dpm_underwater_max,
    burstBase: r.burst_base,
    burstMax: r.burst_max,
    burstSurfaceBase: r.burst_surface_base,
    burstSurfaceMax: r.burst_surface_max,
    burstAirBase: r.burst_air_base,
    burstAirMax: r.burst_air_max,
    burstUnderwaterBase: r.burst_underwater_base,
    burstUnderwaterMax: r.burst_underwater_max,
    characteristics: JSON.parse(r.characteristics_json),
    shop: JSON.parse(r.shop_json),
    stats: JSON.parse(r.stats_json),
    slots: JSON.parse(r.slots_json),
  };
}

export interface GlobalSearchResults {
  query: string;
  total: number;
  ships: ShipSummary[];
  modules: ModuleSummary[];
  aircraft: AircraftSummary[];
  uuvs: UuvSummary[];
}

export function searchCatalog(
  query: string,
  client: DatabaseSync = getDefaultSqlite()
): GlobalSearchResults {
  ensureSeeded(client);
  const trimmed = query.trim();
  if (!trimmed) {
    return { query: trimmed, total: 0, ships: [], modules: [], aircraft: [], uuvs: [] };
  }

  const pattern = `%${trimmed}%`;

  const shipRows = client
    .prepare(
      `SELECT id, slug, name, type, rarity, tier, country, how_to_obtain, image_path
       FROM ships
       WHERE name LIKE ? OR type LIKE ? OR country LIKE ?
       ${ORDER_CLAUSE}
       LIMIT 48`
    )
    .all(pattern, pattern, pattern) as Array<{
    id: number;
    slug: string;
    name: string;
    type: string;
    rarity: string;
    tier: string;
    country: string;
    how_to_obtain: string;
    image_path: string;
  }>;

  const moduleRows = client
    .prepare(
      `SELECT id, slug, name, category, subcategory, rarity, tier, country, target, how_to_obtain,
              image_path, dpm_base, dpm_max, burst_base, burst_max
       FROM modules
       WHERE (name LIKE ? OR subcategory LIKE ? OR country LIKE ?) AND category != 'aircraft-weapon'
       ${ORDER_CLAUSE}
       LIMIT 48`
    )
    .all(pattern, pattern, pattern) as Array<{
    id: number;
    slug: string;
    name: string;
    category: string;
    subcategory: string;
    rarity: string;
    tier: string;
    country: string;
    target: string;
    how_to_obtain: string;
    image_path: string;
    dpm_base: number;
    dpm_max: number;
    burst_base: number;
    burst_max: number;
  }>;

  const aircraftRows = client
    .prepare(
      `SELECT id, slug, name, category, rarity, tier, country, how_to_obtain,
              image_path, dpm_base, dpm_max, burst_base, burst_max
       FROM aircraft
       WHERE name LIKE ? OR category LIKE ? OR country LIKE ?
       ${ORDER_CLAUSE}
       LIMIT 48`
    )
    .all(pattern, pattern, pattern) as Array<{
    id: number;
    slug: string;
    name: string;
    category: string;
    rarity: string;
    tier: string;
    country: string;
    how_to_obtain: string;
    image_path: string;
    dpm_base: number;
    dpm_max: number;
    burst_base: number;
    burst_max: number;
  }>;

  const uuvRows = client
    .prepare(
      `SELECT id, slug, name, type, rarity, tier, country, how_to_obtain,
              image_path, dpm_base, dpm_max, burst_base, burst_max
       FROM uuvs
       WHERE name LIKE ? OR type LIKE ? OR country LIKE ?
       ${ORDER_CLAUSE}
       LIMIT 48`
    )
    .all(pattern, pattern, pattern) as Array<{
    id: number;
    slug: string;
    name: string;
    type: string;
    rarity: string;
    tier: string;
    country: string;
    how_to_obtain: string;
    image_path: string;
    dpm_base: number;
    dpm_max: number;
    burst_base: number;
    burst_max: number;
  }>;

  const ships = shipRows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    type: r.type,
    rarity: r.rarity,
    tier: r.tier,
    country: r.country,
    howToObtain: r.how_to_obtain,
    imagePath: r.image_path,
  }));

  const modules = moduleRows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    category: r.category,
    subcategory: r.subcategory,
    rarity: r.rarity,
    tier: r.tier,
    country: r.country,
    target: r.target,
    howToObtain: r.how_to_obtain,
    imagePath: r.image_path,
    dpmBase: r.dpm_base,
    dpmMax: r.dpm_max,
    burstBase: r.burst_base,
    burstMax: r.burst_max,
  }));

  const aircraftList = aircraftRows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    category: r.category,
    rarity: r.rarity,
    tier: r.tier,
    country: r.country,
    howToObtain: r.how_to_obtain,
    imagePath: r.image_path,
    dpmBase: r.dpm_base,
    dpmMax: r.dpm_max,
    burstBase: r.burst_base,
    burstMax: r.burst_max,
  }));

  const uuvList = uuvRows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    type: r.type,
    rarity: r.rarity,
    tier: r.tier,
    country: r.country,
    howToObtain: r.how_to_obtain,
    imagePath: r.image_path,
    dpmBase: r.dpm_base,
    dpmMax: r.dpm_max,
    burstBase: r.burst_base,
    burstMax: r.burst_max,
  }));

  return {
    query: trimmed,
    total: ships.length + modules.length + aircraftList.length + uuvList.length,
    ships,
    modules,
    aircraft: aircraftList,
    uuvs: uuvList,
  };
}

export function listSlotCandidates(
  slotCategory: string,
  itemKind: SlotItemKind,
  client: DatabaseSync = getDefaultSqlite()
): SlotCandidateItem[] {
  ensureSeeded(client);

  if (itemKind === "module") {
    const rows = client
      .prepare(
        `SELECT slug, name, category, rarity, tier, target, image_path,
                dpm_base, dpm_max, burst_base, burst_max,
                can_target_surface, can_target_air, can_target_underwater
         FROM modules
         WHERE category = ? AND is_locked_only = 0
         ${ORDER_CLAUSE}`
      )
      .all(slotCategory) as Array<{
      slug: string;
      name: string;
      category: string;
      rarity: string;
      tier: string;
      target: string;
      image_path: string;
      dpm_base: number;
      dpm_max: number;
      burst_base: number;
      burst_max: number;
      can_target_surface: number;
      can_target_air: number;
      can_target_underwater: number;
    }>;

    return rows.map((r) => ({
      slug: r.slug,
      name: r.name,
      category: r.category,
      itemKind: "module",
      rarity: r.rarity,
      tier: r.tier,
      target: r.target,
      imagePath: r.image_path,
      dpmBase: r.dpm_base,
      dpmMax: r.dpm_max,
      burstBase: r.burst_base,
      burstMax: r.burst_max,
      canTargetSurface: r.can_target_surface === 1,
      canTargetAir: r.can_target_air === 1,
      canTargetUnderwater: r.can_target_underwater === 1,
    }));
  }

  if (itemKind === "aircraft") {
    const rows = client
      .prepare(
        `SELECT slug, name, category, rarity, tier, image_path,
                dpm_base, dpm_max, dpm_surface_base, dpm_surface_max, dpm_air_base, dpm_air_max,
                dpm_underwater_base, dpm_underwater_max,
                burst_base, burst_max, burst_surface_base, burst_surface_max,
                burst_air_base, burst_air_max, burst_underwater_base, burst_underwater_max
         FROM aircraft
         WHERE category = ? AND is_locked_only = 0
         ${ORDER_CLAUSE}`
      )
      .all(slotCategory) as Array<{
      slug: string;
      name: string;
      category: string;
      rarity: string;
      tier: string;
      image_path: string;
      dpm_base: number;
      dpm_max: number;
      dpm_surface_base: number;
      dpm_surface_max: number;
      dpm_air_base: number;
      dpm_air_max: number;
      dpm_underwater_base: number;
      dpm_underwater_max: number;
      burst_base: number;
      burst_max: number;
      burst_surface_base: number;
      burst_surface_max: number;
      burst_air_base: number;
      burst_air_max: number;
      burst_underwater_base: number;
      burst_underwater_max: number;
    }>;

    return rows.map((r) => ({
      slug: r.slug,
      name: r.name,
      category: r.category,
      itemKind: "aircraft",
      rarity: r.rarity,
      tier: r.tier,
      target: "",
      imagePath: r.image_path,
      dpmBase: r.dpm_base,
      dpmMax: r.dpm_max,
      burstBase: r.burst_base,
      burstMax: r.burst_max,
      canTargetSurface: r.dpm_surface_base > 0 || r.burst_surface_base > 0,
      canTargetAir: r.dpm_air_base > 0 || r.burst_air_base > 0,
      canTargetUnderwater: r.dpm_underwater_base > 0 || r.burst_underwater_base > 0,
      dpmSurfaceBase: r.dpm_surface_base,
      dpmSurfaceMax: r.dpm_surface_max,
      dpmAirBase: r.dpm_air_base,
      dpmAirMax: r.dpm_air_max,
      dpmUnderwaterBase: r.dpm_underwater_base,
      dpmUnderwaterMax: r.dpm_underwater_max,
      burstSurfaceBase: r.burst_surface_base,
      burstSurfaceMax: r.burst_surface_max,
      burstAirBase: r.burst_air_base,
      burstAirMax: r.burst_air_max,
      burstUnderwaterBase: r.burst_underwater_base,
      burstUnderwaterMax: r.burst_underwater_max,
    }));
  }

  const rows = client
    .prepare(
      `SELECT slug, name, rarity, tier, image_path,
              dpm_base, dpm_max, dpm_surface_base, dpm_surface_max, dpm_air_base, dpm_air_max,
              dpm_underwater_base, dpm_underwater_max,
              burst_base, burst_max, burst_surface_base, burst_surface_max,
              burst_air_base, burst_air_max, burst_underwater_base, burst_underwater_max
       FROM uuvs
       WHERE is_locked_only = 0
       ${ORDER_CLAUSE}`
    )
    .all() as Array<{
    slug: string;
    name: string;
    rarity: string;
    tier: string;
    image_path: string;
    dpm_base: number;
    dpm_max: number;
    dpm_surface_base: number;
    dpm_surface_max: number;
    dpm_air_base: number;
    dpm_air_max: number;
    dpm_underwater_base: number;
    dpm_underwater_max: number;
    burst_base: number;
    burst_max: number;
    burst_surface_base: number;
    burst_surface_max: number;
    burst_air_base: number;
    burst_air_max: number;
    burst_underwater_base: number;
    burst_underwater_max: number;
  }>;

  return rows.map((r) => ({
    slug: r.slug,
    name: r.name,
    category: "uuv",
    itemKind: "uuv",
    rarity: r.rarity,
    tier: r.tier,
    target: "",
    imagePath: r.image_path,
    dpmBase: r.dpm_base,
    dpmMax: r.dpm_max,
    burstBase: r.burst_base,
    burstMax: r.burst_max,
    canTargetSurface: r.dpm_surface_base > 0 || r.burst_surface_base > 0,
    canTargetAir: r.dpm_air_base > 0 || r.burst_air_base > 0,
    canTargetUnderwater: r.dpm_underwater_base > 0 || r.burst_underwater_base > 0,
    dpmSurfaceBase: r.dpm_surface_base,
    dpmSurfaceMax: r.dpm_surface_max,
    dpmAirBase: r.dpm_air_base,
    dpmAirMax: r.dpm_air_max,
    dpmUnderwaterBase: r.dpm_underwater_base,
    dpmUnderwaterMax: r.dpm_underwater_max,
    burstSurfaceBase: r.burst_surface_base,
    burstSurfaceMax: r.burst_surface_max,
    burstAirBase: r.burst_air_base,
    burstAirMax: r.burst_air_max,
    burstUnderwaterBase: r.burst_underwater_base,
    burstUnderwaterMax: r.burst_underwater_max,
  }));
}

export interface CustomShipLoadoutResult {
  ship: ShipRecord;
  defaultSlots: ResolvedSlot[];
  slots: ResolvedSlot[];
  combatStats: ShipCombatStats;
  appliedOverrides: Record<number, string>;
  validationErrors: string[];
}

export function resolveCustomShipLoadout(
  slug: string,
  rawOverrides: string | Record<number, string> | undefined | null,
  client: DatabaseSync = getDefaultSqlite()
): CustomShipLoadoutResult | null {
  const detail = getShipDetailBySlug(slug, client);
  if (!detail) return null;

  const decoded =
    typeof rawOverrides === "string" || rawOverrides == null
      ? decodeSlotOverrides(rawOverrides)
      : rawOverrides;

  if (Object.keys(decoded).length === 0) {
    return {
      ship: detail.ship,
      defaultSlots: detail.slots,
      slots: detail.slots,
      combatStats: calculateShipCombatStats(detail.slots),
      appliedOverrides: {},
      validationErrors: [],
    };
  }

  const candidateLookup = new Map<string, SlotCandidateItem>();
  const fetchedKeys = new Set<string>();
  for (const slot of detail.slots) {
    if (slot.locked) continue;
    const key = `${slot.itemKind}:${slot.slotCategory}`;
    if (fetchedKeys.has(key)) continue;
    fetchedKeys.add(key);
    for (const item of listSlotCandidates(slot.slotCategory, slot.itemKind, client)) {
      candidateLookup.set(item.slug, item);
    }
  }

  const { sanitized, errors } = validateSlotOverrides(
    detail.slots,
    decoded,
    candidateLookup
  );
  const resolvedSlots = applyCandidateOverridesToSlots(
    detail.slots,
    sanitized,
    candidateLookup
  );

  return {
    ship: detail.ship,
    defaultSlots: detail.slots,
    slots: resolvedSlots,
    combatStats: calculateShipCombatStats(resolvedSlots),
    appliedOverrides: sanitized,
    validationErrors: errors,
  };
}
