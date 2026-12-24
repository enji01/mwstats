import { notFound } from "next/navigation";
import { getUuvDetailBySlug } from "@/lib/catalog-queries";
import { UuvDetailView } from "@/components/UuvDetailView";

export const dynamic = "force-dynamic";

export default async function UuvDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = getUuvDetailBySlug(slug);
  if (!item) notFound();

  return <UuvDetailView item={item} />;
}
