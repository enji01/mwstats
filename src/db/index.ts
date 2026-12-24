import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { drizzle } from "drizzle-orm/sqlite-proxy";
import fs from "node:fs";
import path from "node:path";
import * as schema from "./schema";
import { ensureSeeded } from "./seed";

const dbDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, "mwstats.db");

const globalForSqlite = globalThis as unknown as {
  mwstatsSqlite?: DatabaseSync;
  mwstatsSeeded?: boolean;
};

export const sqlite = globalForSqlite.mwstatsSqlite ?? new DatabaseSync(dbPath);
if (process.env.NODE_ENV !== "production") {
  globalForSqlite.mwstatsSqlite = sqlite;
}

if (!globalForSqlite.mwstatsSeeded) {
  ensureSeeded(sqlite);
  globalForSqlite.mwstatsSeeded = true;
}

export function createDrizzleFromSqlite(client: DatabaseSync) {
  return drizzle(
    async (sql, params, method) => {
      const stmt = client.prepare(sql);
      const bindParams = params as SQLInputValue[];

      if (method === "run") {
        stmt.run(...bindParams);
        return { rows: [] };
      }

      stmt.setReturnArrays(true);

      if (method === "get") {
        const row = stmt.get(...bindParams) as unknown as unknown[] | undefined;
        return { rows: row as unknown as unknown[] };
      }

      const rows = stmt.all(...bindParams) as unknown as unknown[][];
      return { rows };
    },
    { schema }
  );
}

export const db = createDrizzleFromSqlite(sqlite);
