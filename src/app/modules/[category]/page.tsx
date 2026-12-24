import { notFound } from "next/navigation";
import { listModulesByCategory } from "@/lib/catalog-queries";
import { NAV_MODULE_CATEGORIES } from "@/lib/nav-config";
import { CatalogGridClient } from "@/components/CatalogGridClient";

export const dynamic = "force-dynamic";

export default async function ModulesCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const catMeta = NAV_MODULE_CATEGORIES.find((c) => c.slug === category);
  if (!catMeta) notFound();

  const modules = listModulesByCategory(category);
  const items = modules.map((m) => ({
    slug: m.slug,
    name: m.name,
    type: m.subcategory || catMeta.label,
    rarity: m.rarity,
    tier: m.tier,
    country: m.country,
    imagePath: m.imagePath,
    href: `/modules/${m.category}/${m.slug}`,
    compareKind: "module" as const,
  }));

  return <CatalogGridClient title={catMeta.label} items={items} />;
}
