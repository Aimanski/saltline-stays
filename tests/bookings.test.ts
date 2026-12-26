import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { cancelBooking, createHold, getBooking, payForHold, takenNights, unavailableHomes } from "@/lib/bookings";
import { addDays, today } from "@/lib/dates";
import { migrate, openHosted, openLocal, type Db } from "@/lib/db";
import { seed } from "@/lib/seed";

// Set TEST_DATABASE_URL to run these against a real server. Its bookings table is wiped.
const url = process.env.TEST_DATABASE_URL;
let db: Db;
const day = (n: number) => addDays(today(), n);
const stay = (a: number, b: number, slug = "pilot-house") => ({ slug, checkIn: day(a), checkOut: day(b), guests: 2 });
const guest = { name: "Test Guest", email: "test@example.com", outcome: "approve" as const };
const lapse = (id: string) => db.query("update bookings set expires_at = now() - interval '1 minute' where id = $1", [id]);

beforeAll(async () => { db = url ? await openHosted(url) : await openLocal(); await migrate(db); });
beforeEach(async () => { await db.query("delete from bookings"); });

describe("holds", () => {
  it("lets exactly one of 20 simultaneous requests win", async () => {
    const results = await Promise.allSettled(Array.from({ length: 20 }, (_, i) => createHold(db, stay(10 + (i % 3), 14 + (i % 3)))));
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    for (const r of results) if (r.status === "rejected") expect(r.reason).toMatchObject({ status: 409 });
  });
  it("is enforced by the database, not only by the app", async () => {
    const insert = () => db.query("insert into bookings (property_slug, check_in, check_out, guests, status, quote) values ('x', $1, $2, 1, 'confirmed', '{}')", [day(1), day(4)]);
    await insert();
    await expect(insert()).rejects.toMatchObject({ code: "23P01" });
  });
  it("allows back-to-back stays and the same dates at another home", async () => {
    await createHold(db, stay(10, 12));
    await createHold(db, stay(12, 14));
    await createHold(db, stay(10, 12, "haystack-cottage"));
    expect(await takenNights(db, "pilot-house")).toEqual([day(10), day(11), day(12), day(13)]);
  });
  it("frees the dates when a hold lapses", async () => {
    const first = await createHold(db, stay(10, 12));
    expect(await unavailableHomes(db, day(11), day(13))).toEqual(new Set(["pilot-house"]));
    await lapse(first.id);
    expect((await unavailableHomes(db, day(11), day(13))).size).toBe(0);
    expect((await createHold(db, stay(10, 12))).status).toBe("held");
  });
  it("rejects unknown homes and stays that break the rules", async () => {
    await expect(createHold(db, stay(10, 12, "nope"))).rejects.toMatchObject({ status: 404 });
    await expect(createHold(db, stay(10, 11))).rejects.toMatchObject({ status: 422 });
  });
});

describe("payment and cancellation", () => {
  it("confirms once and can be retried", async () => {
    const { id } = await createHold(db, stay(10, 12));
    expect((await payForHold(db, id, guest)).status).toBe("confirmed");
    expect((await payForHold(db, id, { ...guest, name: "Someone Else" })).guestName).toBe("Test Guest");
  });
  it("keeps the hold after a decline", async () => {
    const { id } = await createHold(db, stay(10, 12));
    await expect(payForHold(db, id, { ...guest, outcome: "decline" })).rejects.toMatchObject({ status: 402 });
    expect((await getBooking(db, id))?.status).toBe("held");
  });
  it("won't confirm a lapsed hold", async () => {
    const { id } = await createHold(db, stay(10, 12));
    await lapse(id);
    await expect(payForHold(db, id, guest)).rejects.toMatchObject({ status: 410 });
  });
  it("frees the dates on cancellation", async () => {
    const { id } = await createHold(db, stay(10, 12));
    await payForHold(db, id, guest);
    await cancelBooking(db, id);
    expect(await takenNights(db, "pilot-house")).toEqual([]);
    await expect(payForHold(db, id, guest)).rejects.toMatchObject({ status: 410 });
  });
  it("treats a malformed id as not found", async () => expect(await getBooking(db, "1' or 1=1")).toBeNull());
});

describe.runIf(url)("on a real Postgres server", () => {
  it("sets up safely when several servers start at once", async () => {
    await db.query("drop table bookings");
    await db.query("drop extension btree_gist");
    const servers = await Promise.all(Array.from({ length: 6 }, () => openHosted(url!)));
    try {
      await Promise.all(servers.map(async (s) => { await migrate(s); await seed(s); }));
      const { rows } = await db.query<{ n: number }>("select count(*)::int as n from bookings");
      expect(rows[0].n).toBeLessThanOrEqual(48);
    } finally {
      await Promise.all(servers.map((s) => s.end()));
    }
  });
  it("survives the database closing idle connections", async () => {
    const [server, other] = await Promise.all([openHosted(url!), openHosted(url!)]);
    try {
      const { rows } = await server.query<{ pid: number }>("select pg_backend_pid() as pid");
      await other.query("select pg_terminate_backend($1)", [rows[0].pid]);
      await new Promise((r) => setTimeout(r, 300));
      expect((await server.query("select 1 as ok")).rows).toEqual([{ ok: 1 }]);
    } finally {
      await Promise.all([server.end(), other.end()]);
    }
  });
  it("lets one booking win every time parallel connections race", async () => {
    for (let round = 0; round < 10; round++) {
      await db.query("delete from bookings");
      const results = await Promise.allSettled(Array.from({ length: 20 }, (_, i) => createHold(db, stay(10 + (i % 3), 14 + (i % 3)))));
      const lost = results.flatMap((r) => (r.status === "rejected" ? [r.reason] : []));
      expect(lost.filter((e) => e.status !== 409).map((e) => e.code ?? String(e))).toEqual([]);
      expect(lost).toHaveLength(19);
    }
  });
});

it("seeds sample bookings once", async () => {
  await seed(db);
  const count = async () => (await db.query<{ n: number }>("select count(*)::int as n from bookings")).rows[0].n;
  const n = await count();
  expect(n).toBeGreaterThan(30);
  await seed(db);
  expect(await count()).toBe(n);
});
