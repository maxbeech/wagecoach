const ATTRIBUTION_PARAMS = [
  "utm_id", "utm_source", "utm_medium", "utm_campaign",
  "utm_source_platform", "utm_term", "utm_content", "gclid", "dclid", "gbraid", "wbraid",
];

export function analyticsPageLocation(href: string): URL {
  const page = new URL(href);
  const attribution = new URLSearchParams();
  for (const key of ATTRIBUTION_PARAMS) {
    const value = page.searchParams.get(key);
    if (value) attribution.set(key, value);
  }
  page.search = attribution.toString();
  page.hash = "";
  return page;
}

export function analyticsPageContext(href: string, referrer = "") {
  const page = analyticsPageLocation(href);
  return {
    page_path: page.pathname + page.search,
    page_location: page.href,
    page_referrer: referrer ? new URL(referrer).origin : "",
  };
}
