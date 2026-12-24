import { notFound } from "next/navigation";
import { listAircraftByCategory } from "@/lib/catalog-queries";
import { NAV_AIRCRAFT_CATEGORIES } from "@/lib/nav-config";
import { CatalogGridClient } from "@/components/CatalogGridClient";

export const dynamic = "force-dynamic";

export default async function AircraftCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const catMeta = NAV_AIRCRAFT_CATEGORIES.find((c) => c.slug === category);
  if (!catMeta) notFound();

  const list = listAircraftByCategory(category);
  const items = list.map((a) => ({
    slug: a.slug,
    name: a.name,
    type: catMeta.label,
    rarity: a.rarity,
    tier: a.tier,
    country: a.country,
    imagePath: a.imagePath,
    href: `/aircraft/${a.category}/${a.slug}`,
    compareKind: "aircraft" as const,
  }));

  return <CatalogGridClient title={catMeta.label} items={items} />;
}
