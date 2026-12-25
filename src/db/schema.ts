import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const ships = sqliteTable("ships", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  type: text("type").notNull(),
  rarity: text("rarity").notNull(),
  tier: text("tier").notNull(),
  country: text("country").notNull().default(""),
  bonus: text("bonus").notNull().default(""),
  howToObtain: text("how_to_obtain").notNull().default(""),
  imagePath: text("image_path").notNull(),
  releaseOrder: integer("release_order").notNull().default(999999),
  characteristicsJson: text("characteristics_json").notNull(),
  shopJson: text("shop_json").notNull(),
  statsJson: text("stats_json").notNull(),
});

export const modules = sqliteTable("modules", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  category: text("category").notNull(), // missile-battery | cannon | grenade-launcher | torpedo | autocannon | air-defence
  subcategory: text("subcategory").notNull().default(""),
  rarity: text("rarity").notNull(),
  tier: text("tier").notNull(),
  country: text("country").notNull().default(""),
  controlType: text("control_type").notNull().default(""),
  target: text("target").notNull().default(""),
  canTargetSurface: integer("can_target_surface", { mode: "boolean" }).notNull().default(false),
  canTargetAir: integer("can_target_air", { mode: "boolean" }).notNull().default(false),
  canTargetUnderwater: integer("can_target_underwater", { mode: "boolean" }).notNull().default(false),
  underwaterLaunch: text("underwater_launch").notNull().default("No"),
  howToObtain: text("how_to_obtain").notNull().default(""),
  imagePath: text("image_path").notNull(),
  releaseOrder: integer("release_order").notNull().default(999999),
  isLockedOnly: integer("is_locked_only", { mode: "boolean" }).notNull().default(false),
  dpmBase: real("dpm_base").notNull().default(0),
  dpmMax: real("dpm_max").notNull().default(0),
  burstBase: real("burst_base").notNull().default(0),
  burstMax: real("burst_max").notNull().default(0),
  characteristicsJson: text("characteristics_json").notNull(),
  shopJson: text("shop_json").notNull(),
  statsJson: text("stats_json").notNull(),
});

export const aircraft = sqliteTable("aircraft", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  category: text("category").notNull(), // helicopter | fighter | strike-fighter | drone | bomber
  rarity: text("rarity").notNull(),
  tier: text("tier").notNull(),
  country: text("country").notNull().default(""),
  howToObtain: text("how_to_obtain").notNull().default(""),
  imagePath: text("image_path").notNull(),
  releaseOrder: integer("release_order").notNull().default(999999),
  isLockedOnly: integer("is_locked_only", { mode: "boolean" }).notNull().default(false),
  dpmBase: real("dpm_base").notNull().default(0),
  dpmMax: real("dpm_max").notNull().default(0),
  dpmSurfaceBase: real("dpm_surface_base").notNull().default(0),
  dpmSurfaceMax: real("dpm_surface_max").notNull().default(0),
  dpmAirBase: real("dpm_air_base").notNull().default(0),
  dpmAirMax: real("dpm_air_max").notNull().default(0),
  dpmUnderwaterBase: real("dpm_underwater_base").notNull().default(0),
  dpmUnderwaterMax: real("dpm_underwater_max").notNull().default(0),
  burstBase: real("burst_base").notNull().default(0),
  burstMax: real("burst_max").notNull().default(0),
  burstSurfaceBase: real("burst_surface_base").notNull().default(0),
  burstSurfaceMax: real("burst_surface_max").notNull().default(0),
  burstAirBase: real("burst_air_base").notNull().default(0),
  burstAirMax: real("burst_air_max").notNull().default(0),
  burstUnderwaterBase: real("burst_underwater_base").notNull().default(0),
  burstUnderwaterMax: real("burst_underwater_max").notNull().default(0),
  characteristicsJson: text("characteristics_json").notNull(),
  shopJson: text("shop_json").notNull(),
  statsJson: text("stats_json").notNull(),
  weaponsJson: text("weapons_json").notNull().default("[]"),
});

export const uuvs = sqliteTable("uuvs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  type: text("type").notNull(),
  rarity: text("rarity").notNull(),
  tier: text("tier").notNull(),
  country: text("country").notNull().default(""),
  howToObtain: text("how_to_obtain").notNull().default(""),
  imagePath: text("image_path").notNull(),
  releaseOrder: integer("release_order").notNull().default(999999),
  isLockedOnly: integer("is_locked_only", { mode: "boolean" }).notNull().default(false),
  dpmBase: real("dpm_base").notNull().default(0),
  dpmMax: real("dpm_max").notNull().default(0),
  dpmSurfaceBase: real("dpm_surface_base").notNull().default(0),
  dpmSurfaceMax: real("dpm_surface_max").notNull().default(0),
  dpmAirBase: real("dpm_air_base").notNull().default(0),
  dpmAirMax: real("dpm_air_max").notNull().default(0),
  dpmUnderwaterBase: real("dpm_underwater_base").notNull().default(0),
  dpmUnderwaterMax: real("dpm_underwater_max").notNull().default(0),
  burstBase: real("burst_base").notNull().default(0),
  burstMax: real("burst_max").notNull().default(0),
  burstSurfaceBase: real("burst_surface_base").notNull().default(0),
  burstSurfaceMax: real("burst_surface_max").notNull().default(0),
  burstAirBase: real("burst_air_base").notNull().default(0),
  burstAirMax: real("burst_air_max").notNull().default(0),
  burstUnderwaterBase: real("burst_underwater_base").notNull().default(0),
  burstUnderwaterMax: real("burst_underwater_max").notNull().default(0),
  characteristicsJson: text("characteristics_json").notNull(),
  shopJson: text("shop_json").notNull(),
  statsJson: text("stats_json").notNull(),
  slotsJson: text("slots_json").notNull().default("[]"),
});

export const shipSlots = sqliteTable("ship_slots", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  shipId: integer("ship_id")
    .notNull()
    .references(() => ships.id, { onDelete: "cascade" }),
  slotOrder: integer("slot_order").notNull(),
  slotCategory: text("slot_category").notNull(),
  itemKind: text("item_kind").notNull(), // module | aircraft | uuv
  count: integer("count").notNull().default(1),
  locked: integer("locked", { mode: "boolean" }).notNull().default(false),
  defaultItemSlug: text("default_item_slug").notNull(),
  defaultItemName: text("default_item_name").notNull(),
  defaultItemRarity: text("default_item_rarity").notNull().default("Common"),
});

export const presets = sqliteTable("presets", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  note: text("note").notNull().default(""),
  shipId: integer("ship_id")
    .notNull()
    .references(() => ships.id, { onDelete: "cascade" }),
  shipSlug: text("ship_slug").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const presetSlots = sqliteTable("preset_slots", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  presetId: integer("preset_id")
    .notNull()
    .references(() => presets.id, { onDelete: "cascade" }),
  shipSlotId: integer("ship_slot_id")
    .notNull()
    .references(() => shipSlots.id, { onDelete: "cascade" }),
  itemSlug: text("item_slug").notNull(),
  itemKind: text("item_kind").notNull(),
});
