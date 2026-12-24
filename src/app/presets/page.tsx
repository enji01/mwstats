import { listPresets } from "@/lib/presets";
import { PresetsListClient } from "@/components/PresetsListClient";

export const dynamic = "force-dynamic";

export default async function PresetsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { saved } = await searchParams;
  const presets = listPresets();
  const parsedSaved = saved ? Number(saved) : undefined;
  const savedPresetId =
    parsedSaved && Number.isInteger(parsedSaved) && parsedSaved > 0
      ? parsedSaved
      : undefined;

  return <PresetsListClient presets={presets} savedPresetId={savedPresetId} />;
}
