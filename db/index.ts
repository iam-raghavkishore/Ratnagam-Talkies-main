import { drizzle } from "drizzle-orm/mysql2";
import { createPool, type PoolOptions } from "mysql2/promise";
import * as schema from "./schema";

const globalDb = globalThis as typeof globalThis & { ratnagamDb?: ReturnType<typeof connect> };

function resolveSsl(): PoolOptions["ssl"] {
  const mode = process.env.DB_SSL?.trim().toLowerCase();
  const ca = process.env.DB_SSL_CA?.replace(/\\n/g, "\n").trim();
  if (!mode && !ca) return undefined;
  if (mode === "false" || mode === "0" || mode === "disable") return undefined;
  const rejectUnauthorized = mode !== "no-verify"
    && mode !== "skip-verify"
    && mode !== "allow-self-signed"
    && process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false";
  return ca ? { ca, rejectUnauthorized } : { rejectUnauthorized };
}

function resolveConnectionOptions(): PoolOptions {
  const urlString = process.env.DATABASE_URL?.trim() || process.env.MYSQL_URL?.trim();
  const ssl = resolveSsl();
  if (urlString) {
    const parsed = new URL(urlString);
    const database = parsed.pathname.replace(/^\//, "");
    if (!database) throw new Error("Include a database name in DATABASE_URL before starting the website.");
    const urlSslMode = parsed.searchParams.get("ssl-mode")?.toLowerCase() ?? parsed.searchParams.get("ssl")?.toLowerCase();
    const effectiveSsl = ssl ?? (urlSslMode && urlSslMode !== "disabled" && urlSslMode !== "false"
      ? { rejectUnauthorized: urlSslMode !== "no-verify" && urlSslMode !== "preferred" }
      : undefined);
    return {
      host: parsed.hostname || "127.0.0.1",
      port: parsed.port ? Number(parsed.port) : 3306,
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database,
      charset: "utf8mb4",
      connectionLimit: 5,
      idleTimeout: 30_000,
      enableKeepAlive: true,
      ...(effectiveSsl ? { ssl: effectiveSsl } : {}),
    };
  }

  const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;
  if (!DB_USER || !DB_NAME) throw new Error("Set DB_USER and DB_NAME (or DATABASE_URL) before starting the website.");
  return {
    host: DB_HOST || "127.0.0.1",
    port: DB_PORT ? Number(DB_PORT) : 3306,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    charset: "utf8mb4",
    connectionLimit: 5,
    idleTimeout: 30_000,
    enableKeepAlive: true,
    ...(ssl ? { ssl } : {}),
  };
}

function connect() {
  const pool = createPool(resolveConnectionOptions());
  return drizzle(pool, { schema, mode: "default" });
}

export function getDb() {
  return globalDb.ratnagamDb ??= connect();
}

export function isDuplicateKey(error: unknown) {
  if (!(error instanceof Error)) return false;
  const cause = error.cause ?? error;
  return typeof cause === "object" && cause !== null && "code" in cause && cause.code === "ER_DUP_ENTRY";
}
