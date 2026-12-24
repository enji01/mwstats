"use client";

import Link from "next/link";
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
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-50">Preset Kustomisasi</h1>
          <p className="mt-1 text-sm text-slate-400">
            {presets.length} preset loadout tersimpan di database lokal
          </p>
        </div>

        <Link
          href="/ships"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
        >
          Buat Preset Baru
        </Link>
      </div>

      {savedPresetId ? (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          Preset kustomisasi berhasil disimpan ke daftar Preset.
        </div>
      ) : null}

      {wasDeleted ? (
        <div className="rounded-xl border border-naval-border-strong bg-naval-surface px-4 py-3 text-sm text-slate-200">
          Preset kustomisasi telah dihapus dari daftar Preset.
        </div>
      ) : null}

      {presets.length === 0 ? (
        <div className="rounded-xl border border-naval-border bg-naval-surface p-10 text-center">
          <p className="text-base font-semibold text-slate-200">
            Belum ada preset kustomisasi tersimpan
          </p>
          <p className="mt-2 text-sm text-slate-400">
            Buka kapal mana saja, klik Kustomisasi untuk meracik senjata pada slot
            terbuka, lalu klik Simpan Kustomisasi.
          </p>
          <Link
            href="/ships"
            className="mt-5 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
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
                className="flex flex-col overflow-hidden rounded-xl border border-naval-border bg-naval-surface transition-colors hover:border-blue-500"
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
                  <span className="absolute right-2.5 top-2.5 z-20 rounded bg-emerald-600/90 px-2 py-0.5 text-[11px] font-bold text-white">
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
                    <p className="text-xs font-medium text-slate-400">
                      <span style={{ color: rarityColor }}>{preset.shipRarity}</span> ·
                      Tier {preset.shipTier} · {preset.shipName}
                    </p>
                    <h2 className="mt-1 text-base font-bold text-slate-50">
                      <Link href={detailHref} className="hover:text-blue-400">
                        {preset.name}
                      </Link>
                    </h2>
                    {preset.note ? (
                      <p className="mt-1.5 line-clamp-2 text-xs text-slate-400">
                        {preset.note}
                      </p>
                    ) : null}
                  </div>

                  <div className="mt-4 space-y-2 border-t border-naval-border pt-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Potential DPM</span>
                      <span className="tabular-nums font-semibold text-slate-100">
                        {formatStatNumber(preset.dpmBaseTotal)} &rarr;{" "}
                        <span className="text-emerald-400">
                          {formatStatNumber(preset.dpmMaxTotal)}
                        </span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Burst Damage</span>
                      <span className="tabular-nums font-semibold text-slate-100">
                        {formatStatNumber(preset.burstBaseTotal)} &rarr;{" "}
                        <span className="text-emerald-400">
                          {formatStatNumber(preset.burstMaxTotal)}
                        </span>
                      </span>
                    </div>
                    <div className="pt-2">
                      <Link
                        href={detailHref}
                        className="block w-full rounded-lg bg-naval-elevated py-2 text-center font-semibold text-slate-100 transition-colors hover:bg-blue-600"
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
