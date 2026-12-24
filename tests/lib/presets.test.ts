import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { DatabaseSync } from "node:sqlite";
import { seedCatalog, loadDefaultCatalog } from "@/db/seed";
import { getShipDetailBySlug, listSlotCandidates } from "@/lib/catalog-queries";
import {
  createPreset,
  listPresets,
  getPresetById,
  updatePreset,
  deletePreset,
  PresetValidationError,
} from "@/lib/presets";

let db: DatabaseSync;

beforeEach(() => {
  db = new DatabaseSync(":memory:");
  seedCatalog(db, loadDefaultCatalog());
});

afterEach(() => {
  db?.close();
});

describe("E2-S5 Preset CRUD & Validation Rules", () => {
  it("creates, lists, hydrates, updates, and deletes a preset with recalculated DPM & Burst", () => {
    const shipSlug = "roks-bulgasari-bbg-01-chtvrowj";
    const detail = getShipDetailBySlug(shipSlug, db)!;
    const unlockedMissile = detail.slots.find(
      (s) => !s.locked && s.slotCategory === "missile-battery"
    )!;
    const candidates = listSlotCandidates("missile-battery", "module", db);
    const replacement = candidates.find((c) => c.slug !== unlockedMissile.itemSlug)!;

    const created = createPreset(
      {
        shipSlug,
        name: "  Build Burst Bulgasari  ",
        note: "Fokus spam missile",
        overrides: { [unlockedMissile.id]: replacement.slug },
      },
      db
    );

    expect(created.id).toBeGreaterThan(0);
    expect(created.name).toBe("Build Burst Bulgasari");
    expect(created.note).toBe("Fokus spam missile");
    expect(created.shipSlug).toBe(shipSlug);

    const all = listPresets(db);
    expect(all).toHaveLength(1);
    expect(all[0].id).toBe(created.id);
    expect(all[0].dpmBaseTotal).toBeGreaterThan(0);
    expect(all[0].burstBaseTotal).toBeGreaterThan(0);

    const hydrated = getPresetById(created.id, db);
    expect(hydrated).not.toBeNull();
    expect(
      hydrated!.slots.find((s) => s.id === unlockedMissile.id)?.itemSlug
    ).toBe(replacement.slug);

    const updated = updatePreset(
      created.id,
      {
        name: "Build Burst v2",
        note: "",
        overrides: { [unlockedMissile.id]: unlockedMissile.itemSlug },
      },
      db
    );
    expect(updated.name).toBe("Build Burst v2");
    expect(updated.note).toBe("");

    const del = deletePreset(created.id, db);
    expect(del.deleted).toBe(true);
    expect(getPresetById(created.id, db)).toBeNull();
    expect(listPresets(db)).toHaveLength(0);
  });

  it("rejects empty name, LOCKED slot overrides, and cross-category items", () => {
    const shipSlug = "roks-bulgasari-bbg-01-chtvrowj";
    const detail = getShipDetailBySlug(shipSlug, db)!;
    const lockedSlot = detail.slots.find((s) => s.locked)!;
    const unlockedMissile = detail.slots.find(
      (s) => !s.locked && s.slotCategory === "missile-battery"
    )!;
    const missileCandidates = listSlotCandidates("missile-battery", "module", db);
    const cannonCandidates = listSlotCandidates("cannon", "module", db);

    expect(() =>
      createPreset(
        { shipSlug, name: "   ", note: "", overrides: {} },
        db
      )
    ).toThrowError(PresetValidationError);

    expect(() =>
      createPreset(
        {
          shipSlug,
          name: "Hack Locked Slot",
          note: "",
          overrides: { [lockedSlot.id]: missileCandidates[0].slug },
        },
        db
      )
    ).toThrowError(PresetValidationError);

    expect(() =>
      createPreset(
        {
          shipSlug,
          name: "Hack Wrong Category",
          note: "",
          overrides: { [unlockedMissile.id]: cannonCandidates[0].slug },
        },
        db
      )
    ).toThrowError(PresetValidationError);

    expect(listPresets(db)).toHaveLength(0);
  });
});
