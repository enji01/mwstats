"use client";

import { useState } from "react";
import { ShipDetailView } from "./ShipDetailView";
import type { ShipRecord } from "@/lib/catalog-queries";
import type { ResolvedSlot, ShipCombatStats } from "@/lib/combat-stats";

interface CustomShipClientProps {
  ship: ShipRecord;
  slots: ResolvedSlot[];
  combatStats: ShipCombatStats;
  encodedSlots: string;
  presetId?: number;
  modifiedCount: number;
}

export function CustomShipClient({
  ship,
  slots,
  combatStats,
  encodedSlots,
  presetId,
  modifiedCount,
}: CustomShipClientProps) {
  const [saveNotice, setSaveNotice] = useState(false);

  const params = new URLSearchParams();
  if (encodedSlots) params.set("slots", encodedSlots);
  if (presetId) params.set("presetId", String(presetId));
  const qs = params.toString();
  const customizeHref = `/ships/${ship.slug}/customize${qs ? `?${qs}` : ""}`;

  return (
    <div className="space-y-4">
      <div className="mx-auto max-w-6xl rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>
            Mode Hasil Kustomisasi ({modifiedCount} slot disesuaikan). Statistik DPM dan
            Burst Damage di bawah dihitung otomatis berdasarkan racikan aktif.
          </span>
        </div>
        {saveNotice ? (
          <p className="mt-2 border-t border-emerald-500/30 pt-2 text-xs text-emerald-100">
            Racikan aktif siap disimpan ke daftar Preset. Gunakan tombol Compare di samping
            atau kembali ke Ubah Kustomisasi untuk menyesuaikan slot.
          </p>
        ) : null}
      </div>

      <ShipDetailView
        mode="custom"
        ship={ship}
        slots={slots}
        combatStats={combatStats}
        customizeHref={customizeHref}
        backHref={customizeHref}
        backLabel="Ubah Kustomisasi"
        onSavePresetClick={() => setSaveNotice((prev) => !prev)}
      />
    </div>
  );
}
