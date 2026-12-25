import { NextResponse } from "next/server";
import {
  listAircraftByCategory,
  listModulesByCategory,
  listShips,
  listUuvs,
} from "@/lib/catalog-queries";
import { listPresets } from "@/lib/presets";
import { NAV_AIRCRAFT_CATEGORIES, NAV_MODULE_CATEGORIES } from "@/lib/nav-config";
import { buildPresetCompareSlug } from "@/lib/customization";

export const dynamic = "force-dynamic";

export interface ComparePickerOption {
  slug: string;
  name: string;
  subtitle: string;
  rarity: string;
  imagePath: string;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const kind = searchParams.get("kind") ?? "ship";

  if (kind === "ship") {
    const presets: ComparePickerOption[] = listPresets().map((p) => ({
      slug: buildPresetCompareSlug(p.id),
      name: `${p.name} (${p.shipName})`,
      subtitle: `Preset · Tier ${p.shipTier} · ${p.shipType}`,
      rarity: p.shipRarity,
      imagePath: p.shipImagePath,
    }));
    const ships: ComparePickerOption[] = listShips().map((s) => ({
      slug: s.slug,
      name: s.name,
      subtitle: `${s.type} · Tier ${s.tier}`,
      rarity: s.rarity,
      imagePath: s.imagePath,
    }));
    return NextResponse.json({ options: [...presets, ...ships] });
  }

  if (kind === "module") {
    const options: ComparePickerOption[] = NAV_MODULE_CATEGORIES.flatMap((cat) =>
      listModulesByCategory(cat.slug).map((m) => ({
        slug: m.slug,
        name: m.name,
        subtitle: `${cat.label} · Tier ${m.tier}`,
        rarity: m.rarity,
        imagePath: m.imagePath,
      }))
    );
    return NextResponse.json({ options });
  }

  if (kind === "aircraft") {
    const options: ComparePickerOption[] = NAV_AIRCRAFT_CATEGORIES.flatMap((cat) =>
      listAircraftByCategory(cat.slug).map((a) => ({
        slug: a.slug,
        name: a.name,
        subtitle: `${cat.label} · Tier ${a.tier}`,
        rarity: a.rarity,
        imagePath: a.imagePath,
      }))
    );
    return NextResponse.json({ options });
  }

  if (kind === "uuv") {
    const options: ComparePickerOption[] = listUuvs().map((u) => ({
      slug: u.slug,
      name: u.name,
      subtitle: `${u.type} · Tier ${u.tier}`,
      rarity: u.rarity,
      imagePath: u.imagePath,
    }));
    return NextResponse.json({ options });
  }

  return NextResponse.json({ options: [] }, { status: 400 });
}
