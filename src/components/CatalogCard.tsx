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
    <article className="group flex flex-col overflow-hidden rounded-xl border border-naval-border bg-naval-surface transition-colors hover:border-blue-500/60 hover:bg-naval-hover">
      <Link
        href={item.href}
        className="relative block aspect-[16/9] w-full overflow-hidden bg-naval-inset focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-10 h-0 w-0 border-r-[34px] border-t-[34px] border-r-transparent"
          style={{ borderTopColor: rarityColor }}
        />
        <EntityImage
          src={item.imagePath}
          alt={item.name}
          subtitle={`${item.rarity} · Tier ${item.tier}`}
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <p className="text-xs font-medium text-slate-400">
            <span style={{ color: rarityColor }}>{item.rarity}</span> · {item.type} · Tier{" "}
            {item.tier}
            {item.subtitleExtra ? ` · ${item.subtitleExtra}` : ""}
          </p>
          <h2 className="mt-1.5 text-base font-semibold leading-snug text-slate-50">
            <Link
              href={item.href}
              className="hover:text-blue-400 focus:outline-none focus:underline"
            >
              {item.name}
            </Link>
          </h2>
        </div>

        <div className="mt-4 flex items-center gap-2 border-t border-naval-border pt-3">
          <Link
            href={item.href}
            className="flex-1 rounded-lg bg-naval-elevated px-3 py-2 text-center text-xs font-semibold text-slate-100 transition-colors hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            View
          </Link>
          <button
            type="button"
            onClick={() => onToggleCompare?.(item)}
            className={`flex-1 rounded-lg border px-3 py-2 text-center text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              isInCompare
                ? "border-blue-500 bg-blue-600/20 text-blue-300"
                : "border-naval-border-strong bg-naval-inset text-slate-300 hover:border-blue-500 hover:text-white"
            }`}
          >
            {isInCompare ? "In Compare" : "Compare"}
          </button>
        </div>
      </div>
    </article>
  );
}
