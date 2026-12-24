import { resolveCompareItems } from "@/lib/compare-data";
import { CompareClient } from "@/components/CompareClient";
import type { CompareKind } from "@/lib/compare-tray";

export const dynamic = "force-dynamic";

function normalizeKind(raw: string | undefined): CompareKind {
  if (raw === "module" || raw === "aircraft" || raw === "uuv") return raw;
  return "ship";
}

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string; items?: string }>;
}) {
  const { kind: rawKind, items: rawItems } = await searchParams;
  const kind = normalizeKind(rawKind);
  const slugs = rawItems
    ? rawItems
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const result = resolveCompareItems(kind, slugs);

  return <CompareClient result={result} hasQueryItems={slugs.length > 0} />;
}
