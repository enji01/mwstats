import { notFound } from "next/navigation";
import { getShipDetailBySlug } from "@/lib/catalog-queries";
import { calculateShipCombatStats } from "@/lib/combat-stats";
import { ShipDetailView } from "@/components/ShipDetailView";

export const dynamic = "force-dynamic";

export default async function ShipDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = getShipDetailBySlug(slug);
  if (!detail) {
    notFound();
  }

  const combatStats = calculateShipCombatStats(detail.slots);

  return (
    <ShipDetailView
      mode="default"
      ship={detail.ship}
      slots={detail.slots}
      combatStats={combatStats}
    />
  );
}
