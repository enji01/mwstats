import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { DatabaseSync } from "node:sqlite";
import { seedCatalog, loadDefaultCatalog } from "@/db/seed";
import { getShipDetailBySlug, listSlotCandidates, listShips } from "@/lib/catalog-queries";
import { createPreset } from "@/lib/presets";
import { buildPresetCompareSlug } from "@/lib/customization";
import { applyCompareToggle, type CompareTrayItem } from "@/lib/compare-tray";
import { resolveCompareItems } from "@/lib/compare-data";

let db: DatabaseSync;

beforeEach(() => {
  db = new DatabaseSync(":memory:");
  seedCatalog(db, loadDefaultCatalog());
});

afterEach(() => {
  db?.close();
});

describe("E3-S1 Compare Tray Rules & Multi-Column Resolver", () => {
  it("enforces max 3 items, same-category replacement, and removal in compare tray", () => {
    let items: CompareTrayItem[] = [];

    const r1 = applyCompareToggle(items, { slug: "ship-1", name: "Ship 1", kind: "ship" });
    expect(r1.limitReached).toBe(false);
    items = r1.items;

    const r2 = applyCompareToggle(items, { slug: "ship-2", name: "Ship 2", kind: "ship" });
    items = r2.items;

    const r3 = applyCompareToggle(items, { slug: "ship-3", name: "Ship 3", kind: "ship" });
    items = r3.items;
    expect(items).toHaveLength(3);

    // 4th item rejected at limit 3
    const r4 = applyCompareToggle(items, { slug: "ship-4", name: "Ship 4", kind: "ship" });
    expect(r4.limitReached).toBe(true);
    expect(r4.items).toHaveLength(3);

    // Toggling existing removes it
    const rRemove = applyCompareToggle(items, { slug: "ship-2", name: "Ship 2", kind: "ship" });
    expect(rRemove.limitReached).toBe(false);
    expect(rRemove.items.map((x) => x.slug)).toEqual(["ship-1", "ship-3"]);

    // Switching category resets tray to new kind
    const rSwitch = applyCompareToggle(items, { slug: "mod-1", name: "Mod 1", kind: "module" });
    expect(rSwitch.limitReached).toBe(false);
    expect(rSwitch.items).toEqual([{ slug: "mod-1", name: "Mod 1", kind: "module" }]);
  });

  it("resolves default Ship alongside its saved Preset and enforces max 3 columns on server", () => {
    const shipSlug = "roks-bulgasari-bbg-01-chtvrowj";
    const detail = getShipDetailBySlug(shipSlug, db)!;
    const unlockedMissile = detail.slots.find(
      (s) => !s.locked && s.slotCategory === "missile-battery"
    )!;
    const candidates = listSlotCandidates("missile-battery", "module", db);
    const replacement = candidates.find(
      (c) => c.slug !== unlockedMissile.itemSlug && c.dpmMax !== unlockedMissile.dpmMax
    )!;

    const preset = createPreset(
      {
        shipSlug,
        name: "Bulgasari Custom Compare",
        note: "Custom missile",
        overrides: { [unlockedMissile.id]: replacement.slug },
      },
      db
    );

    const otherShips = listShips(db).filter((s) => s.slug !== shipSlug).slice(0, 2);
    const res = resolveCompareItems(
      "ship",
      [shipSlug, buildPresetCompareSlug(preset.id), otherShips[0].slug, otherShips[1].slug],
      db
    );

    expect(res.kind).toBe("ship");
    if (res.kind !== "ship") throw new Error("Expected ship compare result");
    expect(res.columns).toHaveLength(3);
    expect(res.columns[0].isPreset).toBe(false);
    expect(res.columns[1].isPreset).toBe(true);
    expect(res.columns[1].presetName).toBe("Bulgasari Custom Compare");
    expect(res.columns[1].combatStats.dpm.upgraded.total).not.toBe(
      res.columns[0].combatStats.dpm.upgraded.total
    );
  });

  it("resolves modules, aircraft, and uuvs comparison columns cleanly", () => {
    const mods = listSlotCandidates("missile-battery", "module", db).slice(0, 2);
    const modRes = resolveCompareItems("module", mods.map((m) => m.slug), db);
    expect(modRes.kind).toBe("module");
    expect(modRes.columns).toHaveLength(2);

    const helis = listSlotCandidates("helicopter", "aircraft", db).slice(0, 2);
    const airRes = resolveCompareItems("aircraft", helis.map((a) => a.slug), db);
    expect(airRes.kind).toBe("aircraft");
    expect(airRes.columns).toHaveLength(2);

    const uuvs = listSlotCandidates("uuv", "uuv", db).slice(0, 2);
    const uuvRes = resolveCompareItems("uuv", uuvs.map((u) => u.slug), db);
    expect(uuvRes.kind).toBe("uuv");
    expect(uuvRes.columns).toHaveLength(2);
  });
});
