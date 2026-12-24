import type { ResolvedSlot, SlotItemKind } from "./combat-stats";

export interface SlotCandidateItem {
  slug: string;
  name: string;
  category: string;
  itemKind: SlotItemKind;
  rarity: string;
  tier: string;
  target: string;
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

const TIER_RANK: Record<string, number> = {
  I: 1,
  II: 2,
  III: 3,
};

export function isTierCompatible(itemTier: string, shipTier: string): boolean {
  const itemRank = TIER_RANK[itemTier.trim().toUpperCase()] ?? 3;
  const shipRank = TIER_RANK[shipTier.trim().toUpperCase()] ?? 3;
  return itemRank <= shipRank;
}

export function encodeSlotOverrides(overrides: Record<number, string>): string {
  return Object.entries(overrides)
    .filter(([, slug]) => Boolean(slug))
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([slotId, slug]) => `${slotId}:${slug}`)
    .join(",");
}

export function buildPresetCompareSlug(presetId: number): string {
  return `preset:${presetId}`;
}

export function parsePresetCompareSlug(slug: string): number | null {
  if (!slug.startsWith("preset:")) return null;
  const parsed = Number(slug.slice("preset:".length));
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export function buildPresetCustomizeHref(
  shipSlug: string,
  presetId: number,
  overrides: Record<number, string>
): string {
  const params = new URLSearchParams();
  const encoded = encodeSlotOverrides(overrides);
  if (encoded) params.set("slots", encoded);
  params.set("presetId", String(presetId));
  return `/ships/${shipSlug}/customize?${params.toString()}`;
}

export function decodeSlotOverrides(raw: string | undefined | null): Record<number, string> {
  if (!raw || typeof raw !== "string") return {};
  const result: Record<number, string> = {};
  for (const part of raw.split(",")) {
    const idx = part.indexOf(":");
    if (idx <= 0) continue;
    const slotId = Number(part.slice(0, idx));
    const slug = part.slice(idx + 1).trim();
    if (Number.isInteger(slotId) && slotId > 0 && /^[a-z0-9-]+$/i.test(slug)) {
      result[slotId] = slug;
    }
  }
  return result;
}

export function validateSlotOverrides(
  slots: ResolvedSlot[],
  overrides: Record<number, string>,
  candidateLookup: Map<string, SlotCandidateItem>
): { valid: boolean; errors: string[]; sanitized: Record<number, string> } {
  const slotMap = new Map(slots.map((s) => [s.id, s]));
  const errors: string[] = [];
  const sanitized: Record<number, string> = {};

  for (const [rawId, itemSlug] of Object.entries(overrides)) {
    const slotId = Number(rawId);
    const slot = slotMap.get(slotId);
    if (!slot) {
      errors.push(`Slot #${slotId} tidak ditemukan pada kapal ini.`);
      continue;
    }
    if (slot.locked) {
      errors.push(`Slot #${slotId} (${slot.itemName}) berstatus LOCKED dan tidak dapat diubah.`);
      continue;
    }
    const candidate = candidateLookup.get(itemSlug);
    if (!candidate) {
      errors.push(`Item '${itemSlug}' tidak ditemukan pada katalog.`);
      continue;
    }
    if (candidate.itemKind !== slot.itemKind || candidate.category !== slot.slotCategory) {
      errors.push(
        `Item '${candidate.name}' (${candidate.category}) tidak kompatibel dengan slot '${slot.slotCategory}'.`
      );
      continue;
    }
    sanitized[slotId] = candidate.slug;
  }

  return {
    valid: errors.length === 0,
    errors,
    sanitized,
  };
}

export function applyCandidateOverridesToSlots(
  slots: ResolvedSlot[],
  overrides: Record<number, string>,
  candidateLookup: Map<string, SlotCandidateItem>
): ResolvedSlot[] {
  return slots.map((slot) => {
    if (slot.locked) return slot;
    const targetSlug = overrides[slot.id];
    if (!targetSlug || targetSlug === slot.itemSlug) return slot;
    const c = candidateLookup.get(targetSlug);
    if (!c || c.itemKind !== slot.itemKind || c.category !== slot.slotCategory) {
      return slot;
    }
    return {
      ...slot,
      itemSlug: c.slug,
      itemName: c.name,
      itemRarity: c.rarity,
      imagePath: c.imagePath,
      dpmBase: c.dpmBase,
      dpmMax: c.dpmMax,
      burstBase: c.burstBase,
      burstMax: c.burstMax,
      canTargetSurface: c.canTargetSurface,
      canTargetAir: c.canTargetAir,
      canTargetUnderwater: c.canTargetUnderwater,
      dpmSurfaceBase: c.dpmSurfaceBase,
      dpmSurfaceMax: c.dpmSurfaceMax,
      dpmAirBase: c.dpmAirBase,
      dpmAirMax: c.dpmAirMax,
      dpmUnderwaterBase: c.dpmUnderwaterBase,
      dpmUnderwaterMax: c.dpmUnderwaterMax,
      burstSurfaceBase: c.burstSurfaceBase,
      burstSurfaceMax: c.burstSurfaceMax,
      burstAirBase: c.burstAirBase,
      burstAirMax: c.burstAirMax,
      burstUnderwaterBase: c.burstUnderwaterBase,
      burstUnderwaterMax: c.burstUnderwaterMax,
    };
  });
}
