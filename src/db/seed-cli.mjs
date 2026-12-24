import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { loadDefaultCatalog, seedCatalog } from "./seed-core.mjs";

const dbDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const sqlite = new DatabaseSync(path.join(dbDir, "mwstats.db"));
const catalog = loadDefaultCatalog();
seedCatalog(sqlite, catalog);

console.log(
  `Seeded mwstats.db -> Ships: ${catalog.ships.length}, Modules: ${catalog.modules.length}, Aircraft: ${catalog.aircraft.length}, UUVs: ${catalog.uuvs.length}`
);
