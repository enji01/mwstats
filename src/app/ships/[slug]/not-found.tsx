import Link from "next/link";

export default function ShipNotFoundPage() {
  return (
    <div className="mx-auto max-w-lg rounded border border-naval-border bg-naval-surface p-8 text-center">
      <h1 className="text-xl font-bold text-zinc-100">Kapal Tidak Ditemukan</h1>
      <p className="mt-2 text-sm text-zinc-400">
        Kapal yang kamu cari tidak tersedia di katalog database lokal.
      </p>
      <Link
        href="/ships"
        className="mt-5 inline-block rounded bg-accent-primary px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
      >
        Kembali ke Ships
      </Link>
    </div>
  );
}
