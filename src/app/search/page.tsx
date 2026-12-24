import Link from "next/link";
import { searchCatalog } from "@/lib/catalog-queries";
import { CatalogCard, type CatalogCardItem } from "@/components/CatalogCard";
import { getSlotCategoryLabel } from "@/lib/combat-stats";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const results = searchCatalog(q);

  const shipCards: CatalogCardItem[] = results.ships.map((s) => ({
    slug: s.slug,
    name: s.name,
    type: s.type,
    rarity: s.rarity,
    tier: s.tier,
    country: s.country,
    imagePath: s.imagePath,
    href: `/ships/${s.slug}`,
    compareKind: "ship",
  }));

  const moduleCards: CatalogCardItem[] = results.modules.map((m) => ({
    slug: m.slug,
    name: m.name,
    type: m.subcategory || getSlotCategoryLabel(m.category),
    rarity: m.rarity,
    tier: m.tier,
    country: m.country,
    imagePath: m.imagePath,
    href: `/modules/${m.category}/${m.slug}`,
    compareKind: "module",
  }));

  const aircraftCards: CatalogCardItem[] = results.aircraft.map((a) => ({
    slug: a.slug,
    name: a.name,
    type: getSlotCategoryLabel(a.category),
    rarity: a.rarity,
    tier: a.tier,
    country: a.country,
    imagePath: a.imagePath,
    href: `/aircraft/${a.category}/${a.slug}`,
    compareKind: "aircraft",
  }));

  const uuvCards: CatalogCardItem[] = results.uuvs.map((u) => ({
    slug: u.slug,
    name: u.name,
    type: u.type,
    rarity: u.rarity,
    tier: u.tier,
    country: u.country,
    imagePath: u.imagePath,
    href: `/uuvs/${u.slug}`,
    compareKind: "uuv",
  }));

  const groups = [
    { label: "Ships", items: shipCards },
    { label: "Modules", items: moduleCards },
    { label: "Aircraft", items: aircraftCards },
    { label: "Unmanned Vessels", items: uuvCards },
  ].filter((g) => g.items.length > 0);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-50 sm:text-3xl">
            Search{results.query ? `: "${results.query}"` : ""}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Ditemukan {results.total} unit di seluruh katalog lokal.
          </p>
        </div>
        <Link
          href="/ships"
          className="rounded-lg border border-naval-border bg-naval-surface px-4 py-2 text-sm font-medium text-slate-200 hover:border-blue-500"
        >
          Kembali ke Ships
        </Link>
      </div>

      {!results.query ? (
        <div className="rounded-xl border border-naval-border bg-naval-surface p-8 text-center text-sm text-slate-300">
          Ketik nama kapal, modul, aircraft, atau unmanned vessel pada kotak Search di sidebar.
        </div>
      ) : groups.length === 0 ? (
        <div className="rounded-xl border border-naval-border bg-naval-surface p-8 text-center text-sm text-slate-300">
          Tidak ada unit yang cocok dengan kata kunci &ldquo;{results.query}&rdquo;.
        </div>
      ) : (
        groups.map((group) => (
          <section key={group.label} className="space-y-4">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-bold text-slate-100">{group.label}</h2>
              <span className="tabular-nums rounded-full border border-naval-border bg-naval-surface px-2.5 py-0.5 text-xs font-semibold text-slate-300">
                {group.items.length}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {group.items.map((item) => (
                <CatalogCard key={`${item.compareKind}-${item.slug}`} item={item} />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
