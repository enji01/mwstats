"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShipDetailView } from "./ShipDetailView";
import {
  buildPresetCompareSlug,
  buildPresetCustomizeHref,
} from "@/lib/customization";
import type { ShipRecord } from "@/lib/catalog-queries";
import type { ResolvedSlot, ShipCombatStats } from "@/lib/combat-stats";
import type { PresetSummary } from "@/lib/presets";

interface PresetDetailClientProps {
  preset: PresetSummary;
  ship: ShipRecord;
  slots: ResolvedSlot[];
  combatStats: ShipCombatStats;
  wasUpdated?: boolean;
}

export function PresetDetailClient({
  preset,
  ship,
  slots,
  combatStats,
  wasUpdated = false,
}: PresetDetailClientProps) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const customizeHref = buildPresetCustomizeHref(
    ship.slug,
    preset.id,
    preset.overrides
  );

  async function handleConfirmDelete() {
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/presets/${preset.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setDeleteError(data.error ?? "Gagal menghapus preset.");
        setIsDeleting(false);
        return;
      }
      router.push("/presets?deleted=1");
      router.refresh();
    } catch {
      setDeleteError("Terjadi kesalahan jaringan saat menghapus preset.");
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      {wasUpdated ? (
        <div className="mx-auto max-w-6xl rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          Perubahan pada preset <strong>{preset.name}</strong> berhasil disimpan.
        </div>
      ) : null}

      <ShipDetailView
        mode="preset"
        ship={ship}
        slots={slots}
        combatStats={combatStats}
        presetMeta={{
          id: preset.id,
          name: preset.name,
          note: preset.note,
        }}
        customizeHref={customizeHref}
        backHref="/presets"
        backLabel="Preset"
        onDeletePresetClick={() => {
          setDeleteError(null);
          setConfirmOpen(true);
        }}
        isDeleting={isDeleting}
        compareSlug={buildPresetCompareSlug(preset.id)}
        compareName={`${preset.name} (${ship.name})`}
      />

      {confirmOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-preset-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-naval-border-strong bg-naval-surface p-6 shadow-2xl">
            <h2
              id="delete-preset-title"
              className="text-lg font-bold text-slate-50"
            >
              Hapus Preset Kustomisasi?
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Preset <strong>{preset.name}</strong> untuk kapal{" "}
              <strong>{ship.name}</strong> akan dihapus permanen dari database lokal.
            </p>

            {deleteError ? (
              <p
                role="alert"
                className="mt-3 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300"
              >
                {deleteError}
              </p>
            ) : null}

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setConfirmOpen(false)}
                className="rounded-lg border border-naval-border-strong bg-naval-inset px-4 py-2 text-sm font-medium text-slate-200 hover:bg-naval-hover disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-50"
              >
                {isDeleting ? "Menghapus..." : "Ya, Hapus Preset"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
