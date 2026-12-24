#!/usr/bin/env python3
"""
check_forge_update.py
Ringan, Fail-Open, & Pure-Stdlib Update Sync / Checker untuk FORGE (0 pip install).

Dua mode utama + mode hook Antigravity:
1. --mode plugin-sync --forge-root "<FORGE_ROOT>"
   Dipakai di awal /forge-constitution & /forge-update:
   - Jika <FORGE_ROOT> adalah repositori Git yang bersih, jalankan `git pull --ff-only origin main` (timeout 5s).
   - Jika non-Git (mis. hasil `agy plugin install <url>`), bandingkan plugin.json lokal vs GitHub remote (timeout 3s)
     dan tampilkan instruksi pembaruan 1 baris bila tertinggal.
   - 100% fail-open saat offline/firewall/working tree kotor (tidak pernah memblokir alur kerja).

2. --mode project-check --target-root "."
   Dipakai secara read-only di Fase 0 /feature-spec pada proyek target:
   - Local-First (0 ms jaringan, 100% offline): cek `plugin.json` FORGE global lokal di laptop terlebih dahulu.
   - Remote Fallback: cache cooldown 1 jam di direktori temp OS (0 berkas ditulis ke repo proyek) terhadap GitHub.
   - Membandingkan `forge_version` di `.agents/forge_manifest.json` vs `max(local_global, remote)`.
   - Jika tertinggal, mencetak tepat 1 baris info ringan agar user tahu `/forge-update` tersedia.
   - Jika sudah terbaru atau offline tanpa pembaruan lokal, diam (output kosong) dan selalu keluar dengan Exit Code 0.

3. --mode session-hook
   Dipakai otomatis 1x saat SessionStart oleh `<PLUGIN_ROOT>/hooks.json` di Google Antigravity / T3 Code:
   - Membaca payload JSON dari stdin (`workspacePaths` / `cwd`) & `PLUGIN_ROOT` dari environment.
   - Proyek non-FORGE langsung keluar `{}` tanpa menyentuh jaringan sama sekali.
   - Pada proyek FORGE, membandingkan `.agents/forge_manifest.json` vs `max(plugin.json global lokal, plugin.json GitHub cache 1 jam, timeout 2s fail-open)`.
   - Jika tertinggal, mengembalikan output resmi `injectSteps` (`systemMessage`); selain itu mencetak `{}`.
"""

import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

DEFAULT_REMOTE_PLUGIN_URL = "https://raw.githubusercontent.com/Protic-PNC/forge/main/plugin.json"
DEFAULT_REPO_URL = "https://github.com/Protic-PNC/forge"


def parse_semver(ver):
    if not ver:
        return (0, 0, 0)
    m = re.search(r"(\d+)\.(\d+)\.(\d+)", str(ver))
    if not m:
        return (0, 0, 0)
    return tuple(int(x) for x in m.groups())


def read_json_safe(path):
    if not path or not os.path.isfile(path):
        return None
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return None


def discover_local_global_version(explicit_forge_root=None):
    """Cari versi tertinggi FORGE global yang terpasang secara lokal di laptop (0 ms jaringan, 100% offline)."""
    candidates = []
    if explicit_forge_root:
        candidates.append(os.path.join(os.path.abspath(explicit_forge_root), "plugin.json"))
    env_root = os.environ.get("PLUGIN_ROOT")
    if env_root:
        candidates.append(os.path.join(os.path.abspath(env_root), "plugin.json"))

    home = os.path.expanduser("~")
    candidates.extend([
        os.path.join(home, ".gemini", "config", "plugins", "forge", "plugin.json"),
        os.path.join(home, ".gemini", "config", "plugins", "forge-constitution", "plugin.json"),
    ])
    local_app_data = os.environ.get("LOCALAPPDATA")
    if local_app_data:
        candidates.append(os.path.join(local_app_data, "hermes", "forge", "plugin.json"))
    candidates.append(os.path.join(home, ".local", "share", "hermes", "forge", "plugin.json"))

    best_ver = None
    seen = set()
    for p in candidates:
        norm = os.path.normcase(os.path.abspath(p))
        if norm in seen:
            continue
        seen.add(norm)
        data = read_json_safe(p)
        if not data:
            continue
        ver = str(data.get("version") or "").strip()
        if ver and (best_ver is None or parse_semver(ver) > parse_semver(best_ver)):
            best_ver = ver
    return best_ver


def fetch_remote_version(url, timeout=2.5):
    try:
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "FORGE-Update-Checker/1.0", "Accept": "application/json"},
        )
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            if getattr(resp, "status", 200) != 200:
                return None, f"HTTP_{getattr(resp, 'status', 'ERR')}"
            data = json.loads(resp.read().decode("utf-8", errors="replace"))
            ver = str(data.get("version") or "").strip()
            return (ver or None), None
    except Exception as exc:
        return None, type(exc).__name__


def run_plugin_sync(forge_root, remote_url, timeout=5.0):
    forge_root = os.path.abspath(forge_root)
    plugin_json_path = os.path.join(forge_root, "plugin.json")
    local_data = read_json_safe(plugin_json_path) or {}
    version_before = str(local_data.get("version") or "").strip() or None

    git_dir = os.path.join(forge_root, ".git")
    result = {
        "ok": True,
        "mode": "plugin-sync",
        "forge_root": forge_root,
        "install_type": "git" if os.path.exists(git_dir) else "static",
        "version_before": version_before,
        "version_after": version_before,
        "remote_version": None,
        "status": "UP_TO_DATE",
        "message": "",
    }

    if os.path.exists(git_dir):
        try:
            st = subprocess.run(
                ["git", "-C", forge_root, "status", "--porcelain"],
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=3.0,
            )
            if st.returncode == 0 and st.stdout.strip():
                result["status"] = "SKIPPED_DIRTY_TREE"
                result["message"] = "Plugin FORGE memiliki perubahan lokal belum di-commit; auto-pull dilewati agar aman."
                return result

            pull = subprocess.run(
                ["git", "-C", forge_root, "pull", "--ff-only", "origin", "main"],
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=timeout,
            )
            after_data = read_json_safe(plugin_json_path) or {}
            version_after = str(after_data.get("version") or "").strip() or version_before
            result["version_after"] = version_after

            if pull.returncode != 0:
                result["status"] = "OFFLINE_OR_SKIPPED"
                result["message"] = "Pre-Flight git pull dilewati (offline atau cabang lokal berbeda); melanjutkan dengan versi lokal."
                return result

            if version_before and version_after and parse_semver(version_after) > parse_semver(version_before):
                result["status"] = "UPDATED_GIT_PULL"
                result["message"] = f"Plugin FORGE berhasil diperbarui otomatis: v{version_before} → v{version_after}."
            else:
                result["status"] = "UP_TO_DATE"
                result["message"] = f"Plugin FORGE lokal sudah mutakhir (v{version_after or 'unknown'})."
            return result
        except Exception:
            result["status"] = "OFFLINE_OR_SKIPPED"
            result["message"] = "Pre-Flight git pull dilewati (timeout/error); melanjutkan dengan versi lokal."
            return result

    # Instalasi non-Git (mis. agy plugin install <url> atau Marketplace)
    remote_ver, err = fetch_remote_version(remote_url, timeout=min(timeout, 3.0))
    result["remote_version"] = remote_ver
    if err or not remote_ver:
        result["status"] = "OFFLINE_SKIPPED"
        result["message"] = ""
        return result

    if version_before and parse_semver(remote_ver) > parse_semver(version_before):
        result["status"] = "UPDATE_AVAILABLE_MANUAL"
        result["message"] = (
            f"ℹ️ Versi FORGE lebih baru tersedia di GitHub: v{version_before} → v{remote_ver}. "
            f"Jalankan `agy plugin install {DEFAULT_REPO_URL}` untuk memperbarui instalasi plugin."
        )
    else:
        result["status"] = "UP_TO_DATE"
        result["message"] = f"Plugin FORGE sudah mutakhir (v{version_before or remote_ver})."
    return result


def get_remote_cache_path(remote_url):
    key = hashlib.sha256(str(remote_url).encode("utf-8")).hexdigest()[:12]
    return os.path.join(tempfile.gettempdir(), f"forge_remote_ver_{key}.json")


def get_cached_remote_version(remote_url, ttl_hours=1.0, timeout=2.0):
    """Ambil versi remote GitHub dengan cache bersama di temp OS (fail-open bila offline)."""
    if not remote_url:
        return None, False

    cache_path = get_remote_cache_path(remote_url)
    now = time.time()

    if ttl_hours > 0:
        cached = read_json_safe(cache_path)
        if cached and isinstance(cached.get("checked_at"), (int, float)):
            if (now - float(cached["checked_at"])) < (ttl_hours * 3600.0) and cached.get("remote_version"):
                return str(cached["remote_version"]), True

    fetched_ver, err = fetch_remote_version(remote_url, timeout=timeout)
    if err or not fetched_ver:
        return None, False

    try:
        with open(cache_path, "w", encoding="utf-8") as f:
            json.dump({"checked_at": now, "remote_version": fetched_ver}, f)
    except Exception:
        pass
    return fetched_ver, False


def run_project_check(target_root, remote_url, ttl_hours=1.0, timeout=2.5, skip_local_global=False):
    target_root = os.path.abspath(target_root)
    manifest_path = os.path.join(target_root, ".agents", "forge_manifest.json")
    manifest = read_json_safe(manifest_path)

    result = {
        "ok": True,
        "mode": "project-check",
        "target_root": target_root,
        "local_version": None,
        "local_global_version": None,
        "remote_version": None,
        "latest_version": None,
        "cached": False,
        "status": "NO_MANIFEST",
        "message": "",
    }

    if not manifest:
        return result

    local_ver = str(manifest.get("forge_version") or "").strip() or None
    result["local_version"] = local_ver
    if not local_ver:
        return result

    # 1. Local-First (0 ms jaringan, bekerja 100% offline terhadap FORGE global di laptop)
    local_global_ver = None if skip_local_global else discover_local_global_version()
    result["local_global_version"] = local_global_ver

    # 2. Remote GitHub (cache bersama di temp OS)
    remote_ver, was_cached = get_cached_remote_version(remote_url, ttl_hours=ttl_hours, timeout=timeout)
    result["remote_version"] = remote_ver
    result["cached"] = was_cached

    # Pilih versi terbaru dari max(local_global_ver, remote_ver)
    latest_ver = local_global_ver
    if remote_ver and (latest_ver is None or parse_semver(remote_ver) > parse_semver(latest_ver)):
        latest_ver = remote_ver
    result["latest_version"] = latest_ver

    if latest_ver is None:
        result["status"] = "OFFLINE_SKIPPED"
        return result

    if parse_semver(latest_ver) > parse_semver(local_ver):
        result["status"] = "UPDATE_AVAILABLE"
        result["message"] = (
            f"ℹ️ Pembaruan FORGE tersedia: v{local_ver} → v{latest_ver}. "
            "Jalankan `/forge-update` kapan pun kamu siap menyelaraskan konstitusi proyek ini."
        )
    else:
        result["status"] = "UP_TO_DATE"
    return result


def run_session_hook(forge_root=None, remote_url=DEFAULT_REMOTE_PLUGIN_URL, ttl_hours=1.0, timeout=2.0):
    """Handler resmi Antigravity SessionStart Hook (Local-First + GitHub 1h cache, fail-open, strict protojson)."""
    try:
        raw_stdin = sys.stdin.read() if not sys.stdin.isatty() else ""
        payload = json.loads(raw_stdin) if raw_stdin.strip() else {}
    except Exception:
        return {}

    candidates = []
    ws_paths = payload.get("workspacePaths")
    if isinstance(ws_paths, list):
        candidates.extend(str(p) for p in ws_paths if p)
    if payload.get("cwd"):
        candidates.append(str(payload["cwd"]))

    # Kumpulkan dulu proyek FORGE valid agar proyek non-FORGE tidak pernah menyentuh jaringan
    forge_projects = []
    seen = set()
    for ws in candidates:
        abs_ws = os.path.abspath(ws)
        norm = os.path.normcase(abs_ws)
        if norm in seen:
            continue
        seen.add(norm)

        # Lewati jika workspace adalah repositori FORGE sendiri
        ws_plugin = read_json_safe(os.path.join(abs_ws, "plugin.json"))
        if ws_plugin and ws_plugin.get("name") == "forge-constitution":
            continue

        manifest = read_json_safe(os.path.join(abs_ws, ".agents", "forge_manifest.json"))
        if not manifest:
            continue

        local_ver = str(manifest.get("forge_version") or "").strip()
        if local_ver:
            forge_projects.append(local_ver)

    if not forge_projects:
        return {}

    local_global_ver = discover_local_global_version(explicit_forge_root=forge_root)
    remote_ver, _ = get_cached_remote_version(remote_url, ttl_hours=ttl_hours, timeout=timeout)

    latest_ver = local_global_ver
    if remote_ver and (latest_ver is None or parse_semver(remote_ver) > parse_semver(latest_ver)):
        latest_ver = remote_ver

    if not latest_ver:
        return {}

    for local_ver in forge_projects:
        if parse_semver(latest_ver) > parse_semver(local_ver):
            if remote_ver and (not local_global_ver or parse_semver(remote_ver) > parse_semver(local_global_ver)):
                notice = (
                    f"FORGE Update Notice: Konstitusi lokal proyek ini berada di v{local_ver}, "
                    f"sedangkan rilis FORGE terbaru di GitHub sudah v{latest_ver}"
                    f"{f' (plugin lokal laptop: v{local_global_ver})' if local_global_ver else ''}. "
                    "Selipkan tepat 1 baris info ringan di akhir respons pertamamu bahwa `/forge-update` tersedia "
                    "(yang otomatis menarik rilis terbaru dari GitHub terlebih dahulu; jangan mengganggu tugas utama pengguna)."
                )
            else:
                notice = (
                    f"FORGE Update Notice: Konstitusi lokal proyek ini berada di v{local_ver}, "
                    f"sedangkan plugin FORGE global di laptop sudah v{latest_ver}. "
                    "Selipkan tepat 1 baris info ringan di akhir respons pertamamu bahwa `/forge-update` tersedia "
                    "untuk menyelaraskan konstitusi proyek ini (jangan mengganggu atau menghentikan tugas utama pengguna)."
                )
            return {
                "injectSteps": [
                    {
                        "systemMessage": {
                            "systemMessage": notice
                        }
                    }
                ]
            }

    return {}


def main():
    parser = argparse.ArgumentParser(description="FORGE Lightweight Fail-Open Update Sync & Checker (Pure Stdlib).")
    parser.add_argument("--mode", choices=["plugin-sync", "project-check", "session-hook"], required=True)
    parser.add_argument(
        "--forge-root",
        default=os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..")),
        help="Path ke root direktori plugin FORGE (untuk --mode plugin-sync / session-hook)",
    )
    parser.add_argument("--target-root", default=".", help="Path ke root proyek target (untuk --mode project-check)")
    parser.add_argument("--remote-url", default=DEFAULT_REMOTE_PLUGIN_URL, help="URL raw plugin.json remote (opsional)")
    parser.add_argument("--ttl-hours", type=float, default=1.0, help="Cooldown cache jam untuk cek remote GitHub (default: 1)")
    parser.add_argument("--timeout", type=float, default=2.0, help="Timeout jaringan/git dalam detik (default: 2.0)")
    parser.add_argument("--skip-local-global", action="store_true", help="Lewati cek plugin.json lokal (khusus pengujian remote)")
    parser.add_argument("--json", action="store_true", help="Output JSON terstruktur")
    args = parser.parse_args()

    if args.mode == "session-hook":
        out = run_session_hook(
            forge_root=args.forge_root,
            remote_url=args.remote_url,
            ttl_hours=args.ttl_hours,
            timeout=args.timeout,
        )
        print(json.dumps(out, ensure_ascii=False))
        sys.exit(0)

    if args.mode == "plugin-sync":
        report = run_plugin_sync(args.forge_root, args.remote_url, timeout=max(args.timeout, 4.0))
    else:
        report = run_project_check(
            args.target_root,
            args.remote_url,
            ttl_hours=args.ttl_hours,
            timeout=args.timeout,
            skip_local_global=args.skip_local_global,
        )

    if args.json:
        print(json.dumps(report, indent=2, ensure_ascii=False))
    elif report.get("message"):
        print(report["message"])

    # Selalu fail-open Exit 0 agar tidak pernah memblokir sesi developer
    sys.exit(0)


if __name__ == "__main__":
    main()
