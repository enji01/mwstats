export type SlotItemKind = "module" | "aircraft" | "uuv";

export interface ResolvedSlot {
  id: number;
  slotOrder: number;
  slotCategory: string;
  itemKind: SlotItemKind;
  count: number;
  locked: boolean;
  itemSlug: string;
  itemName: string;
  itemRarity: string;
  imagePath: string;
  dpmBase: number;
  dpmMax: number;
  burstBase: number;
  burstMax: number;
  canTargetSurface: boolean;
  canTargetAir: boolean;
  canTargetUnderwater: boolean;
  dpmSurfaceBase?: number;
  dpmSurfaceMax?: number;
  dpmAirBase?: number;
  dpmAirMax?: number;
  dpmUnderwaterBase?: number;
  dpmUnderwaterMax?: number;
  burstSurfaceBase?: number;
  burstSurfaceMax?: number;
  burstAirBase?: number;
  burstAirMax?: number;
  burstUnderwaterBase?: number;
  burstUnderwaterMax?: number;
}

export interface DamageBreakdown {
  total: number;
  surface: number;
  air: number;
  underwater: number;
}

export interface ShipCombatStats {
  dpm: {
    base: DamageBreakdown;
    upgraded: DamageBreakdown;
  };
  burst: {
    base: DamageBreakdown;
    upgraded: DamageBreakdown;
  };
}

function emptyBreakdown(): DamageBreakdown {
  return { total: 0, surface: 0, air: 0, underwater: 0 };
}

/**
 * Menghitung akumulasi Maximum Potential DPM dan Burst Damage kapal
 * pada kondisi Sebelum Upgrade (Base) dan Sesudah Upgrade (Upgraded)
 * sesuai RULE-02 (Sum(Jumlah Slot * Stat Senjata) seluruh slot terpasang).
 */
export function calculateShipCombatStats(slots: ResolvedSlot[]): ShipCombatStats {
  const dpmBase = emptyBreakdown();
  const dpmUpgraded = emptyBreakdown();
  const burstBase = emptyBreakdown();
  const burstUpgraded = emptyBreakdown();

  for (const slot of slots) {
    const c = Math.max(0, slot.count || 0);
    if (c === 0) continue;

    if (slot.itemKind === "module") {
      const slotDpmBase = c * (slot.dpmBase || 0);
      const slotDpmMax = c * (slot.dpmMax || 0);
      const slotBurstBase = c * (slot.burstBase || 0);
      const slotBurstMax = c * (slot.burstMax || 0);

      dpmBase.total += slotDpmBase;
      dpmUpgraded.total += slotDpmMax;
      burstBase.total += slotBurstBase;
      burstUpgraded.total += slotBurstMax;

      if (slot.canTargetSurface) {
        dpmBase.surface += slotDpmBase;
        dpmUpgraded.surface += slotDpmMax;
        burstBase.surface += slotBurstBase;
        burstUpgraded.surface += slotBurstMax;
      }
      if (slot.canTargetAir) {
        dpmBase.air += slotDpmBase;
        dpmUpgraded.air += slotDpmMax;
        burstBase.air += slotBurstBase;
        burstUpgraded.air += slotBurstMax;
      }
      if (slot.canTargetUnderwater) {
        dpmBase.underwater += slotDpmBase;
        dpmUpgraded.underwater += slotDpmMax;
        burstBase.underwater += slotBurstBase;
        burstUpgraded.underwater += slotBurstMax;
      }
      continue;
    }

    // Aircraft & UUV carry explicit per-target breakdowns
    dpmBase.total += c * (slot.dpmBase || 0);
    dpmUpgraded.total += c * (slot.dpmMax || 0);
    dpmBase.surface += c * (slot.dpmSurfaceBase || 0);
    dpmUpgraded.surface += c * (slot.dpmSurfaceMax || 0);
    dpmBase.air += c * (slot.dpmAirBase || 0);
    dpmUpgraded.air += c * (slot.dpmAirMax || 0);
    dpmBase.underwater += c * (slot.dpmUnderwaterBase || 0);
    dpmUpgraded.underwater += c * (slot.dpmUnderwaterMax || 0);

    burstBase.total += c * (slot.burstBase || 0);
    burstUpgraded.total += c * (slot.burstMax || 0);
    burstBase.surface += c * (slot.burstSurfaceBase || 0);
    burstUpgraded.surface += c * (slot.burstSurfaceMax || 0);
    burstBase.air += c * (slot.burstAirBase || 0);
    burstUpgraded.air += c * (slot.burstAirMax || 0);
    burstBase.underwater += c * (slot.burstUnderwaterBase || 0);
    burstUpgraded.underwater += c * (slot.burstUnderwaterMax || 0);
  }

  return {
    dpm: { base: dpmBase, upgraded: dpmUpgraded },
    burst: { base: burstBase, upgraded: burstUpgraded },
  };
}

export function formatStatNumber(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return "0";
  const fixed = decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));
  const [intPart, decPart] = fixed.split(".");
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return decPart !== undefined ? `${grouped}.${decPart}` : grouped;
}

const SLOT_CATEGORY_LABELS: Record<string, string> = {
  "missile-battery": "Missile battery",
  cannon: "Cannon",
  "grenade-launcher": "Grenade launcher",
  torpedo: "Torpedo launcher",
  autocannon: "Autocannon",
  "air-defence": "Air defense",
  helicopter: "Helicopter",
  fighter: "Fighter",
  "strike-fighter": "Strike fighter",
  drone: "Drone",
  bomber: "Bomber",
  uuv: "Unmanned Vessel",
};

export function getSlotCategoryLabel(category: string): string {
  return SLOT_CATEGORY_LABELS[category] ?? category;
}

export function getItemHref(slot: Pick<ResolvedSlot, "itemKind" | "slotCategory" | "itemSlug">): string {
  if (slot.itemKind === "module") {
    return `/modules/${slot.slotCategory}/${slot.itemSlug}`;
  }
  if (slot.itemKind === "aircraft") {
    return `/aircraft/${slot.slotCategory}/${slot.itemSlug}`;
  }
  return `/uuvs/${slot.itemSlug}`;
}
