import fs from "node:fs";
import path from "node:path";

const BASE = "https://mwstats.info";
const CONCURRENCY = 16;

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
  return decodeHtmlEntities(str.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

function extractTagContext(html, tag) {
  const re = new RegExp(`<${tag}[^>]*v-bind:context="([^"]*)"`, "i");
  const m = html.match(re);
  if (!m) return null;
  return JSON.parse(decodeHtmlEntities(m[1]));
}

function parseCharacteristicsTable(html) {
  const rows = [
    ...html.matchAll(
      /<tr class="detail-view__characteristics-item">\s*<td[^>]*>([\s\S]*?)<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>\s*<\/tr>/gi
    ),
  ];
  const all = {};
  for (const r of rows) {
    const k = stripTags(r[1]);
    const v = stripTags(r[2]);
    if (k) all[k] = v;
  }
  return all;
}

function parseOverview(html) {
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const name = h1 ? stripTags(h1[1]) : "";
  const descMatch = html.match(/<p class="detail-view__description"[^>]*>([\s\S]*?)<\/p>/i) ||
    html.match(/<div class="detail-view__description"[^>]*>([\s\S]*?)<\/div>/i);
  const description = descMatch ? stripTags(descMatch[1]) : "";
  return { name, description };
}

function parseSmallCardSlots(html) {
  const modulesSectionMatch = html.match(/<h2[^>]*>\s*Modules\s*<\/h2>([\s\S]*?)(?:<h2[^>]*>|<\/main>|$)/i);
  if (!modulesSectionMatch) return [];
  const sectionHtml = modulesSectionMatch[1];
  const blocks = sectionHtml.split('<div class="small-card">').slice(1);
  const slots = [];
  blocks.forEach((b, idx) => {
    const hrefMatch = b.match(/href="(https:\/\/mwstats\.info\/(modules|aircraft|uuvs)\/[^"]+)"/i);
    if (!hrefMatch) return;
    const fullUrl = hrefMatch[1].split("?")[0];
    const parts = new URL(fullUrl).pathname.split("/").filter(Boolean);
    let itemKind = "module";
    let slotCategory = "";
    let slug = "";
    if (parts[0] === "modules" && parts.length === 3) {
      itemKind = "module";
      slotCategory = parts[1];
      slug = parts[2];
    } else if (parts[0] === "aircraft" && parts.length === 3) {
      itemKind = "aircraft";
      slotCategory = parts[1];
      slug = parts[2];
    } else if (parts[0] === "uuvs" && parts.length === 2) {
      itemKind = "uuv";
      slotCategory = "uuv";
      slug = parts[1];
    } else {
      return;
    }

    const countMatch = b.match(/small-card__count">(\d+)X</i);
    const count = countMatch ? Number(countMatch[1]) : 1;
    const locked = b.includes("small-card__locked");

    let rarity = "Common";
    if (b.includes("rarity-triangle--rarity-4")) rarity = "Legendary";
    else if (b.includes("rarity-triangle--rarity-3")) rarity = "Epic";
    else if (b.includes("rarity-triangle--rarity-2")) rarity = "Rare";
    else if (b.includes("rarity-triangle--rarity-1")) rarity = "Enhanced";

    // Extract default item name from card body link or title
    const cardLinks = [...b.matchAll(/<a[^>]*>([\s\S]*?)<\/a>/gi)]
      .map((m) => stripTags(m[1]))
      .filter((t) => t && t !== "View");
    const defaultItemName = cardLinks[cardLinks.length - 1] || slug;

    slots.push({
      slotOrder: idx,
      slotCategory,
      itemKind,
      count,
      locked,
      defaultItemSlug: slug,
      defaultItemName,
      defaultItemRarity: rarity,
      _sourceUrl: fullUrl,
    });
  });
  return slots;
}

async function fetchTextWithRetry(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": "mwstats-local-seeder/1.0" } });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return await res.text();
    } catch (err) {
      if (i === retries - 1) throw err;
      await new Promise((r) => setTimeout(r, 400 * (i + 1)));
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
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

function splitCharacteristicsAndShop(raw) {
  const shopKeys = new Set(["Required player level", "Buy price", "Sell price", "Compensation", "Required player status", "Market price"]);
  const characteristics = {};
  const shop = {};
  for (const [k, v] of Object.entries(raw)) {
    if (shopKeys.has(k)) shop[k] = v;
    else characteristics[k] = v;
  }
  return { characteristics, shop };
}

function simplifyStats(statsObj) {
  const out = {};
  for (const [k, v] of Object.entries(statsObj || {})) {
    if (!v || typeof v !== "object") continue;
    const entry = {};
    if (v.base && typeof v.base === "object") entry.base = v.base.raw ?? v.base.formatted ?? null;
    if (v.max && typeof v.max === "object") entry.max = v.max.raw ?? v.max.formatted ?? null;
    if (v.unit && typeof v.unit === "object") entry.unit = v.unit.raw ?? null;
    if (Object.keys(entry).length > 0) out[k] = entry;
  }
  return out;
}

async function collectListingUrls(basePath, itemPattern) {
  const urls = new Set();
  for (let page = 1; page <= 60; page++) {
    const html = await fetchTextWithRetry(`${BASE}${basePath}?page=${page}`);
    const matches = [...html.matchAll(itemPattern)].map((m) => m[0].split("?")[0]);
    if (matches.length === 0) break;
    let added = 0;
    for (const u of matches) {
      if (!urls.has(u)) {
        urls.add(u);
        added++;
      }
    }
    if (added === 0 || !html.includes(`page=${page + 1}`)) break;
  }
  return [...urls];
}

async function main() {
  console.log("1. Mengambil sitemap.xml dan listing UUVs dari mwstats.info...");
  const sitemapXml = await fetchTextWithRetry(`${BASE}/sitemap.xml`);
  const sitemapLocs = [...sitemapXml.matchAll(/<loc>(https:\/\/mwstats\.info\/[^<]+)<\/loc>/g)]
    .map((m) => m[1])
    .filter((u) => !u.includes("?lang="));

  const shipUrls = new Set();
  const moduleUrls = new Set();
  const aircraftUrls = new Set();
  const uuvUrls = new Set();

  for (const u of sitemapLocs) {
    const p = new URL(u).pathname.split("/").filter(Boolean);
    if (p[0] === "ships" && p.length === 2) shipUrls.add(u);
    else if (p[0] === "modules" && p.length === 3) moduleUrls.add(u);
    else if (p[0] === "aircraft" && p.length === 3) aircraftUrls.add(u);
    else if (p[0] === "uuvs" && p.length === 2) uuvUrls.add(u);
  }

  // Paginated listing sweep for UUVs (ensures all 16 UUVs are included)
  const extraUuvs = await collectListingUrls("/uuvs", /https:\/\/mwstats\.info\/uuvs\/[a-z0-9-]+/gi);
  extraUuvs.forEach((u) => uuvUrls.add(u));

  console.log(`   Target awal -> Ships: ${shipUrls.size}, Modules: ${moduleUrls.size}, Aircraft: ${aircraftUrls.size}, UUVs: ${uuvUrls.size}`);

  // Parse all Ships first so we also discover any linked slot URLs missing from sitemap
  console.log("2. Mengekstrak seluruh Ships...");
  const shipsRaw = await mapLimit([...shipUrls], CONCURRENCY, async (url) => {
    const html = await fetchTextWithRetry(url);
    const slug = url.split("/").pop();
    const { name, description } = parseOverview(html);
    const allChars = parseCharacteristicsTable(html);
    const { characteristics, shop } = splitCharacteristicsAndShop(allChars);
    const statsCtx = extractTagContext(html, "ship-statistics");
    const slots = parseSmallCardSlots(html);

    for (const s of slots) {
      if (s.itemKind === "module") moduleUrls.add(s._sourceUrl);
      else if (s.itemKind === "aircraft") aircraftUrls.add(s._sourceUrl);
      else if (s.itemKind === "uuv") uuvUrls.add(s._sourceUrl);
    }

    return {
      slug,
      name: name || slug,
      description,
      type: allChars.Type || "Unknown",
      rarity: allChars.Rarity || "Common",
      tier: allChars.Tier || "III",
      country: allChars.Country || "",
      bonus: allChars.Bonus || "",
      howToObtain: allChars["How to obtain"] || "",
      imagePath: `/assets/ships/${slug}.png`,
      characteristics,
      shop,
      stats: simplifyStats(statsCtx?.stats),
      slots: slots.map(({ _sourceUrl, ...rest }) => rest),
    };
  });

  console.log(`3. Mengekstrak seluruh Modules (${moduleUrls.size})...`);
  const modulesRaw = await mapLimit([...moduleUrls], CONCURRENCY, async (url) => {
    const html = await fetchTextWithRetry(url);
    const parts = new URL(url).pathname.split("/").filter(Boolean);
    const category = parts[1];
    const slug = parts[2];
    const { name } = parseOverview(html);
    const allChars = parseCharacteristicsTable(html);
    const { characteristics, shop } = splitCharacteristicsAndShop(allChars);
    const subCtx = extractTagContext(html, "subsystem-statistics");
    const weapons = subCtx?.weapons || [];

    const dpmBase = weapons.reduce((acc, w) => acc + Number(w.dpm?.base?.raw || 0), 0);
    const dpmMax = weapons.reduce((acc, w) => acc + Number(w.dpm?.max?.raw || 0), 0);
    const burstBase = weapons.reduce((acc, w) => acc + Number(w.burstDamage?.base?.raw || 0), 0);
    const burstMax = weapons.reduce((acc, w) => acc + Number(w.burstDamage?.max?.raw || 0), 0);
    const targetStr = allChars.Target || "";

    return {
      slug,
      name: name || slug,
      category,
      subcategory: allChars.Type || category,
      rarity: allChars.Rarity || "Common",
      tier: allChars.Tier || "III",
      country: allChars.Country || "",
      controlType: allChars["Control type"] || "",
      target: targetStr,
      canTargetSurface: /surface/i.test(targetStr),
      canTargetAir: /air/i.test(targetStr),
      canTargetUnderwater: /underwater/i.test(targetStr),
      underwaterLaunch: allChars["Underwater launch"] || "No",
      howToObtain: allChars["How to obtain"] || "",
      imagePath: `/assets/modules/${slug}.png`,
      dpmBase,
      dpmMax,
      burstBase,
      burstMax,
      characteristics,
      shop,
      stats: {
        weapons: weapons.map((w) => simplifyStats(w)),
      },
    };
  });

  const moduleMap = new Map(modulesRaw.map((m) => [m.slug, m]));

  console.log(`4. Mengekstrak seluruh Aircraft (${aircraftUrls.size})...`);
  const aircraftRaw = await mapLimit([...aircraftUrls], CONCURRENCY, async (url) => {
    const html = await fetchTextWithRetry(url);
    const parts = new URL(url).pathname.split("/").filter(Boolean);
    const category = parts[1];
    const slug = parts[2];
    const { name } = parseOverview(html);
    const allChars = parseCharacteristicsTable(html);
    const { characteristics, shop } = splitCharacteristicsAndShop(allChars);
    const airCtx = extractTagContext(html, "aircraft-statistics");
    const s = airCtx?.stats || {};
    const weapons = parseSmallCardSlots(html).map(({ _sourceUrl, ...rest }) => rest);

    return {
      slug,
      name: name || slug,
      category,
      rarity: allChars.Rarity || "Common",
      tier: allChars.Tier || "III",
      country: allChars.Country || "",
      howToObtain: allChars["How to obtain"] || "",
      imagePath: `/assets/aircraft/${slug}.png`,
      dpmBase: Number(s.totalDpm?.base?.raw || 0),
      dpmMax: Number(s.totalDpm?.max?.raw || 0),
      dpmSurfaceBase: Number(s.totalDpmSurface?.base?.raw || 0),
      dpmSurfaceMax: Number(s.totalDpmSurface?.max?.raw || 0),
      dpmAirBase: Number(s.totalDpmAir?.base?.raw || 0),
      dpmAirMax: Number(s.totalDpmAir?.max?.raw || 0),
      dpmUnderwaterBase: Number(s.totalDpmUnderwater?.base?.raw || 0),
      dpmUnderwaterMax: Number(s.totalDpmUnderwater?.max?.raw || 0),
      burstBase: Number(s.totalBurstDamage?.base?.raw || 0),
      burstMax: Number(s.totalBurstDamage?.max?.raw || 0),
      burstSurfaceBase: Number(s.burstDamageBaseSurface?.base?.raw || 0),
      burstSurfaceMax: Number(s.burstDamageBaseSurface?.max?.raw || 0),
      burstAirBase: Number(s.burstDamageBaseAir?.base?.raw || 0),
      burstAirMax: Number(s.burstDamageBaseAir?.max?.raw || 0),
      burstUnderwaterBase: Number(s.burstDamageBaseUnderwater?.base?.raw || 0),
      burstUnderwaterMax: Number(s.burstDamageBaseUnderwater?.max?.raw || 0),
      characteristics,
      shop,
      stats: simplifyStats(s),
      weapons,
    };
  });

  console.log(`5. Mengekstrak seluruh Unmanned Vessels (${uuvUrls.size})...`);
  const uuvsRaw = await mapLimit([...uuvUrls], CONCURRENCY, async (url) => {
    const html = await fetchTextWithRetry(url);
    const slug = url.split("/").pop();
    const { name } = parseOverview(html);
    const allChars = parseCharacteristicsTable(html);
    const { characteristics, shop } = splitCharacteristicsAndShop(allChars);
    const uuvCtx = extractTagContext(html, "uuv-statistics");
    const s = uuvCtx?.stats || {};
    const slots = parseSmallCardSlots(html).map(({ _sourceUrl, ...rest }) => rest);

    // Compute UUV Base & Max DPM + Burst from its equipped modules for complete upgrade accuracy
    let dpmBase = 0, dpmMax = 0, dpmSurfaceBase = 0, dpmSurfaceMax = 0, dpmAirBase = 0, dpmAirMax = 0, dpmUnderwaterBase = 0, dpmUnderwaterMax = 0;
    let burstBase = 0, burstMax = 0, burstSurfaceBase = 0, burstSurfaceMax = 0, burstAirBase = 0, burstAirMax = 0, burstUnderwaterBase = 0, burstUnderwaterMax = 0;

    for (const slot of slots) {
      const m = moduleMap.get(slot.defaultItemSlug);
      if (!m) continue;
      const c = slot.count || 1;
      dpmBase += c * m.dpmBase;
      dpmMax += c * m.dpmMax;
      burstBase += c * m.burstBase;
      burstMax += c * m.burstMax;
      if (m.canTargetSurface) {
        dpmSurfaceBase += c * m.dpmBase;
        dpmSurfaceMax += c * m.dpmMax;
        burstSurfaceBase += c * m.burstBase;
        burstSurfaceMax += c * m.burstMax;
      }
      if (m.canTargetAir) {
        dpmAirBase += c * m.dpmBase;
        dpmAirMax += c * m.dpmMax;
        burstAirBase += c * m.burstBase;
        burstAirMax += c * m.burstMax;
      }
      if (m.canTargetUnderwater) {
        dpmUnderwaterBase += c * m.dpmBase;
        dpmUnderwaterMax += c * m.dpmMax;
        burstUnderwaterBase += c * m.burstBase;
        burstUnderwaterMax += c * m.burstMax;
      }
    }

    if (dpmBase === 0 && s.totalDpm?.base?.raw) {
      dpmBase = Number(s.totalDpm.base.raw || 0);
      dpmMax = Number(s.totalDpm.max?.raw || dpmBase);
      dpmSurfaceBase = Number(s.totalDpmSurface?.base?.raw || 0);
      dpmSurfaceMax = Number(s.totalDpmSurface?.max?.raw || dpmSurfaceBase);
      dpmAirBase = Number(s.totalDpmAir?.base?.raw || 0);
      dpmAirMax = Number(s.totalDpmAir?.max?.raw || dpmAirBase);
      dpmUnderwaterBase = Number(s.totalDpmUnderwater?.base?.raw || 0);
      dpmUnderwaterMax = Number(s.totalDpmUnderwater?.max?.raw || dpmUnderwaterBase);
    }

    return {
      slug,
      name: name || slug,
      type: allChars.Type || "Unmanned Surface Vessel",
      rarity: allChars.Rarity || "Common",
      tier: allChars.Tier || "III",
      country: allChars.Country || "",
      howToObtain: allChars["How to obtain"] || "",
      imagePath: `/assets/uuvs/${slug}.png`,
      dpmBase,
      dpmMax,
      dpmSurfaceBase,
      dpmSurfaceMax,
      dpmAirBase,
      dpmAirMax,
      dpmUnderwaterBase,
      dpmUnderwaterMax,
      burstBase,
      burstMax,
      burstSurfaceBase,
      burstSurfaceMax,
      burstAirBase,
      burstAirMax,
      burstUnderwaterBase,
      burstUnderwaterMax,
      characteristics,
      shop,
      stats: simplifyStats(s),
      slots,
    };
  });

  shipsRaw.sort((a, b) => a.name.localeCompare(b.name));
  modulesRaw.sort((a, b) => a.name.localeCompare(b.name));
  aircraftRaw.sort((a, b) => a.name.localeCompare(b.name));
  uuvsRaw.sort((a, b) => a.name.localeCompare(b.name));

  const outPath = path.join(process.cwd(), "src", "db", "seed", "catalog.json");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const payload = {
    version: "mwstats-v0.110.2",
    extractedAt: new Date().toISOString().slice(0, 10),
    ships: shipsRaw,
    modules: modulesRaw,
    aircraft: aircraftRaw,
    uuvs: uuvsRaw,
  };
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), "utf-8");
  console.log(`SELESAI! Tersimpan di ${outPath}`);
  console.log(`Ringkasan -> Ships: ${shipsRaw.length}, Modules: ${modulesRaw.length}, Aircraft: ${aircraftRaw.length}, UUVs: ${uuvsRaw.length}`);
}

main().catch((err) => {
  console.error("Ekstraksi gagal:", err);
  process.exit(1);
});
