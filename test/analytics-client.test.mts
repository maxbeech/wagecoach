// gtag.js only acts on `arguments` objects in dataLayer; a plain array is silently
// ignored (no error, no hit). This checks the shipped client pushes the right shape
// and that the track wrapper keeps to it. Env and window are set before the import.
process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = "G-TEST123456";
const win: { dataLayer?: unknown[]; location: { href: string } } = {
  location: { href: "https://www.wagecoach.com/wage-claim?rate=18.25&hrs=46&paid=839.50&wks=6&utm_source=search#estimate" },
};
Object.assign(globalThis, { window: win, document: { title: "t", referrer: "https://example.org/results?rate=18.25#search" } });

const { track, trackPageView, analyticsEnabled } = await import("../lib/openhelm-analytics.tsx");
const { trackEvent, trackCalculatorUse } = await import("../lib/analytics-track.ts");
const { eq, ok, report } = await import("./_assert.mts");

ok(analyticsEnabled, "analytics is enabled when the measurement id is set");
const entries = () => (win.dataLayer ?? []).map((e) => Array.from(e as ArrayLike<unknown>));
const shape = (e: unknown) => Object.prototype.toString.call(e);

track("begin_checkout", { product: "kit" });
trackEvent("sign_up", { method: "email", locations: 1 });
trackCalculatorUse("backpay");
trackPageView();

ok((win.dataLayer ?? []).every((e) => !Array.isArray(e)), "dataLayer holds arguments objects, never plain arrays");
ok((win.dataLayer ?? []).every((e) => shape(e) === "[object Arguments]"), "every entry is an Arguments object");
const safePage = {
  page_path: "/wage-claim?utm_source=search",
  page_location: "https://www.wagecoach.com/wage-claim?utm_source=search",
  page_referrer: "https://example.org",
};
eq(JSON.stringify(entries()[0]), JSON.stringify(["event", "begin_checkout", { product: "kit", ...safePage }]), "track sends caller parameters and safe page context");
eq(JSON.stringify(entries()[1]), JSON.stringify(["event", "sign_up", { method: "email", locations: 1, ...safePage }]), "trackEvent forwards safe context");
for (const entry of entries()) {
  ok(!JSON.stringify(entry).includes("18.25") && !JSON.stringify(entry).includes("839.50"), "analytics events omit pay and hours values");
}
eq(JSON.stringify(entries()[4]), JSON.stringify(["set", safePage]), "updates the automatic event context at navigation");
eq(JSON.stringify(entries()[5][2]), JSON.stringify({ ...safePage, page_title: "t" }), "page view keeps attribution and drops the calculation and fragment");
eq(entries().slice(2, 4).map((e) => e[1]).join(), "calculator_used,backpay_calculator_used", "back-pay use sends both events");
eq(entries()[5][1], "page_view", "page views use the same shape");

win.location.href = "https://www.wagecoach.com/wage-watch/manage?session_id=private";
track("checkout_cancelled", { page_location: "https://www.wagecoach.com/?paid=839.50" });
eq((entries()[6][2] as { page_location: string }).page_location, "https://www.wagecoach.com/wage-watch/manage", "caller context cannot override redaction");
report("analytics-client");
