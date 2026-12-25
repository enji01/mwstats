import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const COUNTRY_PREFIX_RE =
  /^(uss|rf|cn|hms|roks|js|ijn|fs|it|fgs|bap|ins|htms|br|brp|arm|tcg|sns|kri|kdz|hmas|hs|km|bns|kris)/;

const EXPLICIT_ALIASES = {
  ships: {
    admiralharlamov: "rf-admiral-kharlamov",
    admiralpanteleev: "rf-bpk-admiral-panteleyev",
    cgn41arkansas: "uss-arkansas-cgn-41",
    chang: "htms-chang-lpd-792",
    ddx: "it-ddx",
    jss: "roks-jss",
    k239belgorod: "rf-belgorod-k-329",
    project2164e: "cn-project-1164e",
    project941bis: "rf-atakrp-941-bis",
    projectccg90: "cn-project-cg90",
    projectssa: "cn-ssa",
    r91charlesdegaulle: "fs-charles-de-gaulle-r91",
    racingtanker: "oil-tanker",
    s5class: "s5",
    straj: "rf-strazh",
    type054: "cn-type-054a-jiangkai-ii",
    type956e: "cn-type-956e-hangzhou",
    type956em: "cn-type-956em-ningbo",
    yamato: "ijn-yamato",
  },
  modules: {},
  aircraft: {},
  uuvs: {},
};

function normalize(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function stripCountryPrefix(normStr) {
  return normStr.replace(COUNTRY_PREFIX_RE, "");
}

function stripSlugHash(slug) {
  return String(slug || "").replace(/-[a-z0-9]{8}$/, "");
}

function buildFileIndex(folderName) {
  const dir = path.join(process.cwd(), "public", "assets", folderName);
  if (!fs.existsSync(dir)) return new Map();
  const files = fs
    .readdirSync(dir)
    .filter((f) => /\.(avif|webp|png|jpe?g)$/i.test(f));

  const byNorm = new Map();
  for (const file of files) {
    const base = file.replace(/\.[^.]+$/, "");
    byNorm.set(normalize(base), {
      file,
      publicPath: `/assets/${folderName}/${file}`,
    });
  }
  return byNorm;
}

function resolveBestAssetPath(item, folderName, fileIndex) {
  const defaultPath = `/assets/${folderName}/${item.slug}.png`;
  if (fileIndex.size === 0) return defaultPath;

  const aliases = EXPLICIT_ALIASES[folderName] || {};
  const slugBase = stripSlugHash(item.slug);
  const normSlugFull = normalize(item.slug);
  const normSlugBase = normalize(slugBase);
  const normName = normalize(item.name);
  const strippedName = stripCountryPrefix(normName);
  const strippedSlug = stripCountryPrefix(normSlugBase);

  // 1. Explicit alias table
  const reservedFiles = new Set();
  for (const [aliasKey, targetSlugBase] of Object.entries(aliases)) {
    if (fileIndex.has(aliasKey)) {
      reservedFiles.add(aliasKey);
      if (slugBase === targetSlugBase) {
        return fileIndex.get(aliasKey).publicPath;
      }
    }
  }

  // 2. Exact match on full/base slug, name, or country-stripped name/slug
  for (const candidate of [
    normSlugFull,
    normSlugBase,
    normName,
    strippedName,
    strippedSlug,
  ]) {
    if (candidate && fileIndex.has(candidate) && !reservedFiles.has(candidate)) {
      return fileIndex.get(candidate).publicPath;
    }
  }

  // 3. Longest unambiguous non-reserved substring match
  const matches = [];
  for (const [fileNorm, entry] of fileIndex.entries()) {
    if (reservedFiles.has(fileNorm) || fileNorm.length < 4) continue;
    if (normName.includes(fileNorm) || normSlugBase.includes(fileNorm)) {
      matches.push({ fileNorm, entry });
    }
  }
  if (matches.length === 1) {
    return matches[0].entry.publicPath;
  }
  if (matches.length > 1) {
    matches.sort((a, b) => b.fileNorm.length - a.fileNorm.length);
    if (
      matches[0].fileNorm.length >= matches[1].fileNorm.length + 3 &&
      strippedName.startsWith(matches[0].fileNorm)
    ) {
      return matches[0].entry.publicPath;
    }
  }

  return defaultPath;
}

export function syncLocalAssetsToCatalog() {
  const catalogPath = path.join(
    process.cwd(),
    "src",
    "db",
    "seed",
    "catalog.json"
  );
  const dataset = JSON.parse(fs.readFileSync(catalogPath, "utf-8"));

  const shipsFiles = buildFileIndex("ships");
  const modulesFiles = buildFileIndex("modules");
  const aircraftFiles = buildFileIndex("aircraft");
  const uuvFiles = buildFileIndex("uuvs");

  let shipUpdates = 0;
  let moduleUpdates = 0;
  let aircraftUpdates = 0;
  let uuvUpdates = 0;

  for (const ship of dataset.ships) {
    const next = resolveBestAssetPath(ship, "ships", shipsFiles);
    if (next !== ship.imagePath) shipUpdates++;
    ship.imagePath = next;
  }
  for (const mod of dataset.modules) {
    const next = resolveBestAssetPath(mod, "modules", modulesFiles);
    if (next !== mod.imagePath) moduleUpdates++;
    mod.imagePath = next;
  }
  for (const air of dataset.aircraft) {
    const next = resolveBestAssetPath(air, "aircraft", aircraftFiles);
    if (next !== air.imagePath) aircraftUpdates++;
    air.imagePath = next;
  }
  for (const uuv of dataset.uuvs) {
    const next = resolveBestAssetPath(uuv, "uuvs", uuvFiles);
    if (next !== uuv.imagePath) uuvUpdates++;
    uuv.imagePath = next;
  }

  fs.writeFileSync(catalogPath, JSON.stringify(dataset, null, 2) + "\n", "utf-8");

  return {
    shipUpdates,
    moduleUpdates,
    aircraftUpdates,
    uuvUpdates,
    shipsWithLocalFile: dataset.ships.filter((s) =>
      fs.existsSync(path.join(process.cwd(), "public", s.imagePath.replace(/^\//, "")))
    ).length,
  };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  const summary = syncLocalAssetsToCatalog();
  console.log("Local assets synced to catalog.json:", summary);
}
