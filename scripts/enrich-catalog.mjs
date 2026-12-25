import fs from "node:fs";
import path from "node:path";

const BASE = "https://mwstats.info";
const CONCURRENCY = 24;

function decodeHtmlEntities(str) {
  return str
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");
}

function stripTags(str) {
  return decodeHtmlEntities(
    str.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
  );
}

async function fetchTextWithRetry(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "mwstats-local-enricher/1.0" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return await res.text();
    } catch (err) {
      if (i === retries - 1) throw err;
      await new Promise((r) => setTimeout(r, 300 * (i + 1)));
    }
  }
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let nextIdx = 0;
  async function worker() {
    while (nextIdx < items.length) {
      const i = nextIdx++;
      results[i] = await fn(items[i], i);
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, worker)
  );
  return results;
}

function parseDescription(html) {
  const m = html.match(
    /<div class="detail-view__name-card-description"[^>]*>([\s\S]*?)<\/div>/i
  );
  return m ? stripTags(m[1]) : "";
}

async function collectOrderedSlugs(basePath, slugRegex) {
  const slugs = [];
  const seen = new Set();
  for (let page = 1; page <= 80; page++) {
    const html = await fetchTextWithRetry(`${BASE}${basePath}?page=${page}`);
    const matches = [...html.matchAll(slugRegex)].map((m) => m[1]);
    let added = 0;
    for (const slug of matches) {
      if (!seen.has(slug)) {
        seen.add(slug);
        slugs.push(slug);
        added++;
      }
    }
    if (added === 0 || !html.includes(`page=${page + 1}`)) break;
  }
  return slugs;
}

const MONTH_MAP = {
  january: 1,
  february: 2,
  march: 3,
  april: 4,
  may: 5,
  june: 6,
  july: 7,
  august: 8,
  september: 9,
  october: 10,
  november: 11,
  december: 12,
};

function parseDateScore(dateStr) {
  if (!dateStr || typeof dateStr !== "string") return 0;
  const parts = dateStr.trim().toLowerCase().split(/\s+/);
  if (parts.length === 2) {
    const m = MONTH_MAP[parts[0]] ?? 0;
    const y = Number(parts[1]) || 0;
    return y * 100 + m;
  }
  const yOnly = Number(dateStr.trim());
  return Number.isFinite(yOnly) ? yOnly * 100 : 0;
}

async function main() {
  const catalogPath = path.join(process.cwd(), "src", "db", "seed", "catalog.json");
  const dataset = JSON.parse(fs.readFileSync(catalogPath, "utf-8"));

  console.log("1. Mengambil urutan rilis resmi dari listing mwstats.info...");
  const shipSlugsOrdered = await collectOrderedSlugs(
    "/ships",
    /href="https:\/\/mwstats\.info\/ships\/([a-z0-9-]+)(?:\?[^"]*)?"/gi
  );
  const shipOrderMap = new Map(shipSlugsOrdered.map((s, i) => [s, i]));

  const moduleCats = [
    "missile-battery",
    "cannon",
    "grenade-launcher",
    "torpedo",
    "autocannon",
    "air-defence",
  ];
  const moduleOrderMap = new Map();
  let modOffset = 0;
  for (const cat of moduleCats) {
    const list = await collectOrderedSlugs(
      `/modules/${cat}`,
      new RegExp(`href="https://mwstats\\.info/modules/${cat}/([a-z0-9-]+)(?:\\?[^"]*)?"`, "gi")
    );
    list.forEach((s, idx) => moduleOrderMap.set(s, modOffset + idx));
    modOffset += list.length + 100;
  }

  const aircraftCats = [
    "helicopter",
    "fighter",
    "strike-fighter",
    "drone",
    "bomber",
  ];
  const aircraftOrderMap = new Map();
  let airOffset = 0;
  for (const cat of aircraftCats) {
    const list = await collectOrderedSlugs(
      `/aircraft/${cat}`,
      new RegExp(`href="https://mwstats\\.info/aircraft/${cat}/([a-z0-9-]+)(?:\\?[^"]*)?"`, "gi")
    );
    list.forEach((s, idx) => aircraftOrderMap.set(s, airOffset + idx));
    airOffset += list.length + 100;
  }

  const uuvSlugsOrdered = await collectOrderedSlugs(
    "/uuvs",
    /href="https:\/\/mwstats\.info\/uuvs\/([a-z0-9-]+)(?:\?[^"]*)?"/gi
  );
  const uuvOrderMap = new Map(uuvSlugsOrdered.map((s, i) => [s, i]));

  console.log(
    `   Order extracted -> ships:${shipOrderMap.size}, modules:${moduleOrderMap.size}, aircraft:${aircraftOrderMap.size}, uuvs:${uuvOrderMap.size}`
  );

  console.log("2. Mengambil deskripsi seluruh Ships, Modules, Aircraft, UUVs...");
  await mapLimit(dataset.ships, CONCURRENCY, async (ship) => {
    const html = await fetchTextWithRetry(`${BASE}/ships/${ship.slug}`);
    const desc = parseDescription(html);
    if (desc) ship.description = desc;
    ship.releaseOrder = shipOrderMap.has(ship.slug)
      ? shipOrderMap.get(ship.slug)
      : 100000 - parseDateScore(ship.characteristics?.Date);
  });

  await mapLimit(dataset.modules, CONCURRENCY, async (mod) => {
    const html = await fetchTextWithRetry(`${BASE}/modules/${mod.category}/${mod.slug}`);
    const desc = parseDescription(html);
    mod.description = desc || "";
    mod.releaseOrder = moduleOrderMap.has(mod.slug)
      ? moduleOrderMap.get(mod.slug)
      : 100000 - parseDateScore(mod.characteristics?.Date);
  });

  await mapLimit(dataset.aircraft, CONCURRENCY, async (air) => {
    const html = await fetchTextWithRetry(`${BASE}/aircraft/${air.category}/${air.slug}`);
    const desc = parseDescription(html);
    air.description = desc || "";
    air.releaseOrder = aircraftOrderMap.has(air.slug)
      ? aircraftOrderMap.get(air.slug)
      : 100000 - parseDateScore(air.characteristics?.Date);
  });

  await mapLimit(dataset.uuvs, CONCURRENCY, async (uuv) => {
    const html = await fetchTextWithRetry(`${BASE}/uuvs/${uuv.slug}`);
    const desc = parseDescription(html);
    uuv.description = desc || "";
    uuv.releaseOrder = uuvOrderMap.has(uuv.slug)
      ? uuvOrderMap.get(uuv.slug)
      : 100000 - parseDateScore(uuv.characteristics?.Date);
  });

  fs.writeFileSync(catalogPath, JSON.stringify(dataset, null, 2) + "\n", "utf-8");
  console.log("Selesai memperkaya catalog.json!", {
    shipsWithDesc: dataset.ships.filter((s) => s.description).length,
    modulesWithDesc: dataset.modules.filter((m) => m.description).length,
    aircraftWithDesc: dataset.aircraft.filter((a) => a.description).length,
    uuvsWithDesc: dataset.uuvs.filter((u) => u.description).length,
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
