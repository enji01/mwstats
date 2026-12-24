import type { DatabaseSync } from "node:sqlite";
import {
  loadDefaultCatalog as loadDefaultCatalogImpl,
  seedCatalog as seedCatalogImpl,
  ensureSeeded as ensureSeededImpl,
} from "./seed-core.mjs";

export interface SeedShipSlot {
  slotOrder: number;
  slotCategory: string;
  itemKind: "module" | "aircraft" | "uuv";
  count: number;
  locked: boolean;
  defaultItemSlug: string;
  defaultItemName: string;
  defaultItemRarity: string;
}

export interface SeedShip {
  slug: string;
  name: string;
  description?: string;
  type: string;
  rarity: string;
  tier: string;
  country: string;
  bonus?: string;
  howToObtain?: string;
  imagePath: string;
  characteristics: Record<string, unknown>;
  shop: Record<string, unknown>;
  stats: Record<string, unknown>;
  slots: SeedShipSlot[];
}

export interface SeedModule {
  slug: string;
  name: string;
  category: string;
  subcategory?: string;
  rarity: string;
  tier: string;
  country?: string;
  controlType?: string;
  target?: string;
  canTargetSurface: boolean;
  canTargetAir: boolean;
  canTargetUnderwater: boolean;
  underwaterLaunch?: string;
  howToObtain?: string;
  imagePath: string;
  dpmBase: number;
  dpmMax: number;
  burstBase: number;
  burstMax: number;
  characteristics: Record<string, unknown>;
  shop: Record<string, unknown>;
  stats: Record<string, unknown>;
}

export interface SeedAircraft {
  slug: string;
  name: string;
  category: string;
  rarity: string;
  tier: string;
  country?: string;
  howToObtain?: string;
  imagePath: string;
  dpmBase: number;
  dpmMax: number;
  dpmSurfaceBase: number;
  dpmSurfaceMax: number;
  dpmAirBase: number;
  dpmAirMax: number;
  dpmUnderwaterBase: number;
  dpmUnderwaterMax: number;
  burstBase: number;
  burstMax: number;
  burstSurfaceBase: number;
  burstSurfaceMax: number;
  burstAirBase: number;
  burstAirMax: number;
  burstUnderwaterBase: number;
  burstUnderwaterMax: number;
  characteristics: Record<string, unknown>;
  shop: Record<string, unknown>;
  stats: Record<string, unknown>;
  weapons?: unknown[];
}

export interface SeedUuv {
  slug: string;
  name: string;
  type: string;
  rarity: string;
  tier: string;
  country?: string;
  howToObtain?: string;
  imagePath: string;
  dpmBase: number;
  dpmMax: number;
  dpmSurfaceBase: number;
  dpmSurfaceMax: number;
  dpmAirBase: number;
  dpmAirMax: number;
  dpmUnderwaterBase: number;
  dpmUnderwaterMax: number;
  burstBase: number;
  burstMax: number;
  burstSurfaceBase: number;
  burstSurfaceMax: number;
  burstAirBase: number;
  burstAirMax: number;
  burstUnderwaterBase: number;
  burstUnderwaterMax: number;
  characteristics: Record<string, unknown>;
  shop: Record<string, unknown>;
  stats: Record<string, unknown>;
  slots?: SeedShipSlot[];
}

export interface CatalogDataset {
  version: string;
  extractedAt: string;
  ships: SeedShip[];
  modules: SeedModule[];
  aircraft: SeedAircraft[];
  uuvs: SeedUuv[];
}

export function loadDefaultCatalog(): CatalogDataset {
  return loadDefaultCatalogImpl() as CatalogDataset;
}

export function seedCatalog(sqlite: DatabaseSync, dataset: CatalogDataset): void {
  seedCatalogImpl(sqlite, dataset);
}

export function ensureSeeded(sqlite: DatabaseSync, dataset?: CatalogDataset): boolean {
  return ensureSeededImpl(sqlite, dataset);
}
