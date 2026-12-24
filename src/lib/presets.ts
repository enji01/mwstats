import type { DatabaseSync } from "node:sqlite";
import { getDefaultSqlite } from "@/db";
import { ensureSeeded } from "@/db/seed";
import {
  resolveCustomShipLoadout,
  type ShipRecord,
} from "./catalog-queries";
import {
  calculateShipCombatStats,
  type ResolvedSlot,
  type ShipCombatStats,
  type SlotItemKind,
} from "./combat-stats";
import { decodeSlotOverrides } from "./customization";

export class PresetValidationError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "PresetValidationError";
    this.status = status;
  }
}

export interface PresetSummary {
  id: number;
  name: string;
  note: string;
  shipId: number;
  shipSlug: string;
  shipName: string;
  shipRarity: string;
  shipTier: string;
  shipType: string;
  shipImagePath: string;
  createdAt: string;
  updatedAt: string;
  dpmBaseTotal: number;
  dpmMaxTotal: number;
  burstBaseTotal: number;
  burstMaxTotal: number;
  overrides: Record<number, string>;
}

export interface PresetDetail {
  preset: PresetSummary;
  ship: ShipRecord;
  defaultSlots: ResolvedSlot[];
  slots: ResolvedSlot[];
  combatStats: ShipCombatStats;
}

export interface SavePresetInput {
  shipSlug: string;
  name: string;
  note?: string;
  overrides: Record<number, string> | string;
}

function normalizeOverridesInput(
  raw: Record<number, string> | string | undefined
): Record<number, string> {
  if (!raw) return {};
  if (typeof raw === "string") return decodeSlotOverrides(raw);
  const clean: Record<number, string> = {};
  for (const [key, val] of Object.entries(raw)) {
    const id = Number(key);
    if (Number.isInteger(id) && id > 0 && typeof val === "string" && val.trim()) {
      clean[id] = val.trim();
    }
  }
  return clean;
}

function validateAndPreparePreset(
  input: SavePresetInput,
  client: DatabaseSync
) {
  const trimmedName = typeof input.name === "string" ? input.name.trim() : "";
  if (!trimmedName) {
    throw new PresetValidationError("Nama Preset wajib diisi.", 400);
  }
  if (trimmedName.length > 100) {
    throw new PresetValidationError("Nama Preset maksimal 100 karakter.", 400);
  }

  const trimmedNote = typeof input.note === "string" ? input.note.trim() : "";
  if (trimmedNote.length > 500) {
    throw new PresetValidationError("Catatan maksimal 500 karakter.", 400);
  }

  const normalizedOverrides = normalizeOverridesInput(input.overrides);
  const resolved = resolveCustomShipLoadout(
    input.shipSlug,
    normalizedOverrides,
    client
  );
  if (!resolved) {
    throw new PresetValidationError("Kapal tidak ditemukan.", 404);
  }
  if (resolved.validationErrors.length > 0) {
    throw new PresetValidationError(resolved.validationErrors[0], 400);
  }

  const slotEntries: Array<{
    shipSlotId: number;
    itemSlug: string;
    itemKind: SlotItemKind;
  }> = [];

  for (const slot of resolved.slots) {
    if (slot.locked) continue;
    const overrideSlug = resolved.appliedOverrides[slot.id];
    if (overrideSlug) {
      slotEntries.push({
        shipSlotId: slot.id,
        itemSlug: slot.itemSlug,
        itemKind: slot.itemKind,
      });
    }
  }

  return {
    name: trimmedName,
    note: trimmedNote,
    resolved,
    slotEntries,
  };
}

function insertPresetSlots(
  presetId: number,
  entries: Array<{ shipSlotId: number; itemSlug: string; itemKind: SlotItemKind }>,
  client: DatabaseSync
) {
  if (entries.length === 0) return;
  const stmt = client.prepare(
    `INSERT INTO preset_slots (preset_id, ship_slot_id, item_slug, item_kind)
     VALUES (?, ?, ?, ?)`
  );
  for (const entry of entries) {
    stmt.run(presetId, entry.shipSlotId, entry.itemSlug, entry.itemKind);
  }
}

export function createPreset(
  input: SavePresetInput,
  client: DatabaseSync = getDefaultSqlite()
): PresetSummary {
  ensureSeeded(client);
  const prepared = validateAndPreparePreset(input, client);
  const now = new Date().toISOString();

  client.exec("BEGIN");
  try {
    const info = client
      .prepare(
        `INSERT INTO presets (name, note, ship_id, ship_slug, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        prepared.name,
        prepared.note,
        prepared.resolved.ship.id,
        prepared.resolved.ship.slug,
        now,
        now
      );
    const presetId = Number(info.lastInsertRowid);
    insertPresetSlots(presetId, prepared.slotEntries, client);
    client.exec("COMMIT");

    return {
      id: presetId,
      name: prepared.name,
      note: prepared.note,
      shipId: prepared.resolved.ship.id,
      shipSlug: prepared.resolved.ship.slug,
      shipName: prepared.resolved.ship.name,
      shipRarity: prepared.resolved.ship.rarity,
      shipTier: prepared.resolved.ship.tier,
      shipType: prepared.resolved.ship.type,
      shipImagePath: prepared.resolved.ship.imagePath,
      createdAt: now,
      updatedAt: now,
      dpmBaseTotal: prepared.resolved.combatStats.dpm.base.total,
      dpmMaxTotal: prepared.resolved.combatStats.dpm.upgraded.total,
      burstBaseTotal: prepared.resolved.combatStats.burst.base.total,
      burstMaxTotal: prepared.resolved.combatStats.burst.upgraded.total,
      overrides: prepared.resolved.appliedOverrides,
    };
  } catch (err) {
    client.exec("ROLLBACK");
    throw err;
  }
}

export function listPresets(
  client: DatabaseSync = getDefaultSqlite()
): PresetSummary[] {
  ensureSeeded(client);
  const rows = client
    .prepare(
      `SELECT p.id, p.name, p.note, p.ship_id, p.ship_slug, p.created_at, p.updated_at,
              s.name AS ship_name, s.rarity AS ship_rarity, s.tier AS ship_tier,
              s.type AS ship_type, s.image_path AS ship_image_path
       FROM presets p
       JOIN ships s ON s.id = p.ship_id
       ORDER BY p.updated_at DESC, p.id DESC`
    )
    .all() as Array<{
    id: number;
    name: string;
    note: string;
    ship_id: number;
    ship_slug: string;
    created_at: string;
    updated_at: string;
    ship_name: string;
    ship_rarity: string;
    ship_tier: string;
    ship_type: string;
    ship_image_path: string;
  }>;

  const slotRows = client
    .prepare(`SELECT preset_id, ship_slot_id, item_slug FROM preset_slots`)
    .all() as Array<{
    preset_id: number;
    ship_slot_id: number;
    item_slug: string;
  }>;

  const overridesByPreset = new Map<number, Record<number, string>>();
  for (const sr of slotRows) {
    const map = overridesByPreset.get(sr.preset_id) ?? {};
    map[sr.ship_slot_id] = sr.item_slug;
    overridesByPreset.set(sr.preset_id, map);
  }

  return rows.map((row) => {
    const overrides = overridesByPreset.get(row.id) ?? {};
    const resolved = resolveCustomShipLoadout(row.ship_slug, overrides, client);
    const dpmBaseTotal = resolved?.combatStats.dpm.base.total ?? 0;
    const dpmMaxTotal = resolved?.combatStats.dpm.upgraded.total ?? 0;
    const burstBaseTotal = resolved?.combatStats.burst.base.total ?? 0;
    const burstMaxTotal = resolved?.combatStats.burst.upgraded.total ?? 0;

    return {
      id: row.id,
      name: row.name,
      note: row.note,
      shipId: row.ship_id,
      shipSlug: row.ship_slug,
      shipName: row.ship_name,
      shipRarity: row.ship_rarity,
      shipTier: row.ship_tier,
      shipType: row.ship_type,
      shipImagePath: row.ship_image_path,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      dpmBaseTotal,
      dpmMaxTotal,
      burstBaseTotal,
      burstMaxTotal,
      overrides: resolved?.appliedOverrides ?? overrides,
    };
  });
}

export function getPresetById(
  id: number,
  client: DatabaseSync = getDefaultSqlite()
): PresetDetail | null {
  ensureSeeded(client);
  if (!Number.isInteger(id) || id <= 0) return null;

  const row = client
    .prepare(
      `SELECT id, name, note, ship_id, ship_slug, created_at, updated_at
       FROM presets
       WHERE id = ?`
    )
    .get(id) as
    | {
        id: number;
        name: string;
        note: string;
        ship_id: number;
        ship_slug: string;
        created_at: string;
        updated_at: string;
      }
    | undefined;

  if (!row) return null;

  const slotRows = client
    .prepare(
      `SELECT ship_slot_id, item_slug
       FROM preset_slots
       WHERE preset_id = ?`
    )
    .all(row.id) as Array<{ ship_slot_id: number; item_slug: string }>;

  const overrides: Record<number, string> = {};
  for (const sr of slotRows) {
    overrides[sr.ship_slot_id] = sr.item_slug;
  }

  const resolved = resolveCustomShipLoadout(row.ship_slug, overrides, client);
  if (!resolved) return null;

  const combatStats = calculateShipCombatStats(resolved.slots);

  return {
    preset: {
      id: row.id,
      name: row.name,
      note: row.note,
      shipId: resolved.ship.id,
      shipSlug: resolved.ship.slug,
      shipName: resolved.ship.name,
      shipRarity: resolved.ship.rarity,
      shipTier: resolved.ship.tier,
      shipType: resolved.ship.type,
      shipImagePath: resolved.ship.imagePath,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      dpmBaseTotal: combatStats.dpm.base.total,
      dpmMaxTotal: combatStats.dpm.upgraded.total,
      burstBaseTotal: combatStats.burst.base.total,
      burstMaxTotal: combatStats.burst.upgraded.total,
      overrides: resolved.appliedOverrides,
    },
    ship: resolved.ship,
    defaultSlots: resolved.defaultSlots,
    slots: resolved.slots,
    combatStats,
  };
}

export function updatePreset(
  id: number,
  input: Omit<SavePresetInput, "shipSlug"> & { shipSlug?: string },
  client: DatabaseSync = getDefaultSqlite()
): PresetSummary {
  ensureSeeded(client);
  const existing = client
    .prepare(`SELECT id, ship_slug, created_at FROM presets WHERE id = ?`)
    .get(id) as
    | { id: number; ship_slug: string; created_at: string }
    | undefined;

  if (!existing) {
    throw new PresetValidationError("Preset tidak ditemukan.", 404);
  }

  const targetShipSlug = input.shipSlug?.trim() || existing.ship_slug;
  if (targetShipSlug !== existing.ship_slug) {
    throw new PresetValidationError(
      "Kapal pada preset yang sudah tersimpan tidak dapat diubah.",
      400
    );
  }

  const prepared = validateAndPreparePreset(
    {
      shipSlug: existing.ship_slug,
      name: input.name,
      note: input.note,
      overrides: input.overrides,
    },
    client
  );
  const now = new Date().toISOString();

  client.exec("BEGIN");
  try {
    client
      .prepare(
        `UPDATE presets
         SET name = ?, note = ?, updated_at = ?
         WHERE id = ?`
      )
      .run(prepared.name, prepared.note, now, id);
    client.prepare(`DELETE FROM preset_slots WHERE preset_id = ?`).run(id);
    insertPresetSlots(id, prepared.slotEntries, client);
    client.exec("COMMIT");

    return {
      id,
      name: prepared.name,
      note: prepared.note,
      shipId: prepared.resolved.ship.id,
      shipSlug: prepared.resolved.ship.slug,
      shipName: prepared.resolved.ship.name,
      shipRarity: prepared.resolved.ship.rarity,
      shipTier: prepared.resolved.ship.tier,
      shipType: prepared.resolved.ship.type,
      shipImagePath: prepared.resolved.ship.imagePath,
      createdAt: existing.created_at,
      updatedAt: now,
      dpmBaseTotal: prepared.resolved.combatStats.dpm.base.total,
      dpmMaxTotal: prepared.resolved.combatStats.dpm.upgraded.total,
      burstBaseTotal: prepared.resolved.combatStats.burst.base.total,
      burstMaxTotal: prepared.resolved.combatStats.burst.upgraded.total,
      overrides: prepared.resolved.appliedOverrides,
    };
  } catch (err) {
    client.exec("ROLLBACK");
    throw err;
  }
}

export function deletePreset(
  id: number,
  client: DatabaseSync = getDefaultSqlite()
): { deleted: boolean } {
  ensureSeeded(client);
  if (!Number.isInteger(id) || id <= 0) {
    return { deleted: false };
  }
  const result = client.prepare(`DELETE FROM presets WHERE id = ?`).run(id);
  return { deleted: Number(result.changes) > 0 };
}
