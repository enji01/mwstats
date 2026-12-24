import { describe, expect, it } from "vitest";
import { DatabaseSync } from "node:sqlite";
import { initializeSchema } from "@/db/bootstrap";
import { seedCatalog, ensureSeeded, loadDefaultCatalog, type CatalogDataset } from "@/db/seed";

const sampleCatalog: CatalogDataset = {
  version: "test-fixture-v1",
  extractedAt: "2026-12-24",
  ships: [
    {
      slug: "roks-bulgasari-bbg-01-chtvrowj",
      name: "ROKS BULGASARI (BBG-01)",
      type: "Battleship",
      rarity: "Legendary",
      tier: "III",
      country: "South Korea",
      bonus: "20%",
      howToObtain: "Bundle",
      imagePath: "/assets/ships/roks-bulgasari-bbg-01-chtvrowj.png",
      characteristics: {
        year: "2043",
        displacement: "59 000 tons",
        length: "269 m",
        width: "44 m",
      },
      shop: {
        compensation: "14 800 Gold",
      },
      stats: {
        health: { base: 520000, max: 676000 },
        speed: { base: 14, max: 18.19, unit: "knots" },
        maneuveringAbility: { base: 7.5, max: 9.75 },
        totalDpm: { base: 2003040.32, max: 2003040.32 },
        totalDpmSurface: { base: 1838040.32, max: 1838040.32 },
        totalDpmAir: { base: 165000, max: 165000 },
        totalDpmUnderwater: { base: 262500, max: 262500 },
      },
      slots: [
        {
          slotOrder: 0,
          slotCategory: "missile-battery",
          itemKind: "module",
          count: 2,
          locked: false,
          defaultItemSlug: "lrashm-3ufwf8kh",
          defaultItemName: "LRAShM",
          defaultItemRarity: "Legendary",
        },
        {
          slotOrder: 1,
          slotCategory: "cannon",
          itemKind: "module",
          count: 3,
          locked: true,
          defaultItemSlug: "k-406l50-406-mm-ct239q3l",
          defaultItemName: "K-406L/50 (406 mm)",
          defaultItemRarity: "Legendary",
        },
      ],
    },
  ],
  modules: [
    {
      slug: "lrashm-3ufwf8kh",
      name: "LRAShM",
      category: "missile-battery",
      subcategory: "Missile battery",
      rarity: "Legendary",
      tier: "III",
      country: "USA",
      controlType: "Manual",
      target: "Surface",
      canTargetSurface: true,
      canTargetAir: false,
      canTargetUnderwater: false,
      underwaterLaunch: "No",
      howToObtain: "Event",
      imagePath: "/assets/modules/lrashm-3ufwf8kh.png",
      dpmBase: 146666.67,
      dpmMax: 272380.95,
      burstBase: 22000,
      burstMax: 28600,
      characteristics: { Type: "Missile battery" },
      shop: { "Sell price": "5 000 000 Dollars" },
      stats: { weapons: [] },
    },
    {
      slug: "k-406l50-406-mm-ct239q3l",
      name: "K-406L/50 (406 mm)",
      category: "cannon",
      subcategory: "Cannon",
      rarity: "Legendary",
      tier: "III",
      country: "South Korea",
      controlType: "Manual",
      target: "Surface",
      canTargetSurface: true,
      canTargetAir: false,
      canTargetUnderwater: false,
      underwaterLaunch: "No",
      howToObtain: "Default",
      imagePath: "/assets/modules/k-406l50-406-mm-ct239q3l.png",
      dpmBase: 208043.48,
      dpmMax: 382800,
      burstBase: 47850,
      burstMax: 62205,
      characteristics: { Type: "Cannon" },
      shop: {},
      stats: { weapons: [] },
    },
  ],
  aircraft: [
    {
      slug: "f-35-lightning-ii-g36p7izj",
      name: "F-35 Lightning II",
      category: "strike-fighter",
      rarity: "Rare",
      tier: "III",
      country: "USA",
      howToObtain: "Shop",
      imagePath: "/assets/aircraft/f-35-lightning-ii-g36p7izj.png",
      dpmBase: 1107046.99,
      dpmMax: 1107046.99,
      dpmSurfaceBase: 1107046.99,
      dpmSurfaceMax: 1107046.99,
      dpmAirBase: 0,
      dpmAirMax: 0,
      dpmUnderwaterBase: 0,
      dpmUnderwaterMax: 0,
      burstBase: 116950,
      burstMax: 152035,
      burstSurfaceBase: 116950,
      burstSurfaceMax: 152035,
      burstAirBase: 0,
      burstAirMax: 0,
      burstUnderwaterBase: 0,
      burstUnderwaterMax: 0,
      characteristics: { Type: "Strike fighter" },
      shop: { "Buy price": "1 200 000 Dollars" },
      stats: {},
      weapons: [],
    },
  ],
  uuvs: [
    {
      slug: "sea-archer-b5246zui",
      name: "Sea Archer",
      type: "Unmanned Surface Vessel",
      rarity: "Legendary",
      tier: "III",
      country: "Australia",
      howToObtain: "Ranked Store",
      imagePath: "/assets/uuvs/sea-archer-b5246zui.png",
      dpmBase: 120000,
      dpmMax: 210000,
      dpmSurfaceBase: 120000,
      dpmSurfaceMax: 210000,
      dpmAirBase: 0,
      dpmAirMax: 0,
      dpmUnderwaterBase: 0,
      dpmUnderwaterMax: 0,
      burstBase: 30000,
      burstMax: 39000,
      burstSurfaceBase: 30000,
      burstSurfaceMax: 39000,
      burstAirBase: 0,
      burstAirMax: 0,
      burstUnderwaterBase: 0,
      burstUnderwaterMax: 0,
      characteristics: { Type: "Unmanned Surface Vessel" },
      shop: { "Sell price": "5 000 000 Dollars" },
      stats: {},
      slots: [],
    },
  ],
};

describe("E1-S1 SQLite Schema & Seed Engine", () => {
  it("initializes all 7 tables and seeds ships, modules, aircraft, uuvs, and ship_slots idempotently", () => {
    const sqlite = new DatabaseSync(":memory:");
    initializeSchema(sqlite);

    seedCatalog(sqlite, sampleCatalog);
    // Calling ensureSeeded again must not duplicate rows
    ensureSeeded(sqlite, sampleCatalog);

    const shipCount = sqlite.prepare("SELECT COUNT(*) as cnt FROM ships").get() as { cnt: number };
    const modCount = sqlite.prepare("SELECT COUNT(*) as cnt FROM modules").get() as { cnt: number };
    const airCount = sqlite.prepare("SELECT COUNT(*) as cnt FROM aircraft").get() as { cnt: number };
    const uuvCount = sqlite.prepare("SELECT COUNT(*) as cnt FROM uuvs").get() as { cnt: number };
    const slotRows = sqlite
      .prepare("SELECT slot_order, slot_category, count, locked FROM ship_slots ORDER BY slot_order ASC")
      .all() as Array<{ slot_order: number; slot_category: string; count: number; locked: number }>;

    expect(shipCount.cnt).toBe(1);
    expect(modCount.cnt).toBe(2);
    expect(airCount.cnt).toBe(1);
    expect(uuvCount.cnt).toBe(1);
    expect(slotRows).toEqual([
      { slot_order: 0, slot_category: "missile-battery", count: 2, locked: 0 },
      { slot_order: 1, slot_category: "cannon", count: 3, locked: 1 },
    ]);

    // Verify preset tables exist cleanly
    const presetTables = sqlite
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('presets', 'preset_slots')")
      .all() as Array<{ name: string }>;
    expect(presetTables.map((t) => t.name).sort()).toEqual(["preset_slots", "presets"]);

    // Verify local image paths without external URLs
    const shipRow = sqlite.prepare("SELECT image_path FROM ships LIMIT 1").get() as { image_path: string };
    expect(shipRow.image_path).toMatch(/^\/assets\/ships\//);
  });
});

describe("Real mwstats.info Catalog Seed Integrity", () => {
  it("loads complete mwstats.info catalog across all 4 entities and seeds cleanly", () => {
    const catalog = loadDefaultCatalog();
    expect(catalog.ships.length).toBe(257);
    expect(catalog.modules.length).toBeGreaterThanOrEqual(390);
    expect(catalog.aircraft.length).toBeGreaterThanOrEqual(230);
    expect(catalog.uuvs.length).toBeGreaterThanOrEqual(14);

    const moduleCats = new Set(catalog.modules.map((m) => m.category));
    for (const req of ["missile-battery", "cannon", "grenade-launcher", "torpedo", "autocannon", "air-defence"]) {
      expect(moduleCats.has(req)).toBe(true);
    }

    const airCats = new Set(catalog.aircraft.map((a) => a.category));
    for (const req of ["helicopter", "fighter", "strike-fighter", "drone", "bomber"]) {
      expect(airCats.has(req)).toBe(true);
    }

    const sqlite = new DatabaseSync(":memory:");
    seedCatalog(sqlite, catalog);

    const bulgasariSlots = sqlite
      .prepare(
        `SELECT s.name, ss.slot_category, ss.count, ss.locked, ss.default_item_slug
         FROM ship_slots ss
         JOIN ships s ON s.id = ss.ship_id
         WHERE s.slug = ?
         ORDER BY ss.slot_order ASC`
      )
      .all("roks-bulgasari-bbg-01-chtvrowj") as Array<{
      name: string;
      slot_category: string;
      count: number;
      locked: number;
      default_item_slug: string;
    }>;

    expect(bulgasariSlots.length).toBe(10);
    expect(bulgasariSlots.some((s) => s.locked === 1)).toBe(true);
    expect(bulgasariSlots.some((s) => s.locked === 0)).toBe(true);
  });
});
