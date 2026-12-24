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
              className="text-lg font-bold tracking-tight text-slate-50 hover:text-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              MW Stats
            </Link>
            <span className="rounded bg-naval-elevated px-2 py-0.5 text-[11px] font-medium text-slate-300">
              Localhost
            </span>
          </div>

          <form onSubmit={handleSearchSubmit} className="mb-4 flex gap-1.5">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search"
              aria-label="Search units"
              className="w-full rounded-lg border border-naval-border bg-naval-canvas px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              Go
            </button>
          </form>

          {subMenu === "root" && (
            <nav aria-label="Main navigation" className="space-y-1">
              <Link
                href="/ships"
                onClick={closeIfMobile}
                className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  pathname?.startsWith("/ships")
                    ? "bg-blue-600/20 text-blue-300"
                    : "text-slate-200 hover:bg-naval-hover"
                }`}
              >
                Ships
              </Link>

              <button
                type="button"
                onClick={() => setSubMenu("modules")}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                  pathname?.startsWith("/modules")
                    ? "bg-blue-600/20 text-blue-300"
                    : "text-slate-200 hover:bg-naval-hover"
                }`}
              >
                <span>Modules</span>
                <span className="text-xs text-slate-400">&rsaquo;</span>
              </button>

              <button
                type="button"
                onClick={() => setSubMenu("aircraft")}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                  pathname?.startsWith("/aircraft")
                    ? "bg-blue-600/20 text-blue-300"
                    : "text-slate-200 hover:bg-naval-hover"
                }`}
              >
                <span>Aircraft</span>
                <span className="text-xs text-slate-400">&rsaquo;</span>
              </button>

              <Link
                href="/uuvs"
                onClick={closeIfMobile}
                className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  pathname?.startsWith("/uuvs")
                    ? "bg-blue-600/20 text-blue-300"
                    : "text-slate-200 hover:bg-naval-hover"
                }`}
              >
                Unmanned Vessels
              </Link>

              <div className="my-2 border-t border-naval-border" />

              <Link
                href="/presets"
                onClick={closeIfMobile}
                className={`block rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                  pathname?.startsWith("/presets")
                    ? "bg-blue-600/20 text-blue-300"
                    : "text-emerald-300 hover:bg-naval-hover"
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
                className="mb-2 flex w-full items-center gap-2 rounded-lg border border-naval-border bg-naval-canvas px-3 py-2 text-xs font-semibold text-slate-300 hover:border-blue-500"
              >
                <span>&lsaquo; Back</span>
                <span className="ml-auto text-slate-500">Modules</span>
              </button>
              {NAV_MODULE_CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={cat.href}
                  onClick={closeIfMobile}
                  className={`block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    pathname === cat.href
                      ? "bg-blue-600/20 text-blue-300"
                      : "text-slate-200 hover:bg-naval-hover"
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
                className="mb-2 flex w-full items-center gap-2 rounded-lg border border-naval-border bg-naval-canvas px-3 py-2 text-xs font-semibold text-slate-300 hover:border-blue-500"
              >
                <span>&lsaquo; Back</span>
                <span className="ml-auto text-slate-500">Aircraft</span>
              </button>
              {NAV_AIRCRAFT_CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={cat.href}
                  onClick={closeIfMobile}
                  className={`block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    pathname === cat.href
                      ? "bg-blue-600/20 text-blue-300"
                      : "text-slate-200 hover:bg-naval-hover"
                  }`}
                >
                  {cat.label}
                </Link>
              ))}
            </nav>
          )}
        </div>

        <div className="border-t border-naval-border pt-3 text-xs text-slate-500">
          <p>Modern Warships v0.110.2</p>
          <p className="mt-0.5">Local Loadout &amp; Compare</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-naval-canvas text-slate-50 lg:flex-row">
      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-naval-border bg-naval-sidebar px-4 py-3 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          className="rounded-lg border border-naval-border-strong bg-naval-surface px-3 py-1.5 text-xs font-semibold text-slate-100"
        >
          Menu
        </button>
        <Link href="/ships" className="text-base font-bold text-slate-50">
          MW Stats
        </Link>
        <Link
          href="/presets"
          className="rounded-lg border border-naval-border-strong bg-naval-surface px-2.5 py-1.5 text-xs font-semibold text-emerald-300"
        >
          Preset
        </Link>
      </header>

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-[260px] shrink-0 border-r border-naval-border bg-naval-sidebar lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{renderNavContent(false)}</div>
      </aside>

      {/* Mobile Drawer (Conditional Unmount) */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[260px] overflow-y-auto border-r border-naval-border bg-naval-sidebar">
            <div className="flex justify-end px-4 pt-3">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded border border-naval-border-strong px-2.5 py-1 text-xs font-semibold text-slate-300"
              >
                Close
              </button>
            </div>
            {renderNavContent(true)}
          </aside>
        </div>
      ) : null}

      {/* Main Content */}
      <main className="min-w-0 flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8">{children}</main>
      <CompareTray />
    </div>
  );
}
