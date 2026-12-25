"use client";

import Link from "next/link";
import { useState } from "react";
import { EntityImage } from "./EntityImage";
import { getRarityColor } from "@/lib/nav-config";
import { formatStatNumber } from "@/lib/combat-stats";
import type { PresetSummary } from "@/lib/presets";

interface PresetsListClientProps {
  presets: PresetSummary[];
  savedPresetId?: number;
  wasDeleted?: boolean;
}

export function PresetsListClient({
  presets,
  savedPresetId,
  wasDeleted = false,
}: PresetsListClientProps) {
  const [upgraded, setUpgraded] = useState(false);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Preset Kustomisasi</h1>
          <p className="mt-1 text-sm text-zinc-400">
            {presets.length} preset loadout tersimpan di database lokal
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            role="switch"
            aria-checked={upgraded}
            aria-label="Toggle preset list upgrade"
            onClick={() => setUpgraded((prev) => !prev)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
              upgraded
                ? "border-accent-upgrade bg-accent-upgrade/20 text-accent-upgrade"
                : "border-naval-border-strong bg-naval-surface text-zinc-300"
            }`}
          >
            UP {upgraded ? "ON" : "OFF"}
          </button>

          <Link
            href="/ships"
            className="rounded bg-accent-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
          >
            Buat Preset Baru
          </Link>
        </div>
      </div>

      {savedPresetId ? (
        <div className="rounded border border-naval-border-strong bg-naval-surface px-4 py-3 text-sm text-zinc-200">
          Preset kustomisasi berhasil disimpan ke daftar Preset.
        </div>
      ) : null}

      {wasDeleted ? (
        <div className="rounded border border-naval-border-strong bg-naval-surface px-4 py-3 text-sm text-zinc-200">
          Preset kustomisasi telah dihapus dari daftar Preset.
        </div>
      ) : null}

      {presets.length === 0 ? (
        <div className="rounded border border-naval-border bg-naval-surface p-10 text-center">
          <p className="text-base font-semibold text-zinc-200">
            Belum ada preset kustomisasi tersimpan
          </p>
          <p className="mt-2 text-sm text-zinc-400">
            Buka kapal mana saja, klik Kustomisasi untuk meracik senjata pada slot
            terbuka, lalu klik Simpan Kustomisasi.
          </p>
          <Link
            href="/ships"
            className="mt-5 inline-block rounded bg-accent-primary px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
          >
            Jelajahi Ships
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {presets.map((preset) => {
            const rarityColor = getRarityColor(preset.shipRarity);
            const overrideCount = Object.keys(preset.overrides).length;
            const detailHref = `/presets/${preset.id}`;

            return (
              <div
                key={preset.id}
                className="flex flex-col overflow-hidden rounded border border-naval-border bg-naval-surface transition-colors hover:border-naval-border-strong"
              >
                <Link
                  href={detailHref}
                  className="relative block aspect-[16/9] w-full bg-naval-inset"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 top-0 z-10 h-0 w-0 border-r-[36px] border-t-[36px] border-r-transparent"
                    style={{ borderTopColor: rarityColor }}
                  />
                  <span className="absolute right-2.5 top-2.5 z-20 rounded bg-naval-elevated px-2 py-0.5 text-[11px] font-bold text-white">
                    {overrideCount} slot diubah
                  </span>
                  <EntityImage
                    src={preset.shipImagePath}
                    alt={preset.shipName}
                    subtitle={`Tier ${preset.shipTier} · ${preset.shipType}`}
                  />
                </Link>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <p className="text-xs font-medium text-zinc-400">
                      <span style={{ color: rarityColor }}>{preset.shipRarity}</span> ·
                      Tier {preset.shipTier} · {preset.shipName}
                    </p>
                    <h2 className="mt-1 text-base font-bold text-zinc-100">
                      <Link href={detailHref} className="hover:text-accent-primary">
                        {preset.name}
                      </Link>
                    </h2>
                    {preset.note ? (
                      <p className="mt-1.5 line-clamp-2 text-xs text-zinc-400">
                        {preset.note}
                      </p>
                    ) : null}
                  </div>

                  <div className="mt-4 space-y-2 border-t border-naval-border pt-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-400">Potential DPM</span>
                      <span
                        className={`tabular-nums font-semibold ${
                          upgraded ? "text-accent-upgrade" : "text-zinc-100"
                        }`}
                      >
                        {formatStatNumber(
                          upgraded ? preset.dpmMaxTotal : preset.dpmBaseTotal
                        )}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-400">Burst Damage</span>
                      <span
                        className={`tabular-nums font-semibold ${
                          upgraded ? "text-accent-upgrade" : "text-zinc-100"
                        }`}
                      >
                        {formatStatNumber(
                          upgraded ? preset.burstMaxTotal : preset.burstBaseTotal
                        )}
                      </span>
                    </div>
                    <div className="pt-2">
                      <Link
                        href={detailHref}
                        className="block w-full rounded bg-naval-elevated py-2 text-center font-semibold text-zinc-100 transition-colors hover:bg-accent-primary"
                      >
                        Lihat Preset
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
