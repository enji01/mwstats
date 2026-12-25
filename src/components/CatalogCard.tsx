"use client";

import Link from "next/link";
import { EntityImage } from "./EntityImage";
import { getRarityColor } from "@/lib/nav-config";

export interface CatalogCardItem {
  slug: string;
  name: string;
  type: string;
  rarity: string;
  tier: string;
  country?: string;
  imagePath: string;
  href: string;
  compareKind: "ship" | "module" | "aircraft" | "uuv";
  compareId?: string;
  subtitleExtra?: string;
}

interface CatalogCardProps {
  item: CatalogCardItem;
  isInCompare?: boolean;
  onToggleCompare?: (item: CatalogCardItem) => void;
}

export function CatalogCard({
  item,
  isInCompare = false,
  onToggleCompare,
}: CatalogCardProps) {
  const rarityColor = getRarityColor(item.rarity);

  return (
    <article className="group flex flex-col overflow-hidden rounded border border-naval-border bg-naval-surface transition-colors hover:border-naval-border-strong">
      <Link
        href={item.href}
        className="relative block aspect-[16/9] w-full overflow-hidden bg-naval-inset focus:outline-none focus:ring-2 focus:ring-accent-primary"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-10 h-0 w-0 border-r-[22px] border-t-[22px] border-r-transparent"
          style={{ borderTopColor: rarityColor }}
        />
        <EntityImage
          src={item.imagePath}
          alt={item.name}
          subtitle={`${item.rarity} · Tier ${item.tier}`}
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between px-4 py-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase text-zinc-400">
            <span className="truncate">
              <span style={{ color: rarityColor }}>{item.rarity}</span> {item.type}
              {item.subtitleExtra ? ` · ${item.subtitleExtra}` : ""}
            </span>
            <span className="shrink-0 text-zinc-400">TIER {item.tier}</span>
          </div>
          <h2 className="mt-2 text-base font-bold leading-snug text-zinc-100">
            <Link
              href={item.href}
              className="hover:text-accent-primary focus:outline-none focus:underline"
            >
              {item.name}
            </Link>
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-2 divide-x divide-naval-border border-t border-naval-border">
        <Link
          href={item.href}
          className="py-3 text-center text-xs font-semibold text-accent-primary transition-colors hover:bg-naval-hover focus:outline-none focus:ring-2 focus:ring-inset focus:ring-accent-primary"
        >
          View
        </Link>
        <button
          type="button"
          onClick={() => onToggleCompare?.(item)}
          className={`py-3 text-center text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-inset focus:ring-accent-primary ${
            isInCompare
              ? "bg-accent-primary/15 text-zinc-100 hover:bg-accent-primary/25"
              : "text-accent-primary hover:bg-naval-hover"
          }`}
        >
          {isInCompare ? "In Compare" : "Compare"}
        </button>
      </div>
    </article>
  );
}
