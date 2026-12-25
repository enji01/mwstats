import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const COUNTRY_PREFIX_RE =
  /^(uss|rf|cn|hms|roks|js|ijn|fs|it|fgs|bap|ins|htms|br|brp|arm|tcg|sns|kri|kdz|hmas|hs|km|bns|kris)/;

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

const EXPLICIT_ALIASES = {
  ships: {
    admiralgrigorovich: "rf-admiral-grigorovich",
    admiralharlamov: "rf-admiral-kharlamov",
    admiralkuznetzov: "rf-admiral-kuznetsov",
    admiralnahimov: "rf-admiral-nakhimov",
    admiralpanteleev: "rf-bpk-admiral-panteleyev",
    admiralushakov: "rf-admiral-ushakov",
    arleighburke: "uss-arleigh-burke-ddg-51",
    ashigara: "js-ashigara-ddg-178",
    bahiag40: "br-bahia-g40",
    barrakuda: "rf-barrakuda-945",
    benitojuarez: "arm-benito-juarez",
    breeze: "rf-breeze",
    cgn41arkansas: "uss-arkansas-cgn-41",
    chang: "htms-chang-lpd-792",
    chennai: "ins-chennai-dg-65",
    ddg993: "uss-kidd-ddg-993",
    ddx: "it-ddx",
    derzkiy: "rf-derzkiy",
    duncan: "hms-duncan-d37",
    f123: "f123",
    ffgx: "uss-ffgx",
    fortworth: "uss-fort-worth-lcs-3",
    geraldford: "uss-gerald-r-ford-cvn-78",
    giuseppegaribaldi: "it-giuseppe-garibaldi-c-551",
    golok: "kri-golok",
    gradsviyajinsk: "rf-grad-sviyazhsk",
    gravely: "uss-gravely-ddg-107",
    hayabusa: "js-hayabusa-pg-824",
    hurricane: "uss-hurricane-pc-3",
    independencelc2: "uss-independence-lcs-2",
    joserizal: "brp-jose-rizal-ffg-14",
    jss: "roks-jss",
    k239belgorod: "rf-belgorod-k-329",
    kddx: "roks-kddx-kdx-iv",
    kdxiiibatchi: "roks-sejong-the-great",
    kurama: "js-kurama-ddh-144",
    kursk: "rf-kursk-k-141",
    nimitz: "uss-nimitz-cvn-68",
    ohio: "uss-ohio-ssbn-726",
    portroyal: "uss-port-royal-cg-73",
    project2164e: "cn-project-1164e",
    project941bis: "rf-atakrp-941-bis",
    projectccg90: "cn-project-cg90",
    projectssa: "cn-ssa",
    queenelizabeth: "hms-queen-elizabeth",
    r91charlesdegaulle: "fs-charles-de-gaulle-r91",
    racingtanker: "oil-tanker",
    s41tiger: "s41-tiger-type-148",
    s5class: "s5",
    seawolf: "uss-seawolf-ssn-21",
    shandong: "cn-type-001a-shandong",
    sovetsk: "rf-sovetsk-karakurt",
    straj: "rf-strazh",
    trent: "hms-trent-p224",
    type022: "cn-type-022",
    type052d: "cn-type-052d-xiamen",
    type053h: "cn-type-053h-jiujiang",
    type053h2g: "cn-type-053h2g-jiangwei",
    type054: "cn-type-054a-jiangkai-ii",
    type055: "cn-type-055-renhai",
    type056: "cn-type-056a-huangshi",
    type075: "cn-type-075",
    type092: "cn-type-092",
    type094: "cn-type-094",
    type636: "cn-type-636",
    type956e: "cn-type-956e-hangzhou",
    type956em: "cn-type-956em-ningbo",
    ulyanovsk: "rf-atakr-ulyanovsk",
    varyag: "rf-varyag",
    vellagulf: "uss-vella-gulf-cg-72",
    xwind4000: "xwind-4000",
    yamato: "ijn-yamato",
    yaroslavmudryi: "rf-yaroslav-mudryi",
    yuriydolgorukiy: "rf-yuriy-dolgorukiy-k-535",
  },
  modules: {
    "40l70dardo": "melara-40l70-dardo-40mm",
    a192: "a-192-armat-130-mm",
    a200: "a-200-navigator-152-mm",
    a22: "a-22-140-mm",
    ak100: "ak-100-100-mm",
    ak130: "ak-130-130-mm",
    ak176ma: "ak-176ma-76-mm",
    aswrocket: "asw-rassvet",
    bofors57l70: "bofors-mk4-ma-40-mm",
    boforsm42: "bofors-m42-152mm",
    brahmos: "pj-10-brahmos",
    brahmos2: "brahmos-ii",
    bulava: "rsm-56-bulava",
    ch901launcher: "ch-901",
    emrg: "mark-9-emrg-280-mm",
    harpoon: "ugm-84-harpoon",
    hjj12: "hjj12-122-mm",
    hjj30: "hjj30-8-300-300-mm",
    hvgpblock1: "hvgp-block-i",
    iskander: "9k720-iskander",
    jl2slbm: "jl-2",
    k5slbm: "k-5",
    kalibr: "3m-54-kalibr",
    koalitsiya: "koalitsiya-f-152-mm",
    lignex1: "zeus-127-lightning-127-mm",
    m142himars: "m142-himars-gmlrs",
    m270launcher: "m270-mlrs-270mm",
    micaa3sm: "mica-m",
    mk2e: "teseo-mk2e",
    mk45kingfisher: "mk-45-m4-kingfisher-127-mm",
    moskit: "3m-80m-moskit",
    moskitm: "3m-80mve-moskit",
    mrpgkonigemrg: "mrpg-konig-120mm",
    ocav155: "ocav-120-120-mm",
    onix: "p-800-onix-m",
    onixcluster: "p-800-onyx-cluster-warhead",
    otomelara: "oto-melara-7662-allargato-76-mm",
    penguin119: "agm-119-penguin",
    plrkotvet: "91re1-otvet",
    project447: "project-447-155",
    pukguksong4slbm: "pukguksong-4",
    r29lajner: "r-29rmu21-lajner",
    r39slbm: "r-39",
    rbu12000: "rbu-12000-300-mm",
    rbu2500: "rbu-2500-212-mm",
    rbu6000: "rbu-6000-300-mm",
    rg32: "rg-32-mk1-150mm",
    rum139: "rum-139-swarmer",
    rur5bsroc: "rur-5b-asroc",
    s500: "s-500-prometheus",
    sahi209: "sahi-209-block-ii",
    sarma300: "sarma-mlrs-300-mm",
    shogun: "den-sho-gun-203-mm",
    smart: "smart-launcher-300-mm",
    sovraponte7662: "sovraponte-76-mm",
    spgh155eva: "spgh-eva-155-mm",
    sr5: "sr-5-122300",
    ssm700k: "ssm-700k-c-star",
    stratus: "stratus-rs",
    tomahawk: "bgm-109-tomahawk",
    tomahawkblockv: "bgm-109-tomahawk-block-v",
    tomahawknuke: "bgm-109-tomahawk-nuclear-warhead",
    type12ssm: "type-12-ssm-h",
    type210: "cakra-210-mm",
    ugm133trident2: "ugm-133-trident-ii",
    ugm27a3slbm: "ugm-27-polaris-a-3",
    ugm96slbm: "ugm-96-trident-i",
    x35: "kh-35",
    x51: "x-51-waverider",
    xm1203: "xm1203-nlos-c-155-mm",
    yj21: "yj-21e",
    zircon: "3m22-zircon",
  },
  aircraft: {},
  uuvs: {},
};

function normalize(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function stripParens(str) {
  return String(str || "").replace(/\([^)]*\)/g, "").trim();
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
  const normNoParens = normalize(stripParens(item.name));
  const strippedName = stripCountryPrefix(normName);
  const strippedSlug = stripCountryPrefix(normSlugBase);

  const reservedFiles = new Set();
  for (const [aliasKey, targetSlugBase] of Object.entries(aliases)) {
    if (fileIndex.has(aliasKey)) {
      reservedFiles.add(aliasKey);
      if (slugBase === targetSlugBase) {
        return fileIndex.get(aliasKey).publicPath;
      }
    }
  }

  for (const candidate of [
    normSlugFull,
    normSlugBase,
    normName,
    normNoParens,
    strippedName,
    strippedSlug,
  ]) {
    if (candidate && fileIndex.has(candidate) && !reservedFiles.has(candidate)) {
      return fileIndex.get(candidate).publicPath;
    }
  }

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
      (strippedName.startsWith(matches[0].fileNorm) || normNoParens.startsWith(matches[0].fileNorm))
    ) {
      return matches[0].entry.publicPath;
    }
  }

  return defaultPath;
}

function assignChronologicalOrder(items) {
  const ranked = [...items].sort((a, b) => {
    const da = parseDateScore(a.characteristics?.Date);
    const db = parseDateScore(b.characteristics?.Date);
    if (db !== da) return db - da;
    const oa = typeof a.releaseOrder === "number" && a.releaseOrder >= 0 && a.releaseOrder < 1000 ? a.releaseOrder : 1000;
    const ob = typeof b.releaseOrder === "number" && b.releaseOrder >= 0 && b.releaseOrder < 1000 ? b.releaseOrder : 1000;
    if (oa !== ob) return oa - ob;
    return a.name.localeCompare(b.name);
  });
  ranked.forEach((item, idx) => {
    item.releaseOrder = idx;
  });
}

function computeLockedFlags(dataset) {
  const lockedSlugs = new Set();
  const unlockedSlugs = new Set();
  for (const s of dataset.ships || []) {
    for (const sl of s.slots || []) {
      if (sl.locked) lockedSlugs.add(sl.defaultItemSlug);
      else unlockedSlugs.add(sl.defaultItemSlug);
    }
  }
  for (const list of [dataset.modules || [], dataset.aircraft || [], dataset.uuvs || []]) {
    for (const item of list) {
      const onlyLockedOnShips = lockedSlugs.has(item.slug) && !unlockedSlugs.has(item.slug);
      const internalNoObtain = !item.howToObtain && !unlockedSlugs.has(item.slug);
      item.isLockedOnly = Boolean(onlyLockedOnShips || internalNoObtain);
    }
  }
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

  assignChronologicalOrder(dataset.modules);
  assignChronologicalOrder(dataset.aircraft);
  assignChronologicalOrder(dataset.uuvs);
  computeLockedFlags(dataset);

  fs.writeFileSync(catalogPath, JSON.stringify(dataset, null, 2) + "\n", "utf-8");

  return {
    shipUpdates,
    moduleUpdates,
    aircraftUpdates,
    uuvUpdates,
    shipsWithLocalFile: dataset.ships.filter((s) =>
      fs.existsSync(path.join(process.cwd(), "public", s.imagePath.replace(/^\//, "")))
    ).length,
    modulesWithLocalFile: dataset.modules.filter((m) =>
      fs.existsSync(path.join(process.cwd(), "public", m.imagePath.replace(/^\//, "")))
    ).length,
    lockedOnlyModules: dataset.modules.filter((m) => m.isLockedOnly).length,
    unlockedModules: dataset.modules.filter((m) => !m.isLockedOnly).length,
  };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  const summary = syncLocalAssetsToCatalog();
  console.log("Local assets, release order & locked flags synced:", summary);
}
