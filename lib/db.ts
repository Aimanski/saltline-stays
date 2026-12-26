import { mkdirSync } from "node:fs";

type Row = Record<string, unknown>;
export type Db = { query<T extends Row = Row>(sql: string, params?: unknown[]): Promise<{ rows: T[] }> };

/**
 * One statement, so it is all or nothing. The lock makes servers that start together take turns;
 * without it, "if not exists" can still fail when two of them create the same thing at once.
 *
 * The exclusion constraint is what prevents double bookings: Postgres itself refuses two
 * live bookings for one home with overlapping dates, however many requests race.
 */
const SCHEMA = `do $$ begin
  perform pg_advisory_xact_lock(7258463);
  create extension if not exists btree_gist;
  create table if not exists bookings (
    id uuid primary key default gen_random_uuid(),
    property_slug text not null,
    check_in date not null,
    check_out date not null,
    stay daterange generated always as (daterange(check_in, check_out, '[)')) stored,
    guests int not null check (guests > 0),
    guest_name text,
    guest_email text,
    status text not null check (status in ('held', 'confirmed', 'cancelled', 'expired')),
    quote jsonb not null,
    expires_at timestamptz,
    created_at timestamptz not null default now(),
    check (check_out > check_in),
    constraint no_double_booking exclude using gist (property_slug with =, stay with &&)
      where (status in ('held', 'confirmed'))
  );
end $$`;

export async function migrate(db: Db) {
  await db.query(SCHEMA);
}

/** Embedded Postgres. Pass no directory for an in-memory database (used by the tests). */
export async function openLocal(dir?: string): Promise<Db> {
  const [{ PGlite }, { btree_gist }] = await Promise.all([
    import("@electric-sql/pglite"),
    import("@electric-sql/pglite/contrib/btree_gist"),
  ]);
  if (dir) mkdirSync(dir, { recursive: true });
  const pg = await PGlite.create({ dataDir: dir, extensions: { btree_gist } });
  return pg as unknown as Db;
}

/** A real Postgres server, reached through a small pool of connections. */
export async function openHosted(url: string): Promise<Db & { end(): Promise<void> }> {
  const { Pool } = await import("pg");
  const pool = new Pool({ connectionString: url, max: 5, connectionTimeoutMillis: 10_000 });
  // Hosted databases close idle connections. The pool replaces them, but an unhandled error would stop the server.
  pool.on("error", (e) => console.error("Idle database connection lost:", e.message));
  return pool as unknown as Db & { end(): Promise<void> };
}

async function open(): Promise<Db> {
  let db: Db;
  if (process.env.DATABASE_URL) {
    db = await openHosted(process.env.DATABASE_URL);
  } else if (process.env.VERCEL) {
    throw new Error("DATABASE_URL is not set. Add a Postgres connection string in the project settings.");
  } else {
    db = await openLocal(".data/pg");
  }
  await migrate(db);
  const { seed } = await import("./seed");
  await seed(db);
  return db;
}

// Kept on globalThis so hot reloading in development reuses one connection.
const store = globalThis as unknown as { saltlineDb?: Promise<Db> };
export function getDb() {
  store.saltlineDb ??= open().catch((e) => {
    store.saltlineDb = undefined;
    throw e;
  });
  return store.saltlineDb;
}
