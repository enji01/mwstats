import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { drizzle } from "drizzle-orm/sqlite-proxy";
import fs from "node:fs";
import path from "node:path";
import * as schema from "./schema";
import { ensureSeeded } from "./seed";

const globalForSqlite = globalThis as unknown as {
  mwstatsSqlite?: DatabaseSync;
  mwstatsSeeded?: boolean;
};

export function getDefaultSqlite(): DatabaseSync {
  if (!globalForSqlite.mwstatsSqlite) {
    const dbDir = path.join(process.cwd(), "data");
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
    const dbPath = path.join(dbDir, "mwstats.db");
    const client = new DatabaseSync(dbPath);
    client.exec("PRAGMA busy_timeout = 5000;");
    client.exec("PRAGMA journal_mode = WAL;");
    globalForSqlite.mwstatsSqlite = client;
  }

  if (!globalForSqlite.mwstatsSeeded) {
    ensureSeeded(globalForSqlite.mwstatsSqlite);
    globalForSqlite.mwstatsSeeded = true;
  }

  return globalForSqlite.mwstatsSqlite;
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

export function getDb() {
  return createDrizzleFromSqlite(getDefaultSqlite());
}
