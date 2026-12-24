"use client";

import { CatalogGridClient } from "./CatalogGridClient";
import type { ShipSummary } from "@/lib/catalog-queries";

interface ShipsCatalogClientProps {
  ships: ShipSummary[];
}

export function ShipsCatalogClient({ ships }: ShipsCatalogClientProps) {
  const items = ships.map((ship) => ({
    slug: ship.slug,
    name: ship.name,
    type: ship.type,
    rarity: ship.rarity,
    tier: ship.tier,
    country: ship.country,
    imagePath: ship.imagePath,
    href: `/ships/${ship.slug}`,
    compareKind: "ship" as const,
  }));

  return (
    <CatalogGridClient
      title="Ships"
      items={items}
      subtitleTag="Dataset: Modern Warships v0.110.2"
    />
  );
}
