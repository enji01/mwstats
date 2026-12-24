import { listUuvs } from "@/lib/catalog-queries";
import { CatalogGridClient } from "@/components/CatalogGridClient";

export const dynamic = "force-dynamic";

export default function UuvsPage() {
  const list = listUuvs();
  const items = list.map((u) => ({
    slug: u.slug,
    name: u.name,
    type: u.type,
    rarity: u.rarity,
    tier: u.tier,
    country: u.country,
    imagePath: u.imagePath,
    href: `/uuvs/${u.slug}`,
    compareKind: "uuv" as const,
  }));

  return <CatalogGridClient title="Unmanned Vessels" items={items} />;
}
