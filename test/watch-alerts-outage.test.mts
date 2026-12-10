import { GET } from "../app/api/cron/watch-alerts/route.ts";
import { memoryStore } from "../lib/watch-store.ts";
import { runAlerts, type WatchDeps } from "../lib/watch-service.ts";
import { eq, report } from "./_assert.mts";

// Regression for WAGECOACH_WEB-E: a Postgres connect failure while the daily
// Wage Watch cron reads active watchers must come back as a controlled 503,
// not an unhandled exception from the route (Sentry: handled:no, GET /api/cron/watch-alerts).

const realConsole = { log: console.log, warn: console.warn, error: console.error };
for (const m of ["log", "warn", "error"] as const) console[m] = () => {};

const outage = Object.assign(new Error("connect failed (server_login_retry)"), { code: "08006" });
const sends: unknown[] = [];
const sendMail = (async (m: unknown) => { sends.push(m); return { sent: true, id: "m", status: "sent", threadId: null, replyTo: null, suppressed: [] }; }) as unknown as WatchDeps["sendMail"];

// 1. The service: a failing read is reported as an error value, sends nothing, and does not throw.
{
  const store = { ...memoryStore(), listActive: async () => { throw outage; } };
  let result: unknown;
  let threw: unknown = null;
  try { result = await runAlerts("2026-12-25", { store, sendMail, baseUrl: "https://x.test" }); } catch (err) { threw = err; }
  eq(threw, null, "runAlerts does not throw when the watcher read fails");
  eq(JSON.stringify(result), JSON.stringify({ error: "store_unavailable" }), "a failing read is reported as store_unavailable");
  eq(sends.length, 0, "no mail is sent when the read fails");
}

// 2. The route: with the database unreachable, the cron answers 503 with a reason, not a crash.
{
  process.env.CRON_SECRET = "test-cron-secret";
  process.env.DATABASE_URL = "postgres://helm:unused@127.0.0.1:1/wagecoach";
  let status = -1;
  let body: { ok?: boolean; reason?: string } = {};
  let threw: unknown = null;
  try {
    const res = await GET(new Request("https://x.test/api/cron/watch-alerts?date=2026-12-25", {
      headers: { authorization: "Bearer test-cron-secret" },
    }));
    status = res.status;
    body = await res.json();
  } catch (err) { threw = err; }
  eq(threw, null, "the cron route does not throw on a database outage");
  eq(status, 503, "the cron route answers 503 on a database outage");
  eq(body.reason, "store_unavailable", "the 503 names the store_unavailable reason");
  eq(body.ok, false, "the 503 body says ok:false");
}

console.log = realConsole.log;
console.warn = realConsole.warn;
console.error = realConsole.error;
report("watch-alerts-outage");
