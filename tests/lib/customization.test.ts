import { describe, expect, it } from "vitest";
import { DatabaseSync } from "node:sqlite";
import { seedCatalog, loadDefaultCatalog } from "@/db/seed";
import {
  isTierCompatible,
  encodeSlotOverrides,
  decodeSlotOverrides,
  validateSlotOverrides,
  type SlotCandidateItem,
} from "@/lib/customization";
import { getShipDetailBySlug, listSlotCandidates } from "@/lib/catalog-queries";

describe("E2-S3 Ship Weapon Customization Rules", () => {
  it("enforces tier compatibility rules and slot query encoding/decoding", () => {
    expect(isTierCompatible("I", "III")).toBe(true);
    expect(isTierCompatible("III", "III")).toBe(true);
    expect(isTierCompatible("III", "II")).toBe(false);
    expect(isTierCompatible("II", "I")).toBe(false);

    const encoded = encodeSlotOverrides({ 12: "lrashm-3ufwf8kh", 15: "sea-ram-187mqk8c" });
    expect(decodeSlotOverrides(encoded)).toEqual({
      12: "lrashm-3ufwf8kh",
      15: "sea-ram-187mqk8c",
    });
    expect(decodeSlotOverrides("invalid")).toEqual({});
  });

  it("rejects modifying LOCKED slots and incompatible item categories", () => {
    const sqlite = new DatabaseSync(":memory:");
    seedCatalog(sqlite, loadDefaultCatalog());
    const detail = getShipDetailBySlug("roks-bulgasari-bbg-01-chtvrowj", sqlite)!;

    const lockedSlot = detail.slots.find((s) => s.locked)!;
    const unlockedMissileSlot = detail.slots.find(
      (s) => !s.locked && s.slotCategory === "missile-battery"
    )!;

    const missileCandidates = listSlotCandidates("missile-battery", "module", sqlite);
    expect(missileCandidates.length).toBeGreaterThan(10);
    expect(missileCandidates.some((c) => c.slug === "3m22-zircon-cc465srl")).toBe(false);
    expect(missileCandidates.some((c) => c.slug === "3m22-zircon-1chft8te")).toBe(true);

    const cannonCandidates = listSlotCandidates("cannon", "module", sqlite);
    expect(cannonCandidates.some((c) => c.slug === "k-406l50-406-mm-ct239q3l")).toBe(false);
    const lrashm = missileCandidates.find((c) => c.slug === "lrashm-3ufwf8kh")!;

    const candidateLookup = new Map<string, SlotCandidateItem>();
    for (const c of missileCandidates) candidateLookup.set(c.slug, c);

    // Attempt to override a LOCKED slot -> rejected
    const lockedRes = validateSlotOverrides(
      detail.slots,
      { [lockedSlot.id]: lrashm.slug },
      candidateLookup
    );
    expect(lockedRes.valid).toBe(false);
    expect(lockedRes.errors[0]).toMatch(/LOCKED/);

    // Attempt to put a missile into a torpedo slot -> rejected
    const unlockedTorpedo = detail.slots.find((s) => !s.locked && s.slotCategory === "torpedo")!;
    const mismatchRes = validateSlotOverrides(
      detail.slots,
      { [unlockedTorpedo.id]: lrashm.slug },
      candidateLookup
    );
    expect(mismatchRes.valid).toBe(false);

    // Valid override on unlocked missile slot -> accepted
    const validRes = validateSlotOverrides(
      detail.slots,
      { [unlockedMissileSlot.id]: lrashm.slug },
      candidateLookup
    );
    expect(validRes.valid).toBe(true);
    expect(validRes.sanitized[unlockedMissileSlot.id]).toBe(lrashm.slug);
  });
});
