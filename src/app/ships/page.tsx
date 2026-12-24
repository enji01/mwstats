import { listShips } from "@/lib/catalog-queries";
import { ShipsCatalogClient } from "@/components/ShipsCatalogClient";

export const dynamic = "force-dynamic";

export default function ShipsPage() {
  const ships = listShips();
  return <ShipsCatalogClient ships={ships} />;
}
