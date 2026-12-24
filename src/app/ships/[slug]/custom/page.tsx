import { notFound } from "next/navigation";
import { resolveCustomShipLoadout } from "@/lib/catalog-queries";
import { encodeSlotOverrides } from "@/lib/customization";
import { getPresetById } from "@/lib/presets";
import { CustomShipClient } from "@/components/CustomShipClient";

export const dynamic = "force-dynamic";

export default async function CustomShipStatsPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ slots?: string; presetId?: string }>;
}) {
  const { slug } = await params;
  const { slots: slotsParam, presetId: presetIdParam } = await searchParams;

  const resolved = resolveCustomShipLoadout(slug, slotsParam);
  if (!resolved) {
    notFound();
  }

  const encodedSlots = encodeSlotOverrides(resolved.appliedOverrides);
  const parsedPresetId = presetIdParam ? Number(presetIdParam) : undefined;
  const presetId =
    parsedPresetId && Number.isInteger(parsedPresetId) && parsedPresetId > 0
      ? parsedPresetId
      : undefined;

  const existingPreset = presetId ? getPresetById(presetId) : null;
  const matchingPreset =
    existingPreset && existingPreset.ship.slug === slug ? existingPreset : null;

  return (
    <CustomShipClient
      ship={resolved.ship}
      slots={resolved.slots}
      combatStats={resolved.combatStats}
      encodedSlots={encodedSlots}
      appliedOverrides={resolved.appliedOverrides}
      presetId={matchingPreset?.preset.id}
      initialPresetName={matchingPreset?.preset.name ?? ""}
      initialPresetNote={matchingPreset?.preset.note ?? ""}
    />
  );
}
