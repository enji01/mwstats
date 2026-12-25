import { describe, expect, it } from "vitest";
import { DatabaseSync } from "node:sqlite";
import { seedCatalog, loadDefaultCatalog } from "@/db/seed";
import {
  listShips,
  NAV_MODULE_CATEGORIES,
  NAV_AIRCRAFT_CATEGORIES,
  getRarityColor,
} from "@/lib/catalog-queries";

describe("E1-S2 Ships Catalog Queries & Navigation Constants", () => {
  it("lists all 257 ships ordered cleanly with local asset image paths", () => {
    const sqlite = new DatabaseSync(":memory:");
    seedCatalog(sqlite, loadDefaultCatalog());

    const ships = listShips(sqlite);
    expect(ships.length).toBe(257);
    expect(ships[0].name).toBe("ROKS BULGASARI (BBG-01)");
    expect(ships[0]).toMatchObject({
      slug: expect.any(String),
      name: expect.any(String),
      type: expect.any(String),
      rarity: expect.any(String),
      tier: expect.any(String),
      imagePath: expect.stringMatching(/^\/assets\/ships\//),
    });
  });

  it("exposes exact 6 module categories, 5 aircraft categories, and rarity tokens", () => {
    expect(NAV_MODULE_CATEGORIES.map((c) => c.slug)).toEqual([
      "missile-battery",
      "cannon",
      "grenade-launcher",
      "torpedo",
      "autocannon",
      "air-defence",
    ]);
    expect(NAV_AIRCRAFT_CATEGORIES.map((c) => c.slug)).toEqual([
      "helicopter",
      "fighter",
      "strike-fighter",
      "drone",
      "bomber",
    ]);
    expect(getRarityColor("Legendary")).toBe("#a855f7");
    expect(getRarityColor("Epic")).toBe("#f97316");
    expect(getRarityColor("Rare")).toBe("#3b82f6");
  });
});
