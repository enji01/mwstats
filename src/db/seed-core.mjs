import fs from "node:fs";
import path from "node:path";
import { initializeSchema } from "./bootstrap.mjs";

const syncedClients = new WeakSet();
let cachedCatalog = null;

export function loadDefaultCatalog() {
  if (cachedCatalog) return cachedCatalog;
  const catalogPath = path.join(process.cwd(), "src", "db", "seed", "catalog.json");
  if (!fs.existsSync(catalogPath)) {
    throw new Error(`Seed catalog tidak ditemukan di ${catalogPath}`);
  }
  cachedCatalog = JSON.parse(fs.readFileSync(catalogPath, "utf-8"));
  return cachedCatalog;
}

/**
 * Mengisi tabel katalog ke SQLite dalam 1 transaksi atomik.
 * @param {import("node:sqlite").DatabaseSync} sqlite
 * @param {import("./seed").CatalogDataset} dataset
 */
export function seedCatalog(sqlite, dataset) {
  initializeSchema(sqlite);

  sqlite.exec("BEGIN TRANSACTION;");
  try {
    sqlite.exec("DELETE FROM ship_slots;");
    sqlite.exec("DELETE FROM ships;");
    sqlite.exec("DELETE FROM modules;");
    sqlite.exec("DELETE FROM aircraft;");
    sqlite.exec("DELETE FROM uuvs;");

    const insertShip = sqlite.prepare(`
      INSERT INTO ships (slug, name, description, type, rarity, tier, country, bonus, how_to_obtain, image_path, release_order, characteristics_json, shop_json, stats_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertSlot = sqlite.prepare(`
      INSERT INTO ship_slots (ship_id, slot_order, slot_category, item_kind, count, locked, default_item_slug, default_item_name, default_item_rarity)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const ship of dataset.ships) {
      const result = insertShip.run(
        ship.slug,
        ship.name,
        ship.description ?? "",
        ship.type,
        ship.rarity,
        ship.tier,
        ship.country ?? "",
        ship.bonus ?? "",
        ship.howToObtain ?? "",
        ship.imagePath,
        ship.releaseOrder ?? 999999,
        JSON.stringify(ship.characteristics ?? {}),
        JSON.stringify(ship.shop ?? {}),
        JSON.stringify(ship.stats ?? {})
      );
      const shipId = Number(result.lastInsertRowid);
      for (const slot of ship.slots ?? []) {
        insertSlot.run(
          shipId,
          slot.slotOrder,
          slot.slotCategory,
          slot.itemKind,
          slot.count,
          slot.locked ? 1 : 0,
          slot.defaultItemSlug,
          slot.defaultItemName,
          slot.defaultItemRarity ?? "Common"
        );
      }
    }

    const insertModule = sqlite.prepare(`
      INSERT INTO modules (
        slug, name, description, category, subcategory, rarity, tier, country, control_type, target,
        can_target_surface, can_target_air, can_target_underwater, underwater_launch,
        how_to_obtain, image_path, release_order, is_locked_only, dpm_base, dpm_max, burst_base, burst_max,
        characteristics_json, shop_json, stats_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const mod of dataset.modules) {
      insertModule.run(
        mod.slug,
        mod.name,
        mod.description ?? "",
        mod.category,
        mod.subcategory ?? "",
        mod.rarity,
        mod.tier,
        mod.country ?? "",
        mod.controlType ?? "",
        mod.target ?? "",
        mod.canTargetSurface ? 1 : 0,
        mod.canTargetAir ? 1 : 0,
        mod.canTargetUnderwater ? 1 : 0,
        mod.underwaterLaunch ?? "No",
        mod.howToObtain ?? "",
        mod.imagePath,
        mod.releaseOrder ?? 999999,
        mod.isLockedOnly ? 1 : 0,
        mod.dpmBase ?? 0,
        mod.dpmMax ?? 0,
        mod.burstBase ?? 0,
        mod.burstMax ?? 0,
        JSON.stringify(mod.characteristics ?? {}),
        JSON.stringify(mod.shop ?? {}),
        JSON.stringify(mod.stats ?? {})
      );
    }

    const insertAircraft = sqlite.prepare(`
      INSERT INTO aircraft (
        slug, name, description, category, rarity, tier, country, how_to_obtain, image_path, release_order, is_locked_only,
        dpm_base, dpm_max, dpm_surface_base, dpm_surface_max, dpm_air_base, dpm_air_max,
        dpm_underwater_base, dpm_underwater_max,
        burst_base, burst_max, burst_surface_base, burst_surface_max,
        burst_air_base, burst_air_max, burst_underwater_base, burst_underwater_max,
        characteristics_json, shop_json, stats_json, weapons_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const air of dataset.aircraft) {
      insertAircraft.run(
        air.slug,
        air.name,
        air.description ?? "",
        air.category,
        air.rarity,
        air.tier,
        air.country ?? "",
        air.howToObtain ?? "",
        air.imagePath,
        air.releaseOrder ?? 999999,
        air.isLockedOnly ? 1 : 0,
        air.dpmBase ?? 0,
        air.dpmMax ?? 0,
        air.dpmSurfaceBase ?? 0,
        air.dpmSurfaceMax ?? 0,
        air.dpmAirBase ?? 0,
        air.dpmAirMax ?? 0,
        air.dpmUnderwaterBase ?? 0,
        air.dpmUnderwaterMax ?? 0,
        air.burstBase ?? 0,
        air.burstMax ?? 0,
        air.burstSurfaceBase ?? 0,
        air.burstSurfaceMax ?? 0,
        air.burstAirBase ?? 0,
        air.burstAirMax ?? 0,
        air.burstUnderwaterBase ?? 0,
        air.burstUnderwaterMax ?? 0,
        JSON.stringify(air.characteristics ?? {}),
        JSON.stringify(air.shop ?? {}),
        JSON.stringify(air.stats ?? {}),
        JSON.stringify(air.weapons ?? [])
      );
    }

    const insertUuv = sqlite.prepare(`
      INSERT INTO uuvs (
        slug, name, description, type, rarity, tier, country, how_to_obtain, image_path, release_order, is_locked_only,
        dpm_base, dpm_max, dpm_surface_base, dpm_surface_max, dpm_air_base, dpm_air_max,
        dpm_underwater_base, dpm_underwater_max,
        burst_base, burst_max, burst_surface_base, burst_surface_max,
        burst_air_base, burst_air_max, burst_underwater_base, burst_underwater_max,
        characteristics_json, shop_json, stats_json, slots_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const uuv of dataset.uuvs) {
      insertUuv.run(
        uuv.slug,
        uuv.name,
        uuv.description ?? "",
        uuv.type,
        uuv.rarity,
        uuv.tier,
        uuv.country ?? "",
        uuv.howToObtain ?? "",
        uuv.imagePath,
        uuv.releaseOrder ?? 999999,
        uuv.isLockedOnly ? 1 : 0,
        uuv.dpmBase ?? 0,
        uuv.dpmMax ?? 0,
        uuv.dpmSurfaceBase ?? 0,
        uuv.dpmSurfaceMax ?? 0,
        uuv.dpmAirBase ?? 0,
        uuv.dpmAirMax ?? 0,
        uuv.dpmUnderwaterBase ?? 0,
        uuv.dpmUnderwaterMax ?? 0,
        uuv.burstBase ?? 0,
        uuv.burstMax ?? 0,
        uuv.burstSurfaceBase ?? 0,
        uuv.burstSurfaceMax ?? 0,
        uuv.burstAirBase ?? 0,
        uuv.burstAirMax ?? 0,
        uuv.burstUnderwaterBase ?? 0,
        uuv.burstUnderwaterMax ?? 0,
        JSON.stringify(uuv.characteristics ?? {}),
        JSON.stringify(uuv.shop ?? {}),
        JSON.stringify(uuv.stats ?? {}),
        JSON.stringify(uuv.slots ?? [])
      );
    }

    sqlite.exec("COMMIT;");
  } catch (err) {
    sqlite.exec("ROLLBACK;");
    throw err;
  }
}

function syncTableMetadata(sqlite, tableName, items, hasLockedFlag) {
  if (!items || items.length === 0) return;
  const rows = sqlite
    .prepare(
      `SELECT slug, image_path, description, release_order${
        hasLockedFlag ? ", is_locked_only" : ""
      } FROM ${tableName}`
    )
    .all();
  const currentBySlug = new Map(rows.map((r) => [r.slug, r]));
  const pending = items.filter((it) => {
    const cur = currentBySlug.get(it.slug);
    if (!cur) return false;
    const desc = it.description ?? "";
    const ro = it.releaseOrder ?? 999999;
    const lo = it.isLockedOnly ? 1 : 0;
    return (
      cur.image_path !== it.imagePath ||
      cur.description !== desc ||
      Number(cur.release_order) !== ro ||
      (hasLockedFlag && Number(cur.is_locked_only) !== lo)
    );
  });
  if (pending.length === 0) return;

  sqlite.exec("BEGIN TRANSACTION;");
  try {
    const upd = sqlite.prepare(
      `UPDATE ${tableName} SET image_path = ?, description = ?, release_order = ?${
        hasLockedFlag ? ", is_locked_only = ?" : ""
      } WHERE slug = ?`
    );
    for (const it of pending) {
      if (hasLockedFlag) {
        upd.run(
          it.imagePath,
          it.description ?? "",
          it.releaseOrder ?? 999999,
          it.isLockedOnly ? 1 : 0,
          it.slug
        );
      } else {
        upd.run(
          it.imagePath,
          it.description ?? "",
          it.releaseOrder ?? 999999,
          it.slug
        );
      }
    }
    sqlite.exec("COMMIT;");
  } catch (err) {
    sqlite.exec("ROLLBACK;");
    throw err;
  }
}

function syncImagePaths(sqlite, dataset) {
  syncTableMetadata(sqlite, "ships", dataset.ships, false);
  syncTableMetadata(sqlite, "modules", dataset.modules, true);
  syncTableMetadata(sqlite, "aircraft", dataset.aircraft, true);
  syncTableMetadata(sqlite, "uuvs", dataset.uuvs, true);
}

/**
 * Memastikan database sudah memiliki skema dan data katalog awal (idempoten).
 * @param {import("node:sqlite").DatabaseSync} sqlite
 * @param {import("./seed").CatalogDataset} [dataset]
 */
export function ensureSeeded(sqlite, dataset) {
  if (!dataset && syncedClients.has(sqlite)) {
    return false;
  }
  initializeSchema(sqlite);
  const resolvedDataset = dataset ?? loadDefaultCatalog();
  const row = sqlite.prepare("SELECT COUNT(*) as cnt FROM ships").get();
  if (row && Number(row.cnt) > 0) {
    syncImagePaths(sqlite, resolvedDataset);
    syncedClients.add(sqlite);
    return false;
  }
  seedCatalog(sqlite, resolvedDataset);
  syncedClients.add(sqlite);
  return true;
}
