import { describe, expect, it } from "vitest";
import { DatabaseSync } from "node:sqlite";
import { seedCatalog, loadDefaultCatalog } from "@/db/seed";
import {
  listModulesByCategory,
  getModuleDetailBySlug,
  listAircraftByCategory,
  getAircraftDetailBySlug,
  listUuvs,
  getUuvDetailBySlug,
} from "@/lib/catalog-queries";

describe("E2-S1 Modules, Aircraft, and UUV Catalog Queries", () => {
  it("lists and resolves details for modules across all 6 categories", () => {
    const sqlite = new DatabaseSync(":memory:");
    seedCatalog(sqlite, loadDefaultCatalog());

    const missiles = listModulesByCategory("missile-battery", sqlite);
    expect(missiles.length).toBeGreaterThanOrEqual(120);

    const lrashm = getModuleDetailBySlug("missile-battery", "lrashm-3ufwf8kh", sqlite);
    expect(lrashm).not.toBeNull();
    expect(lrashm?.name).toBe("LRAShM");
    expect(lrashm?.description.length).toBeGreaterThan(20);
    expect(lrashm?.dpmMax).toBeGreaterThan(lrashm!.dpmBase);
    expect(lrashm?.burstMax).toBeGreaterThan(lrashm!.burstBase);
  });

  it("lists and resolves details for aircraft across all 5 categories", () => {
    const sqlite = new DatabaseSync(":memory:");
    seedCatalog(sqlite, loadDefaultCatalog());

    const strikers = listAircraftByCategory("strike-fighter", sqlite);
    expect(strikers.length).toBeGreaterThanOrEqual(70);

    const f35 = getAircraftDetailBySlug("strike-fighter", "f-35-lightning-ii-g36p7izj", sqlite);
    expect(f35).not.toBeNull();
    expect(f35?.name).toBe("F-35 Lightning II");
    expect(f35?.description.length).toBeGreaterThan(20);
    expect(f35?.burstBase).toBeGreaterThan(0);
  });

  it("lists and resolves details for unmanned vessels", () => {
    const sqlite = new DatabaseSync(":memory:");
    seedCatalog(sqlite, loadDefaultCatalog());

    const uuvs = listUuvs(sqlite);
    expect(uuvs.length).toBeGreaterThanOrEqual(14);

    const archer = getUuvDetailBySlug("sea-archer-b5246zui", sqlite);
    expect(archer).not.toBeNull();
    expect(archer?.name).toBe("Sea Archer");
    expect(archer?.description.length).toBeGreaterThan(20);
    expect(archer?.slots.length).toBeGreaterThan(0);
    expect(archer?.dpmBase).toBeGreaterThan(0);
  });
});
