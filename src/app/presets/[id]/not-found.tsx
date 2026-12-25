import Link from "next/link";

export default function PresetNotFound() {
  return (
    <div className="mx-auto max-w-xl rounded border border-naval-border bg-naval-surface p-8 text-center">
      <h1 className="text-xl font-bold text-zinc-100">Preset tidak ditemukan</h1>
      <p className="mt-2 text-sm text-zinc-400">
        Preset yang dicari mungkin sudah dihapus atau ID tidak valid.
      </p>
      <Link
        href="/presets"
        className="mt-5 inline-block rounded bg-accent-primary px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
      >
        Kembali ke Daftar Preset
      </Link>
    </div>
  );
}
