export interface FilterableItem {
  slug: string;
  name: string;
  type: string;
  rarity: string;
  tier: string;
  country?: string;
}

export interface CatalogFilterState {
  tiers: string[];
  rarities: string[];
  types: string[];
  countries: string[];
  query: string;
}

export interface CatalogFilterOptions {
  tiers: string[];
  rarities: string[];
  types: string[];
  countries: string[];
}

export const EMPTY_FILTER_STATE: CatalogFilterState = {
  tiers: [],
  rarities: [],
  types: [],
  countries: [],
  query: "",
};

const TIER_ORDER = ["III", "II", "I"];
const RARITY_ORDER = ["Legendary", "Epic", "Rare", "Enhanced", "Common"];

export function extractFilterOptions<T extends FilterableItem>(items: T[]): CatalogFilterOptions {
  const tierSet = new Set<string>();
  const raritySet = new Set<string>();
  const typeSet = new Set<string>();
  const countrySet = new Set<string>();

  for (const item of items) {
    if (item.tier) tierSet.add(item.tier);
    if (item.rarity) raritySet.add(item.rarity);
    if (item.type) typeSet.add(item.type);
    if (item.country) countrySet.add(item.country);
  }

  return {
    tiers: [...tierSet].sort((a, b) => {
      const ia = TIER_ORDER.indexOf(a);
      const ib = TIER_ORDER.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    }),
    rarities: [...raritySet].sort((a, b) => {
      const ia = RARITY_ORDER.indexOf(a);
      const ib = RARITY_ORDER.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    }),
    types: [...typeSet].sort((a, b) => a.localeCompare(b)),
    countries: [...countrySet].sort((a, b) => a.localeCompare(b)),
  };
}

export function filterCatalogItems<T extends FilterableItem>(
  items: T[],
  filter: CatalogFilterState
): T[] {
  const q = filter.query.trim().toLowerCase();

  return items.filter((item) => {
    if (filter.tiers.length > 0 && !filter.tiers.includes(item.tier)) {
      return false;
    }
    if (filter.rarities.length > 0 && !filter.rarities.includes(item.rarity)) {
      return false;
    }
    if (filter.types.length > 0 && !filter.types.includes(item.type)) {
      return false;
    }
    if (
      filter.countries.length > 0 &&
      !filter.countries.includes(item.country ?? "")
    ) {
      return false;
    }
    if (q) {
      const hay = `${item.name} ${item.type} ${item.country ?? ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function countActiveFilters(filter: CatalogFilterState): number {
  return (
    filter.tiers.length +
    filter.rarities.length +
    filter.types.length +
    filter.countries.length +
    (filter.query.trim() ? 1 : 0)
  );
}
