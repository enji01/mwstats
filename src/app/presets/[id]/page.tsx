import { notFound } from "next/navigation";
import { getPresetById } from "@/lib/presets";
import { PresetDetailClient } from "@/components/PresetDetailClient";

export const dynamic = "force-dynamic";

export default async function PresetDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ updated?: string }>;
}) {
  const { id } = await params;
  const { updated } = await searchParams;

  const parsedId = Number(id);
  const detail = getPresetById(parsedId);
  if (!detail) {
    notFound();
  }

  return (
    <PresetDetailClient
      preset={detail.preset}
      ship={detail.ship}
      slots={detail.slots}
      combatStats={detail.combatStats}
      wasUpdated={updated === "1"}
    />
  );
}
