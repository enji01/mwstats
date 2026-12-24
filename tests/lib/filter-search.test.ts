import { describe, expect, it } from "vitest";
import { DatabaseSync } from "node:sqlite";
import { seedCatalog, loadDefaultCatalog } from "@/db/seed";
import { filterCatalogItems, extractFilterOptions } from "@/lib/filter-catalog";
import { searchCatalog } from "@/lib/catalog-queries";

describe("E2-S2 Filter Drawer Helper & Global Search", () => {
  it("filters catalog items by tier, rarity, type, and country accurately", () => {
    const items = [
      { slug: "a", name: "Alpha", type: "Battleship", rarity: "Legendary", tier: "III", country: "USA" },
      { slug: "b", name: "Bravo", type: "Destroyer", rarity: "Epic", tier: "III", country: "Russia" },
      { slug: "c", name: "Charlie", type: "Frigate", rarity: "Rare", tier: "II", country: "USA" },
    ];

    const opts = extractFilterOptions(items);
    expect(opts.tiers).toEqual(["III", "II"]);
    expect(opts.rarities).toEqual(["Legendary", "Epic", "Rare"]);
    expect(opts.countries).toEqual(["Russia", "USA"]);

    expect(
      filterCatalogItems(items, { tiers: ["III"], rarities: ["Legendary"], types: [], countries: [], query: "" })
    ).toHaveLength(1);

    expect(
      filterCatalogItems(items, { tiers: [], rarities: [], types: [], countries: ["USA"], query: "char" })
    ).toHaveLength(1);
  });

  it("searches across ships, modules, aircraft, and uuvs in SQLite", () => {
    const sqlite = new DatabaseSync(":memory:");
    seedCatalog(sqlite, loadDefaultCatalog());

    const shipHits = searchCatalog("Bulgasari", sqlite);
    expect(shipHits.ships.some((s) => s.slug === "roks-bulgasari-bbg-01-chtvrowj")).toBe(true);

    const archerHits = searchCatalog("Sea Archer", sqlite);
    expect(archerHits.uuvs.some((u) => u.slug === "sea-archer-b5246zui")).toBe(true);

    const emptyHits = searchCatalog("   ", sqlite);
    expect(emptyHits.total).toBe(0);
  });
});
