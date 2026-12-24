import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { DatabaseSync } from "node:sqlite";
import { seedCatalog, loadDefaultCatalog, ensureSeeded } from "@/db/seed";
import { listShips, getShipDetailBySlug } from "@/lib/catalog-queries";
import { calculateShipCombatStats } from "@/lib/combat-stats";

let db: DatabaseSync;

beforeAll(() => {
  db = new DatabaseSync(":memory:");
  seedCatalog(db, loadDefaultCatalog());
});

afterAll(() => {
  db?.close();
});

describe("E3-S2 Reference Accuracy, Dataset Integrity & Clean Portability", () => {
  it("resolves all 257 seeded ships without orphan slots or negative/NaN combat stats", () => {
    const ships = listShips(db);
    expect(ships).toHaveLength(257);

    let shipsWithAircraft = 0;
    let shipsWithUuv = 0;

    for (const summary of ships) {
      const detail = getShipDetailBySlug(summary.slug, db);
      expect(detail).not.toBeNull();
      const stats = calculateShipCombatStats(detail!.slots);

      expect(Number.isFinite(stats.dpm.base.total)).toBe(true);
      expect(Number.isFinite(stats.dpm.upgraded.total)).toBe(true);
      expect(Number.isFinite(stats.burst.base.total)).toBe(true);
      expect(Number.isFinite(stats.burst.upgraded.total)).toBe(true);

      expect(stats.dpm.upgraded.total).toBeGreaterThanOrEqual(stats.dpm.base.total);
      expect(stats.burst.upgraded.total).toBeGreaterThanOrEqual(stats.burst.base.total);
      expect(stats.dpm.base.total).toBeGreaterThanOrEqual(0);
      expect(stats.burst.base.total).toBeGreaterThanOrEqual(0);

      for (const slot of detail!.slots) {
        expect(slot.itemName.trim().length).toBeGreaterThan(0);
        if (slot.itemKind === "aircraft") shipsWithAircraft += 1;
        if (slot.itemKind === "uuv") shipsWithUuv += 1;
      }
    }

    expect(shipsWithAircraft).toBeGreaterThan(0);
    expect(shipsWithUuv).toBeGreaterThan(0);
  });

  it("matches ROKS BULGASARI (BBG-01) slot aggregation exactly across Base & Upgraded metrics", () => {
    const detail = getShipDetailBySlug("roks-bulgasari-bbg-01-chtvrowj", db)!;
    expect(detail).not.toBeNull();
    const stats = calculateShipCombatStats(detail.slots);

    const manualDpmBase = detail.slots.reduce(
      (sum, slot) => sum + slot.count * slot.dpmBase,
      0
    );
    const manualDpmMax = detail.slots.reduce(
      (sum, slot) => sum + slot.count * slot.dpmMax,
      0
    );
    const manualBurstBase = detail.slots.reduce(
      (sum, slot) => sum + slot.count * slot.burstBase,
      0
    );
    const manualBurstMax = detail.slots.reduce(
      (sum, slot) => sum + slot.count * slot.burstMax,
      0
    );

    expect(stats.dpm.base.total).toBeCloseTo(manualDpmBase, 4);
    expect(stats.dpm.upgraded.total).toBeCloseTo(manualDpmMax, 4);
    expect(stats.burst.base.total).toBeCloseTo(manualBurstBase, 4);
    expect(stats.burst.upgraded.total).toBeCloseTo(manualBurstMax, 4);
  });

  it("supports idempotent clean-clone initialization via ensureSeeded on a brand-new SQLite database", () => {
    const freshDb = new DatabaseSync(":memory:");
    try {
      ensureSeeded(freshDb);
      const countRow = freshDb
        .prepare("SELECT COUNT(*) AS cnt FROM ships")
        .get() as { cnt: number };
      expect(countRow.cnt).toBe(257);

      // Re-running ensureSeeded stays idempotent
      ensureSeeded(freshDb);
      const secondCount = freshDb
        .prepare("SELECT COUNT(*) AS cnt FROM ships")
        .get() as { cnt: number };
      expect(secondCount.cnt).toBe(257);
    } finally {
      freshDb.close();
    }
  });
});
