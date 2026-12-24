import { notFound } from "next/navigation";
import { getAircraftDetailBySlug } from "@/lib/catalog-queries";
import { AircraftDetailView } from "@/components/AircraftDetailView";

export const dynamic = "force-dynamic";

export default async function AircraftDetailPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const item = getAircraftDetailBySlug(category, slug);
  if (!item) notFound();

  return <AircraftDetailView item={item} />;
}
