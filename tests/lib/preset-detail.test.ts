import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { DatabaseSync } from "node:sqlite";
import { seedCatalog, loadDefaultCatalog } from "@/db/seed";
import { getShipDetailBySlug, listSlotCandidates } from "@/lib/catalog-queries";
import {
  buildPresetCompareSlug,
  parsePresetCompareSlug,
  buildPresetCustomizeHref,
} from "@/lib/customization";
import {
  createPreset,
  getPresetById,
  updatePreset,
  deletePreset,
} from "@/lib/presets";

let db: DatabaseSync;

beforeEach(() => {
  db = new DatabaseSync(":memory:");
  seedCatalog(db, loadDefaultCatalog());
});

afterEach(() => {
  db?.close();
});

describe("E2-S6 Preset Detail, Edit Roundtrip & Compare Slug Helpers", () => {
  it("builds and parses preset compare identifiers cleanly without colliding with ship slugs", () => {
    expect(buildPresetCompareSlug(15)).toBe("preset:15");
    expect(parsePresetCompareSlug("preset:15")).toBe(15);
    expect(parsePresetCompareSlug("preset:0")).toBeNull();
    expect(parsePresetCompareSlug("preset:-3")).toBeNull();
    expect(parsePresetCompareSlug("roks-bulgasari-bbg-01-chtvrowj")).toBeNull();
  });

  it("builds edit customize href preserving overrides and presetId and updates/deletes cleanly", () => {
    const shipSlug = "roks-bulgasari-bbg-01-chtvrowj";
    const detail = getShipDetailBySlug(shipSlug, db)!;
    const unlockedMissile = detail.slots.find(
      (s) => !s.locked && s.slotCategory === "missile-battery"
    )!;
    const candidates = listSlotCandidates("missile-battery", "module", db);
    const alt1 = candidates.find((c) => c.slug !== unlockedMissile.itemSlug)!;
    const alt2 = candidates.find(
      (c) => c.slug !== unlockedMissile.itemSlug && c.slug !== alt1.slug
    )!;

    const created = createPreset(
      {
        shipSlug,
        name: "Preset Awal",
        note: "Versi 1",
        overrides: { [unlockedMissile.id]: alt1.slug },
      },
      db
    );

    const hydrated = getPresetById(created.id, db)!;
    expect(hydrated.preset.id).toBe(created.id);

    const href = buildPresetCustomizeHref(
      hydrated.ship.slug,
      hydrated.preset.id,
      hydrated.preset.overrides
    );
    expect(href).toContain(`/ships/${shipSlug}/customize`);
    expect(href).toContain(`presetId=${created.id}`);
    expect(href).toContain(`${unlockedMissile.id}%3A${alt1.slug}`);

    const updated = updatePreset(
      created.id,
      {
        name: "Preset Revisi",
        note: "Versi 2",
        overrides: { [unlockedMissile.id]: alt2.slug },
      },
      db
    );
    expect(updated.name).toBe("Preset Revisi");
    expect(getPresetById(created.id, db)!.preset.overrides[unlockedMissile.id]).toBe(
      alt2.slug
    );

    expect(deletePreset(created.id, db).deleted).toBe(true);
    expect(getPresetById(created.id, db)).toBeNull();
  });
});
