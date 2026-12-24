import { notFound } from "next/navigation";
import { getShipDetailBySlug, listSlotCandidates } from "@/lib/catalog-queries";
import { decodeSlotOverrides, type SlotCandidateItem } from "@/lib/customization";
import { ShipCustomizeClient } from "@/components/ShipCustomizeClient";

export const dynamic = "force-dynamic";

export default async function ShipCustomizePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ slots?: string; presetId?: string }>;
}) {
  const { slug } = await params;
  const { slots: slotsParam, presetId: presetIdParam } = await searchParams;
  const detail = getShipDetailBySlug(slug);
  if (!detail) notFound();

  const candidatesByKey: Record<string, SlotCandidateItem[]> = {};
  for (const slot of detail.slots) {
    if (slot.locked) continue;
    const key = `${slot.itemKind}:${slot.slotCategory}`;
    if (!candidatesByKey[key]) {
      candidatesByKey[key] = listSlotCandidates(slot.slotCategory, slot.itemKind);
    }
  }

  const initialOverrides = decodeSlotOverrides(slotsParam);
  const presetId = presetIdParam ? Number(presetIdParam) : undefined;

  return (
    <ShipCustomizeClient
      ship={detail.ship}
      defaultSlots={detail.slots}
      candidatesByKey={candidatesByKey}
      initialOverrides={initialOverrides}
      presetId={Number.isInteger(presetId) ? presetId : undefined}
    />
  );
}
