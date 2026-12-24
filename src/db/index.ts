import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { drizzle } from "drizzle-orm/sqlite-proxy";
import path from "node:path";
import * as schema from "./schema";

const dbPath = path.join(process.cwd(), "data", "mwstats.db");

const globalForSqlite = globalThis as unknown as {
  mwstatsSqlite?: DatabaseSync;
};

const sqlite = globalForSqlite.mwstatsSqlite ?? new DatabaseSync(dbPath);
if (process.env.NODE_ENV !== "production") {
  globalForSqlite.mwstatsSqlite = sqlite;
}

sqlite.exec("PRAGMA journal_mode = WAL;");
sqlite.exec("PRAGMA foreign_keys = ON;");

export const db = drizzle(
  async (sql, params, method) => {
    const stmt = sqlite.prepare(sql);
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
