import type { DatabaseSync } from "node:sqlite";
import { sqlite as defaultSqlite } from "@/db";
import { ensureSeeded } from "@/db/seed";
import {
  NAV_MODULE_CATEGORIES,
  NAV_AIRCRAFT_CATEGORIES,
  getRarityColor,
} from "./nav-config";

export { NAV_MODULE_CATEGORIES, NAV_AIRCRAFT_CATEGORIES, getRarityColor };

export interface ShipSummary {
  id: number;
  slug: string;
  name: string;
  type: string;
  rarity: string;
  tier: string;
  country: string;
  howToObtain: string;
  imagePath: string;
}

export function listShips(client: DatabaseSync = defaultSqlite): ShipSummary[] {
  ensureSeeded(client);
  const rows = client
    .prepare(
      `SELECT id, slug, name, type, rarity, tier, country, how_to_obtain, image_path
       FROM ships
       ORDER BY
         CASE tier WHEN 'III' THEN 1 WHEN 'II' THEN 2 WHEN 'I' THEN 3 ELSE 4 END,
         CASE rarity WHEN 'Legendary' THEN 1 WHEN 'Epic' THEN 2 WHEN 'Rare' THEN 3 WHEN 'Enhanced' THEN 4 ELSE 5 END,
         name ASC`
    )
    .all() as Array<{
    id: number;
    slug: string;
    name: string;
    type: string;
    rarity: string;
    tier: string;
    country: string;
    how_to_obtain: string;
    image_path: string;
  }>;

  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    type: r.type,
    rarity: r.rarity,
    tier: r.tier,
    country: r.country,
    howToObtain: r.how_to_obtain,
    imagePath: r.image_path,
  }));
}
