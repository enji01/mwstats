"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { EntityImage } from "./EntityImage";
import { getRarityColor } from "@/lib/nav-config";
import { formatStatNumber, getSlotCategoryLabel } from "@/lib/combat-stats";
import type { ModuleDetailRecord, StatValuePair } from "@/lib/catalog-queries";
import {
  COMPARE_UPDATED_EVENT,
  readCompareTray,
  toggleCompareTrayItem,
} from "@/lib/compare-tray";

function formatWeaponStat(pair: StatValuePair | undefined, upgraded: boolean, decimals = 0): string {
  if (!pair) return "–";
  const raw = upgraded ? (pair.max ?? pair.base) : (pair.base ?? pair.max);
  if (raw === null || raw === undefined || raw === "") return "–";
  if (typeof raw === "number") {
    const formatted = formatStatNumber(raw, decimals);
    return pair.unit ? `${formatted} ${pair.unit}` : formatted;
  }
  return pair.unit ? `${String(raw)} ${pair.unit}` : String(raw);
}

export function ModuleDetailView({ mod }: { mod: ModuleDetailRecord }) {
  const [upgraded, setUpgraded] = useState(false);
  const [isInCompare, setIsInCompare] = useState(false);
  const rarityColor = getRarityColor(mod.rarity);
  const categoryLabel = getSlotCategoryLabel(mod.category);

  useEffect(() => {
    const sync = () =>
      setIsInCompare(readCompareTray().some((x) => x.slug === mod.slug));
    sync();
    window.addEventListener(COMPARE_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(COMPARE_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [mod.slug]);

  function handleToggleCompare() {
    const res = toggleCompareTrayItem({
      slug: mod.slug,
      name: mod.name,
      kind: "module",
    });
    setIsInCompare(res.items.some((x) => x.slug === mod.slug));
  }

  const w = mod.weapons[0] || {};

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/modules/${mod.category}`}
          className="inline-flex items-center gap-2 rounded border border-naval-border bg-naval-surface px-3.5 py-2 text-sm font-medium text-zinc-200 hover:border-naval-border-strong"
        >
          <span>&larr;</span>
          <span>{categoryLabel}</span>
        </Link>

        <button
          type="button"
          onClick={handleToggleCompare}
          className={`rounded border px-4 py-2 text-sm font-semibold transition-colors ${
            isInCompare
              ? "border-accent-primary bg-accent-primary/15 text-zinc-100"
              : "border-naval-border-strong bg-naval-surface text-zinc-100 hover:border-naval-border-strong"
          }`}
        >
          {isInCompare ? "In Compare" : "Compare"}
        </button>
      </div>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="overflow-hidden rounded border border-naval-border bg-naval-surface lg:col-span-5">
          <div className="relative aspect-[16/9] w-full bg-naval-inset">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 z-10 h-0 w-0 border-r-[42px] border-t-[42px] border-r-transparent"
              style={{ borderTopColor: rarityColor }}
            />
            <EntityImage
              src={mod.imagePath}
              alt={mod.name}
              subtitle={`${mod.rarity} · ${categoryLabel} · Tier ${mod.tier}`}
            />
          </div>
          <div className="p-5">
            <h1 className="text-2xl font-bold text-zinc-100">{mod.name}</h1>
            <p className="mt-1 text-sm text-zinc-400">
              <span style={{ color: rarityColor }}>{mod.rarity}</span> · {mod.subcategory || categoryLabel} · Tier {mod.tier}
            </p>
            {mod.description ? (
              <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                {mod.description}
              </p>
            ) : null}
          </div>
        </div>

        <div className="space-y-4 rounded border border-naval-border bg-naval-surface p-5 lg:col-span-7">
          <h2 className="text-sm font-semibold text-zinc-200">Characteristics</h2>
          <table className="w-full text-sm">
            <tbody className="divide-y divide-naval-border">
              {Object.entries(mod.characteristics).map(([k, v]) => (
                <tr key={k}>
                  <td className="py-1.5 text-zinc-400">{k}</td>
                  <td className="py-1.5 text-right font-medium text-zinc-100">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {Object.keys(mod.shop).length > 0 ? (
            <div className="border-t border-naval-border pt-3">
              <h2 className="text-sm font-semibold text-zinc-200">Shop</h2>
              <table className="mt-2 w-full text-sm">
                <tbody className="divide-y divide-naval-border">
                  {Object.entries(mod.shop).map(([k, v]) => (
                    <tr key={k}>
                      <td className="py-1.5 text-zinc-400">{k}</td>
                      <td className="tabular-nums py-1.5 text-right font-medium text-zinc-100">
                        {v}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-zinc-100">Statistics</h2>
          <button
            type="button"
            role="switch"
            aria-checked={upgraded}
            aria-label="Toggle module upgrade"
            onClick={() => setUpgraded((prev) => !prev)}
            className={`rounded-full border px-3.5 py-1 text-xs font-bold transition-colors ${
              upgraded
                ? "border-accent-upgrade bg-accent-upgrade/20 text-accent-upgrade"
                : "border-naval-border-strong bg-naval-surface text-zinc-400"
            }`}
          >
            UP {upgraded ? "ON" : "OFF"}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded border border-naval-border bg-naval-surface p-5">
            <h3 className="mb-3 text-base font-semibold text-zinc-100">Vital stats</h3>
            <table className="w-full text-sm">
              <tbody className="divide-y divide-naval-border">
                <tr>
                  <td className="py-2 text-zinc-400">Maximum potential DPM</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-zinc-100">
                    {formatStatNumber(upgraded ? mod.dpmMax : mod.dpmBase)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-zinc-400">Burst damage</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-zinc-100">
                    {formatStatNumber(upgraded ? mod.burstMax : mod.burstBase)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-zinc-400">Range</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-zinc-100">
                    {formatWeaponStat(w.weaponFireRange, upgraded, 2)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-zinc-400">Ammo count</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-zinc-100">
                    {formatWeaponStat(w.ammoCount, upgraded, 0)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-zinc-400">Reload time</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-zinc-100">
                    {formatWeaponStat(w.weaponReload, upgraded, 2)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-zinc-400">Clip size</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-zinc-100">
                    {formatWeaponStat(w.weaponClipSize, upgraded, 0)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-zinc-400">Lock-on time</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-zinc-100">
                    {formatWeaponStat(w.lockTimeMax, upgraded, 2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="rounded border border-naval-border bg-naval-surface p-5">
            <h3 className="mb-3 text-base font-semibold text-zinc-100">
              Damage &amp; Weapon statistics
            </h3>
            <table className="w-full text-sm">
              <tbody className="divide-y divide-naval-border">
                <tr>
                  <td className="py-2 text-zinc-400">Damage per shot</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-zinc-100">
                    {formatWeaponStat(w.projectileDamage, upgraded, 0)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-zinc-400">Shots in volley</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-zinc-100">
                    {formatWeaponStat(w.weaponLaunchCount, upgraded, 0)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-zinc-400">Projectiles per shot</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-zinc-100">
                    {formatWeaponStat(w.weaponFireCount, upgraded, 0)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-zinc-400">Critical damage chance</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-zinc-100">
                    {formatWeaponStat(w.criticalDamageChance, upgraded, 0)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-zinc-400">Projectile start speed</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-zinc-100">
                    {formatWeaponStat(w.projectileStartSpeed, upgraded, 2)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-zinc-400">Projectile max speed</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-zinc-100">
                    {formatWeaponStat(w.projectileSpeed, upgraded, 2)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-zinc-400">Projectile health</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-zinc-100">
                    {formatWeaponStat(w.projectileHealth, upgraded, 0)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
