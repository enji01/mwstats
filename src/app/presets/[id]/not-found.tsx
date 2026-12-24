import Link from "next/link";

export default function PresetNotFound() {
  return (
    <div className="mx-auto max-w-xl rounded-xl border border-naval-border bg-naval-surface p-8 text-center">
      <h1 className="text-xl font-bold text-slate-50">Preset tidak ditemukan</h1>
      <p className="mt-2 text-sm text-slate-400">
        Preset yang dicari mungkin sudah dihapus atau ID tidak valid.
      </p>
      <Link
        href="/presets"
        className="mt-5 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
      >
        Kembali ke Daftar Preset
      </Link>
    </div>
  );
}
