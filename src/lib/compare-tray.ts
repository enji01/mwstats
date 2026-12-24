export type CompareKind = "ship" | "module" | "aircraft" | "uuv";

export interface CompareTrayItem {
  slug: string;
  name: string;
  kind: CompareKind;
}

export const COMPARE_STORAGE_KEY = "mwstats_compare_tray_v1";
export const MAX_COMPARE_ITEMS = 3;
export const COMPARE_UPDATED_EVENT = "mwstats-compare-updated";
export const COMPARE_LIMIT_EVENT = "mwstats-compare-limit";

export function applyCompareToggle(
  existing: CompareTrayItem[],
  target: CompareTrayItem
): { items: CompareTrayItem[]; limitReached: boolean; categoryReset: boolean } {
  const exists = existing.some((x) => x.slug === target.slug);
  if (exists) {
    return {
      items: existing.filter((x) => x.slug !== target.slug),
      limitReached: false,
      categoryReset: false,
    };
  }

  const sameCategory = existing.length === 0 || existing[0].kind === target.kind;
  const base = sameCategory ? existing : [];
  if (base.length >= MAX_COMPARE_ITEMS) {
    return {
      items: base,
      limitReached: true,
      categoryReset: false,
    };
  }

  return {
    items: [...base, target],
    limitReached: false,
    categoryReset: !sameCategory && existing.length > 0,
  };
}

export function readCompareTray(): CompareTrayItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(COMPARE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (x): x is CompareTrayItem =>
          Boolean(x) &&
          typeof x.slug === "string" &&
          typeof x.name === "string" &&
          (x.kind === "ship" ||
            x.kind === "module" ||
            x.kind === "aircraft" ||
            x.kind === "uuv")
      )
      .slice(0, MAX_COMPARE_ITEMS);
  } catch {
    return [];
  }
}

export function writeCompareTray(items: CompareTrayItem[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      COMPARE_STORAGE_KEY,
      JSON.stringify(items.slice(0, MAX_COMPARE_ITEMS))
    );
    window.dispatchEvent(new Event(COMPARE_UPDATED_EVENT));
  } catch {
    // Ignore storage error
  }
}

export function toggleCompareTrayItem(target: CompareTrayItem): {
  items: CompareTrayItem[];
  limitReached: boolean;
} {
  const existing = readCompareTray();
  const result = applyCompareToggle(existing, target);
  if (result.limitReached) {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(COMPARE_LIMIT_EVENT));
    }
    return { items: result.items, limitReached: true };
  }
  writeCompareTray(result.items);
  return { items: result.items, limitReached: false };
}

export function removeCompareTrayItem(slug: string): CompareTrayItem[] {
  const next = readCompareTray().filter((x) => x.slug !== slug);
  writeCompareTray(next);
  return next;
}

export function clearCompareTray() {
  writeCompareTray([]);
}

export function buildComparePageHref(items: CompareTrayItem[]): string {
  if (items.length === 0) return "/compare";
  const kind = items[0].kind;
  const slugs = items.map((x) => x.slug).join(",");
  return `/compare?kind=${encodeURIComponent(kind)}&items=${encodeURIComponent(slugs)}`;
}
