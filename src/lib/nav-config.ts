export interface NavCategoryItem {
  slug: string;
  label: string;
  href: string;
}

export const NAV_MODULE_CATEGORIES: NavCategoryItem[] = [
  { slug: "missile-battery", label: "Missile batteries", href: "/modules/missile-battery" },
  { slug: "cannon", label: "Cannons", href: "/modules/cannon" },
  { slug: "grenade-launcher", label: "Grenade launchers", href: "/modules/grenade-launcher" },
  { slug: "torpedo", label: "Torpedo launchers", href: "/modules/torpedo" },
  { slug: "autocannon", label: "Autocannons", href: "/modules/autocannon" },
  { slug: "air-defence", label: "Air defense", href: "/modules/air-defence" },
];

export const NAV_AIRCRAFT_CATEGORIES: NavCategoryItem[] = [
  { slug: "helicopter", label: "Helicopter", href: "/aircraft/helicopter" },
  { slug: "fighter", label: "Fighter", href: "/aircraft/fighter" },
  { slug: "strike-fighter", label: "Strike fighter", href: "/aircraft/strike-fighter" },
  { slug: "drone", label: "Drone", href: "/aircraft/drone" },
  { slug: "bomber", label: "Bomber", href: "/aircraft/bomber" },
];

const RARITY_COLOR_MAP: Record<string, string> = {
  legendary: "#a855f7",
  epic: "#f97316",
  rare: "#3b82f6",
  enhanced: "#22c55e",
  common: "#64748b",
};

export function getRarityColor(rarity: string): string {
  return RARITY_COLOR_MAP[rarity.trim().toLowerCase()] ?? "#64748b";
}
