"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ShipDetailView } from "./ShipDetailView";
import type { ShipRecord } from "@/lib/catalog-queries";
import type { ResolvedSlot, ShipCombatStats } from "@/lib/combat-stats";

interface CustomShipClientProps {
  ship: ShipRecord;
  slots: ResolvedSlot[];
  combatStats: ShipCombatStats;
  encodedSlots: string;
  appliedOverrides: Record<number, string>;
  presetId?: number;
  initialPresetName?: string;
  initialPresetNote?: string;
}

export function CustomShipClient({
  ship,
  slots,
  combatStats,
  encodedSlots,
  appliedOverrides,
  presetId,
  initialPresetName = "",
  initialPresetNote = "",
}: CustomShipClientProps) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [presetName, setPresetName] = useState(initialPresetName);
  const [presetNote, setPresetNote] = useState(initialPresetNote);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const params = new URLSearchParams();
  if (encodedSlots) params.set("slots", encodedSlots);
  if (presetId) params.set("presetId", String(presetId));
  const qs = params.toString();
  const customizeHref = `/ships/${ship.slug}/customize${qs ? `?${qs}` : ""}`;

  function handleOpenSaveModal() {
    setErrorMsg(null);
    setModalOpen(true);
  }

  async function handleSubmitPreset(e: FormEvent) {
    e.preventDefault();
    const trimmed = presetName.trim();
    if (!trimmed) {
      setErrorMsg("Nama Preset wajib diisi.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const endpoint = presetId ? `/api/presets/${presetId}` : "/api/presets";
      const method = presetId ? "PUT" : "POST";
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shipSlug: ship.slug,
          name: trimmed,
          note: presetNote.trim(),
          overrides: appliedOverrides,
        }),
      });
      const data = (await res.json()) as { preset?: { id: number }; error?: string };
      if (!res.ok) {
        setErrorMsg(data.error ?? "Gagal menyimpan preset.");
        setSubmitting(false);
        return;
      }

      setModalOpen(false);
      if (presetId) {
        router.push(`/presets/${presetId}?updated=1`);
      } else {
        router.push(`/presets?saved=${data.preset?.id ?? ""}`);
      }
      router.refresh();
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan saat menyimpan preset.");
      setSubmitting(false);
    }
  }

  return (
    <>
      <ShipDetailView
        mode="custom"
        ship={ship}
        slots={slots}
        combatStats={combatStats}
        customizeHref={customizeHref}
        backHref={customizeHref}
        backLabel="Ubah Kustomisasi"
        onSavePresetClick={handleOpenSaveModal}
      />

      {modalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="save-preset-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="w-full max-w-md rounded border border-naval-border-strong bg-naval-surface p-6 shadow-2xl">
            <h2
              id="save-preset-title"
              className="text-lg font-bold text-zinc-100"
            >
              {presetId ? "Perbarui Preset Kustomisasi" : "Simpan Preset Kustomisasi"}
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              Kapal: {ship.name} · Tier {ship.tier}
            </p>

            <form onSubmit={handleSubmitPreset} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="preset-name"
                  className="block text-sm font-medium text-zinc-200"
                >
                  Nama Preset <span className="text-red-400">*</span>
                </label>
                <input
                  id="preset-name"
                  type="text"
                  maxLength={100}
                  value={presetName}
                  onChange={(e) => setPresetName(e.target.value)}
                  placeholder="Contoh: Build Anti-Kapal Selam"
                  autoFocus
                  className="mt-1.5 w-full rounded border border-naval-border-strong bg-naval-inset px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-accent-primary/40"
                />
              </div>

              <div>
                <label
                  htmlFor="preset-note"
                  className="block text-sm font-medium text-zinc-200"
                >
                  Catatan (opsional)
                </label>
                <textarea
                  id="preset-note"
                  rows={3}
                  maxLength={500}
                  value={presetNote}
                  onChange={(e) => setPresetNote(e.target.value)}
                  placeholder="Catatan tambahan mengenai peran atau komposisi senjata..."
                  className="mt-1.5 w-full rounded border border-naval-border-strong bg-naval-inset px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-accent-primary/40"
                />
              </div>

              {errorMsg ? (
                <p
                  role="alert"
                  className="rounded border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300"
                >
                  {errorMsg}
                </p>
              ) : null}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setModalOpen(false)}
                  className="rounded border border-naval-border-strong bg-naval-inset px-4 py-2 text-sm font-medium text-zinc-200 hover:bg-naval-hover disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded bg-accent-primary px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
                >
                  {submitting ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
