import { analyticsPageLocation } from "./analytics-page";

export function calculatorLocation(href: string, inputs: string): URL {
  const current = new URL(href);
  const next = analyticsPageLocation(current.href);
  next.hash = current.hash;
  for (const [key, value] of new URLSearchParams(inputs)) next.searchParams.set(key, value);
  return next;
}

export function replaceCalculatorUrl(inputs: string): void {
  const next = calculatorLocation(window.location.href, inputs);
  if (next.href !== window.location.href) window.history.replaceState(null, "", next.href);
}

export function calculatorShareUrl(href: string, inputs: string): string {
  const shared = new URL(href);
  shared.search = inputs;
  shared.hash = "";
  return shared.href;
}
