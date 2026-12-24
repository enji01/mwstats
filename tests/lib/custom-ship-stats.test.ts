import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { DatabaseSync } from "node:sqlite";
import { seedCatalog, loadDefaultCatalog } from "@/db/seed";
import {
  getShipDetailBySlug,
  listSlotCandidates,
  resolveCustomShipLoadout,
} from "@/lib/catalog-queries";
import { calculateShipCombatStats } from "@/lib/combat-stats";

let db: DatabaseSync;

beforeAll(() => {
  db = new DatabaseSync(":memory:");
  seedCatalog(db, loadDefaultCatalog());
});

afterAll(() => {
  db?.close();
});

describe("E2-S4 Custom Ship Loadout Resolution & Dynamic Stats", () => {
  it("resolves valid unlocked slot overrides and recalculates DPM & Burst (Base vs Upgraded)", () => {
    const baseDetail = getShipDetailBySlug("roks-bulgasari-bbg-01-chtvrowj", db);
    expect(baseDetail).not.toBeNull();
    const baseStats = calculateShipCombatStats(baseDetail!.slots);

    const unlockedSlot = baseDetail!.slots.find((s) => !s.locked);
    expect(unlockedSlot).toBeDefined();

    const candidates = listSlotCandidates(
      unlockedSlot!.slotCategory,
      unlockedSlot!.itemKind,
      db
    );
    const replacement = candidates.find(
      (c) => c.slug !== unlockedSlot!.itemSlug && c.dpmBase !== unlockedSlot!.dpmBase
    );
    expect(replacement).toBeDefined();

    const resolved = resolveCustomShipLoadout(
      baseDetail!.ship.slug,
      `${unlockedSlot!.id}:${replacement!.slug}`,
      db
    );

    expect(resolved).not.toBeNull();
    const updatedSlot = resolved!.slots.find((s) => s.id === unlockedSlot!.id);
    expect(updatedSlot?.itemSlug).toBe(replacement!.slug);
    expect(resolved!.appliedOverrides[unlockedSlot!.id]).toBe(replacement!.slug);

    expect(resolved!.combatStats.dpm.base.total).not.toBe(baseStats.dpm.base.total);
    expect(resolved!.combatStats.dpm.upgraded.total).not.toBe(
      baseStats.dpm.upgraded.total
    );
    expect(resolved!.combatStats.burst.base.total).toBeGreaterThan(0);
    expect(resolved!.combatStats.burst.upgraded.total).toBeGreaterThanOrEqual(
      resolved!.combatStats.burst.base.total
    );
  });

  it("ignores URL tampering on LOCKED slots or incompatible categories", () => {
    const baseDetail = getShipDetailBySlug("roks-bulgasari-bbg-01-chtvrowj", db);
    expect(baseDetail).not.toBeNull();

    const lockedSlot = baseDetail!.slots.find((s) => s.locked);
    const unlockedSlot = baseDetail!.slots.find(
      (s) => !s.locked && s.slotCategory === "missile-battery"
    );
    expect(lockedSlot).toBeDefined();
    expect(unlockedSlot).toBeDefined();

    const wrongCategoryCandidates = listSlotCandidates("cannon", "module", db);
    const missileCandidates = listSlotCandidates("missile-battery", "module", db);
    expect(wrongCategoryCandidates.length).toBeGreaterThan(0);
    expect(missileCandidates.length).toBeGreaterThan(0);

    const resolved = resolveCustomShipLoadout(
      baseDetail!.ship.slug,
      `${lockedSlot!.id}:${missileCandidates[0].slug},${unlockedSlot!.id}:${wrongCategoryCandidates[0].slug}`,
      db
    );

    expect(resolved).not.toBeNull();
    expect(resolved!.slots.find((s) => s.id === lockedSlot!.id)?.itemSlug).toBe(
      lockedSlot!.itemSlug
    );
    expect(
      resolved!.slots.find((s) => s.id === unlockedSlot!.id)?.itemSlug
    ).toBe(unlockedSlot!.itemSlug);
    expect(Object.keys(resolved!.appliedOverrides)).toHaveLength(0);
  });

  it("returns null when ship slug does not exist", () => {
    const resolved = resolveCustomShipLoadout("nonexistent-ship-xyz", "", db);
    expect(resolved).toBeNull();
  });
});
