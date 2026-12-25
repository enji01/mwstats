function ensureColumn(sqlite, tableName, columnName, definition) {
  const cols = sqlite.prepare(`PRAGMA table_info(${tableName})`).all();
  if (!cols.some((c) => c.name === columnName)) {
    sqlite.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition};`);
  }
}

/**
 * Membuat seluruh tabel SQLite dan indeks secara idempoten.
 * Dipanggil otomatis saat aplikasi atau tes dijalankan agar fresh clone langsung siap pakai.
 * @param {import("node:sqlite").DatabaseSync} sqlite
 */
export function initializeSchema(sqlite) {
  sqlite.exec("PRAGMA busy_timeout = 5000;");
  sqlite.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS ships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      type TEXT NOT NULL,
      rarity TEXT NOT NULL,
      tier TEXT NOT NULL,
      country TEXT NOT NULL DEFAULT '',
      bonus TEXT NOT NULL DEFAULT '',
      how_to_obtain TEXT NOT NULL DEFAULT '',
      image_path TEXT NOT NULL,
      release_order INTEGER NOT NULL DEFAULT 999999,
      characteristics_json TEXT NOT NULL,
      shop_json TEXT NOT NULL,
      stats_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS modules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      subcategory TEXT NOT NULL DEFAULT '',
      rarity TEXT NOT NULL,
      tier TEXT NOT NULL,
      country TEXT NOT NULL DEFAULT '',
      control_type TEXT NOT NULL DEFAULT '',
      target TEXT NOT NULL DEFAULT '',
      can_target_surface INTEGER NOT NULL DEFAULT 0,
      can_target_air INTEGER NOT NULL DEFAULT 0,
      can_target_underwater INTEGER NOT NULL DEFAULT 0,
      underwater_launch TEXT NOT NULL DEFAULT 'No',
      how_to_obtain TEXT NOT NULL DEFAULT '',
      image_path TEXT NOT NULL,
      release_order INTEGER NOT NULL DEFAULT 999999,
      is_locked_only INTEGER NOT NULL DEFAULT 0,
      dpm_base REAL NOT NULL DEFAULT 0,
      dpm_max REAL NOT NULL DEFAULT 0,
      burst_base REAL NOT NULL DEFAULT 0,
      burst_max REAL NOT NULL DEFAULT 0,
      characteristics_json TEXT NOT NULL,
      shop_json TEXT NOT NULL,
      stats_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS aircraft (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      rarity TEXT NOT NULL,
      tier TEXT NOT NULL,
      country TEXT NOT NULL DEFAULT '',
      how_to_obtain TEXT NOT NULL DEFAULT '',
      image_path TEXT NOT NULL,
      release_order INTEGER NOT NULL DEFAULT 999999,
      is_locked_only INTEGER NOT NULL DEFAULT 0,
      dpm_base REAL NOT NULL DEFAULT 0,
      dpm_max REAL NOT NULL DEFAULT 0,
      dpm_surface_base REAL NOT NULL DEFAULT 0,
      dpm_surface_max REAL NOT NULL DEFAULT 0,
      dpm_air_base REAL NOT NULL DEFAULT 0,
      dpm_air_max REAL NOT NULL DEFAULT 0,
      dpm_underwater_base REAL NOT NULL DEFAULT 0,
      dpm_underwater_max REAL NOT NULL DEFAULT 0,
      burst_base REAL NOT NULL DEFAULT 0,
      burst_max REAL NOT NULL DEFAULT 0,
      burst_surface_base REAL NOT NULL DEFAULT 0,
      burst_surface_max REAL NOT NULL DEFAULT 0,
      burst_air_base REAL NOT NULL DEFAULT 0,
      burst_air_max REAL NOT NULL DEFAULT 0,
      burst_underwater_base REAL NOT NULL DEFAULT 0,
      burst_underwater_max REAL NOT NULL DEFAULT 0,
      characteristics_json TEXT NOT NULL,
      shop_json TEXT NOT NULL,
      stats_json TEXT NOT NULL,
      weapons_json TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS uuvs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      type TEXT NOT NULL,
      rarity TEXT NOT NULL,
      tier TEXT NOT NULL,
      country TEXT NOT NULL DEFAULT '',
      how_to_obtain TEXT NOT NULL DEFAULT '',
      image_path TEXT NOT NULL,
      release_order INTEGER NOT NULL DEFAULT 999999,
      is_locked_only INTEGER NOT NULL DEFAULT 0,
      dpm_base REAL NOT NULL DEFAULT 0,
      dpm_max REAL NOT NULL DEFAULT 0,
      dpm_surface_base REAL NOT NULL DEFAULT 0,
      dpm_surface_max REAL NOT NULL DEFAULT 0,
      dpm_air_base REAL NOT NULL DEFAULT 0,
      dpm_air_max REAL NOT NULL DEFAULT 0,
      dpm_underwater_base REAL NOT NULL DEFAULT 0,
      dpm_underwater_max REAL NOT NULL DEFAULT 0,
      burst_base REAL NOT NULL DEFAULT 0,
      burst_max REAL NOT NULL DEFAULT 0,
      burst_surface_base REAL NOT NULL DEFAULT 0,
      burst_surface_max REAL NOT NULL DEFAULT 0,
      burst_air_base REAL NOT NULL DEFAULT 0,
      burst_air_max REAL NOT NULL DEFAULT 0,
      burst_underwater_base REAL NOT NULL DEFAULT 0,
      burst_underwater_max REAL NOT NULL DEFAULT 0,
      characteristics_json TEXT NOT NULL,
      shop_json TEXT NOT NULL,
      stats_json TEXT NOT NULL,
      slots_json TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS ship_slots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ship_id INTEGER NOT NULL REFERENCES ships(id) ON DELETE CASCADE,
      slot_order INTEGER NOT NULL,
      slot_category TEXT NOT NULL,
      item_kind TEXT NOT NULL,
      count INTEGER NOT NULL DEFAULT 1,
      locked INTEGER NOT NULL DEFAULT 0,
      default_item_slug TEXT NOT NULL,
      default_item_name TEXT NOT NULL,
      default_item_rarity TEXT NOT NULL DEFAULT 'Common'
    );

    CREATE TABLE IF NOT EXISTS presets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      ship_id INTEGER NOT NULL REFERENCES ships(id) ON DELETE CASCADE,
      ship_slug TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS preset_slots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      preset_id INTEGER NOT NULL REFERENCES presets(id) ON DELETE CASCADE,
      ship_slot_id INTEGER NOT NULL REFERENCES ship_slots(id) ON DELETE CASCADE,
      item_slug TEXT NOT NULL,
      item_kind TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_ships_tier_type ON ships(tier, type);
    CREATE INDEX IF NOT EXISTS idx_modules_category_tier ON modules(category, tier);
    CREATE INDEX IF NOT EXISTS idx_aircraft_category_tier ON aircraft(category, tier);
    CREATE INDEX IF NOT EXISTS idx_ship_slots_ship_id ON ship_slots(ship_id);
    CREATE INDEX IF NOT EXISTS idx_preset_slots_preset_id ON preset_slots(preset_id);
  `);

  ensureColumn(sqlite, "ships", "release_order", "INTEGER NOT NULL DEFAULT 999999");
  for (const tbl of ["modules", "aircraft", "uuvs"]) {
    ensureColumn(sqlite, tbl, "description", "TEXT NOT NULL DEFAULT ''");
    ensureColumn(sqlite, tbl, "release_order", "INTEGER NOT NULL DEFAULT 999999");
    ensureColumn(sqlite, tbl, "is_locked_only", "INTEGER NOT NULL DEFAULT 0");
  }
}
