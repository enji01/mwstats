"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import {
  NAV_MODULE_CATEGORIES,
  NAV_AIRCRAFT_CATEGORIES,
} from "@/lib/nav-config";
import { CompareTray } from "./CompareTray";

interface AppShellProps {
  children: ReactNode;
}

type SubMenu = "root" | "modules" | "aircraft";

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [subMenu, setSubMenu] = useState<SubMenu>(() => {
    if (pathname?.startsWith("/modules")) return "modules";
    if (pathname?.startsWith("/aircraft")) return "aircraft";
    return "root";
  });

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setMobileOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  function renderNavContent(isMobile = false) {
    const closeIfMobile = () => {
      if (isMobile) setMobileOpen(false);
    };

    return (
      <div className="flex h-full flex-col justify-between p-4">
        <div>
          <div className="mb-4 flex items-center justify-between border-b border-naval-border pb-3">
            <Link
              href="/ships"
              onClick={closeIfMobile}
              className="text-lg font-bold tracking-tight text-zinc-100 hover:text-accent-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
            >
              MW Stats
            </Link>
            <span className="rounded-sm bg-naval-elevated px-2 py-0.5 text-[11px] font-medium text-zinc-400">
              Local
            </span>
          </div>

          <form onSubmit={handleSearchSubmit} className="mb-5 flex gap-1.5">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kapal, modul..."
              aria-label="Search units"
              className="w-full rounded border border-naval-border bg-naval-hover px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-naval-border-strong focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 rounded bg-naval-elevated px-3 py-2 text-xs font-semibold text-zinc-100 transition-colors hover:bg-accent-primary hover:text-white focus:outline-none focus:ring-2 focus:ring-accent-primary"
            >
              Cari
            </button>
          </form>

          {subMenu === "root" && (
            <nav aria-label="Main navigation" className="space-y-1">
              <Link
                href="/ships"
                onClick={closeIfMobile}
                className={`block rounded px-3 py-2.5 text-sm font-medium transition-colors ${
                  pathname?.startsWith("/ships")
                    ? "border-l-2 border-accent-primary bg-accent-primary/15 text-zinc-100"
                    : "text-zinc-300 hover:bg-naval-hover hover:text-zinc-100"
                }`}
              >
                Ships
              </Link>

              <button
                type="button"
                onClick={() => setSubMenu("modules")}
                className={`flex w-full items-center justify-between rounded px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                  pathname?.startsWith("/modules")
                    ? "border-l-2 border-accent-primary bg-accent-primary/15 text-zinc-100"
                    : "text-zinc-300 hover:bg-naval-hover hover:text-zinc-100"
                }`}
              >
                <span>Modules</span>
                <span className="text-xs text-zinc-500">&rsaquo;</span>
              </button>

              <button
                type="button"
                onClick={() => setSubMenu("aircraft")}
                className={`flex w-full items-center justify-between rounded px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                  pathname?.startsWith("/aircraft")
                    ? "border-l-2 border-accent-primary bg-accent-primary/15 text-zinc-100"
                    : "text-zinc-300 hover:bg-naval-hover hover:text-zinc-100"
                }`}
              >
                <span>Aircraft</span>
                <span className="text-xs text-zinc-500">&rsaquo;</span>
              </button>

              <Link
                href="/uuvs"
                onClick={closeIfMobile}
                className={`block rounded px-3 py-2.5 text-sm font-medium transition-colors ${
                  pathname?.startsWith("/uuvs")
                    ? "border-l-2 border-accent-primary bg-accent-primary/15 text-zinc-100"
                    : "text-zinc-300 hover:bg-naval-hover hover:text-zinc-100"
                }`}
              >
                Unmanned Vessels
              </Link>

              <div className="my-2.5 border-t border-naval-border" />

              <Link
                href="/presets"
                onClick={closeIfMobile}
                className={`block rounded px-3 py-2.5 text-sm font-medium transition-colors ${
                  pathname?.startsWith("/presets")
                    ? "border-l-2 border-accent-primary bg-accent-primary/15 text-zinc-100"
                    : "text-zinc-200 hover:bg-naval-hover hover:text-white"
                }`}
              >
                Preset
              </Link>
            </nav>
          )}

          {subMenu === "modules" && (
            <nav aria-label="Modules submenu" className="space-y-1">
              <button
                type="button"
                onClick={() => setSubMenu("root")}
                className="mb-2 flex w-full items-center gap-2 rounded border border-naval-border bg-naval-hover px-3 py-2 text-xs font-semibold text-zinc-300 hover:border-naval-border-strong hover:text-white"
              >
                <span>&lsaquo; Back</span>
                <span className="ml-auto text-zinc-500">Modules</span>
              </button>
              {NAV_MODULE_CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={cat.href}
                  onClick={closeIfMobile}
                  className={`block rounded px-3 py-2 text-sm font-medium transition-colors ${
                    pathname === cat.href
                      ? "border-l-2 border-accent-primary bg-accent-primary/15 text-zinc-100"
                      : "text-zinc-300 hover:bg-naval-hover hover:text-zinc-100"
                  }`}
                >
                  {cat.label}
                </Link>
              ))}
            </nav>
          )}

          {subMenu === "aircraft" && (
            <nav aria-label="Aircraft submenu" className="space-y-1">
              <button
                type="button"
                onClick={() => setSubMenu("root")}
                className="mb-2 flex w-full items-center gap-2 rounded border border-naval-border bg-naval-hover px-3 py-2 text-xs font-semibold text-zinc-300 hover:border-naval-border-strong hover:text-white"
              >
                <span>&lsaquo; Back</span>
                <span className="ml-auto text-zinc-500">Aircraft</span>
              </button>
              {NAV_AIRCRAFT_CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={cat.href}
                  onClick={closeIfMobile}
                  className={`block rounded px-3 py-2 text-sm font-medium transition-colors ${
                    pathname === cat.href
                      ? "border-l-2 border-accent-primary bg-accent-primary/15 text-zinc-100"
                      : "text-zinc-300 hover:bg-naval-hover hover:text-zinc-100"
                  }`}
                >
                  {cat.label}
                </Link>
              ))}
            </nav>
          )}
        </div>

        <div className="border-t border-naval-border pt-3 text-xs text-zinc-500">
          <p>Modern Warships v0.110.2</p>
          <p className="mt-0.5">Local Loadout &amp; Compare</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-naval-canvas text-zinc-100 lg:flex-row">
      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-naval-border bg-naval-sidebar px-4 py-3 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          className="rounded border border-naval-border-strong bg-naval-surface px-3 py-1.5 text-xs font-semibold text-zinc-200"
        >
          Menu
        </button>
        <Link href="/ships" className="text-base font-bold text-zinc-100">
          MW Stats
        </Link>
        <Link
          href="/presets"
          className="rounded border border-naval-border-strong bg-naval-surface px-2.5 py-1.5 text-xs font-semibold text-zinc-200"
        >
          Preset
        </Link>
      </header>

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-[260px] shrink-0 border-r border-naval-border bg-naval-sidebar lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{renderNavContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[260px] overflow-y-auto border-r border-naval-border bg-naval-sidebar">
            <div className="flex justify-end px-4 pt-3">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded border border-naval-border-strong px-2.5 py-1 text-xs font-semibold text-zinc-300"
              >
                Close
              </button>
            </div>
            {renderNavContent(true)}
          </aside>
        </div>
      ) : null}

      {/* Main Content */}
      <main className="min-w-0 flex-1 px-4 py-6 pb-24 sm:px-8 lg:px-10">{children}</main>
      <CompareTray />
    </div>
  );
}
