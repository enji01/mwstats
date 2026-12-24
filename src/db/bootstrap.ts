import { initializeSchema as initSchemaImpl } from "./bootstrap.mjs";
import type { DatabaseSync } from "node:sqlite";

export function initializeSchema(sqlite: DatabaseSync): void {
  initSchemaImpl(sqlite);
}
