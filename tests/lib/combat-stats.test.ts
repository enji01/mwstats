import { describe, expect, it } from "vitest";
import { DatabaseSync } from "node:sqlite";
import { seedCatalog, loadDefaultCatalog } from "@/db/seed";
import { calculateShipCombatStats, formatStatNumber, type ResolvedSlot } from "@/lib/combat-stats";
import { getShipDetailBySlug } from "@/lib/catalog-queries";

describe("E1-S3 Combat Stats Engine (DPM & Burst Base vs Upgraded)", () => {
  it("sums Base and Upgraded DPM & Burst across surface, air, underwater, and slot counts", () => {
    const slots: ResolvedSlot[] = [
      {
        id: 1,
        slotOrder: 0,
        slotCategory: "missile-battery",
        itemKind: "module",
        count: 2,
        locked: false,
        itemSlug: "hycore",
        itemName: "Hycore",
        itemRarity: "Epic",
        imagePath: "/assets/modules/hycore.png",
        dpmBase: 150000,
        dpmMax: 278571,
        burstBase: 25000,
        burstMax: 32500,
        canTargetSurface: true,
        canTargetAir: false,
        canTargetUnderwater: false,
      },
      {
        id: 2,
        slotOrder: 1,
        slotCategory: "torpedo",
        itemKind: "module",
        count: 2,
        locked: false,
        itemSlug: "mark-48",
        itemName: "Mark 48",
        itemRarity: "Rare",
        imagePath: "/assets/modules/mark-48.png",
        dpmBase: 131250,
        dpmMax: 243750,
        burstBase: 26250,
        burstMax: 34125,
        canTargetSurface: true,
        canTargetAir: false,
        canTargetUnderwater: true,
      },
      {
        id: 3,
        slotOrder: 2,
        slotCategory: "air-defence",
        itemKind: "module",
        count: 4,
        locked: true,
        itemSlug: "sea-ram",
        itemName: "Sea RAM",
        itemRarity: "Rare",
        imagePath: "/assets/modules/sea-ram.png",
        dpmBase: 15000,
        dpmMax: 26812.5,
        burstBase: 1100,
        burstMax: 1430,
        canTargetSurface: false,
        canTargetAir: true,
        canTargetUnderwater: false,
      },
    ];

    const result = calculateShipCombatStats(slots);

    expect(result.dpm.base.total).toBeCloseTo(2 * 150000 + 2 * 131250 + 4 * 15000, 2);
    expect(result.dpm.upgraded.total).toBeCloseTo(2 * 278571 + 2 * 243750 + 4 * 26812.5, 2);
    expect(result.dpm.base.surface).toBeCloseTo(2 * 150000 + 2 * 131250, 2);
    expect(result.dpm.base.air).toBeCloseTo(4 * 15000, 2);
    expect(result.dpm.base.underwater).toBeCloseTo(2 * 131250, 2);

    expect(result.burst.base.total).toBeCloseTo(2 * 25000 + 2 * 26250 + 4 * 1100, 2);
    expect(result.burst.upgraded.total).toBeCloseTo(2 * 32500 + 2 * 34125 + 4 * 1430, 2);
    expect(result.burst.upgraded.underwater).toBeCloseTo(2 * 34125, 2);
  });

  it("includes aircraft & UUV per-target DPM and Burst breakdowns cleanly", () => {
    const slots: ResolvedSlot[] = [
      {
        id: 10,
        slotOrder: 0,
        slotCategory: "strike-fighter",
        itemKind: "aircraft",
        count: 1,
        locked: false,
        itemSlug: "f-35",
        itemName: "F-35",
        itemRarity: "Rare",
        imagePath: "/assets/aircraft/f-35.png",
        dpmBase: 1000000,
        dpmMax: 1100000,
        dpmSurfaceBase: 900000,
        dpmSurfaceMax: 990000,
        dpmAirBase: 100000,
        dpmAirMax: 110000,
        dpmUnderwaterBase: 0,
        dpmUnderwaterMax: 0,
        burstBase: 300000,
        burstMax: 330000,
        burstSurfaceBase: 280000,
        burstSurfaceMax: 308000,
        burstAirBase: 20000,
        burstAirMax: 22000,
        burstUnderwaterBase: 0,
        burstUnderwaterMax: 0,
        canTargetSurface: true,
        canTargetAir: true,
        canTargetUnderwater: false,
      },
    ];

    const result = calculateShipCombatStats(slots);
    expect(result.dpm.base.total).toBe(1000000);
    expect(result.dpm.upgraded.surface).toBe(990000);
    expect(result.burst.base.total).toBe(300000);
    expect(result.burst.upgraded.air).toBe(22000);
    expect(formatStatNumber(2003040.32)).toBe("2 003 040");
  });

  it("resolves real ship detail and slots from SQLite seed", () => {
    const sqlite = new DatabaseSync(":memory:");
    seedCatalog(sqlite, loadDefaultCatalog());

    const detail = getShipDetailBySlug("roks-bulgasari-bbg-01-chtvrowj", sqlite);
    expect(detail).not.toBeNull();
    expect(detail?.ship.name).toBe("ROKS BULGASARI (BBG-01)");
    expect(detail?.slots.length).toBe(10);
    expect(detail?.slots.some((s) => s.locked)).toBe(true);
    expect(detail?.slots.some((s) => !s.locked)).toBe(true);

    const combat = calculateShipCombatStats(detail!.slots);
    expect(combat.dpm.base.total).toBeGreaterThan(2000000);
    expect(combat.dpm.upgraded.total).toBeGreaterThan(combat.dpm.base.total);
    expect(combat.burst.base.total).toBeGreaterThan(0);
    expect(combat.burst.upgraded.total).toBeGreaterThan(combat.burst.base.total);
  });
});
