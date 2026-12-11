import { POSTS, type Post } from "./posts";

/**
 * Guide topic clusters. Order inside a cluster is priority order: the first three are
 * linked from every guide in the cluster, and the rest are linked from their neighbours.
 * A guide may sit in more than one cluster.
 * Slugs are checked against `POSTS` by test/related.test.mts.
 */
export interface GuideCluster {
  id: string;
  title: string;
  blurb: string;
  slugs: string[];
}

export const GUIDE_CLUSTERS: GuideCluster[] = [
  {
    id: "recover-unpaid-wages",
    title: "Recovering unpaid wages",
    blurb: "From spotting wage theft to a demand letter, a labour department complaint or a lawyer.",
    slugs: [
      "how-to-file-a-wage-claim",
      "demand-letter-unpaid-wages",
      "attorney-for-unpaid-wages",
      "statute-of-limitations-unpaid-wages",
      "file-department-of-labor-complaint",
      "what-is-wage-theft",
      "what-is-back-pay",
      "unpaid-overtime-recovery",
      "wage-claim-california",
      "wage-claim-status",
      "late-or-bounced-paycheck",
      "independent-contractor-vs-employee",
    ],
  },
  {
    id: "overtime",
    title: "Overtime rules and pay",
    blurb: "How overtime is worked out, who is exempt, and what changes by state.",
    slugs: [
      "how-to-calculate-overtime-pay",
      "california-overtime-rules",
      "overtime-rules-by-state",
      "exempt-vs-non-exempt-employees",
      "regular-rate-of-pay",
      "comp-time-vs-overtime",
      "is-overtime-mandatory",
      "overtime-for-remote-hybrid-workers",
      "unpaid-overtime-recovery",
    ],
  },
  {
    id: "hours-worked",
    title: "Hours worked, breaks and on-call time",
    blurb: "Which time counts as paid work: travel, on-call, breaks and remote work.",
    slugs: [
      "on-call-pay-rules",
      "break-laws-by-state",
      "travel-time-pay-rules",
      "overtime-for-remote-hybrid-workers",
      "is-overtime-mandatory",
      "comp-time-vs-overtime",
    ],
  },
  {
    id: "minimum-wage-and-tips",
    title: "Minimum wage and tipped pay",
    blurb: "State minimums for 2026, the tip credit and who can share tips.",
    slugs: [
      "minimum-wage-2026-by-state",
      "tipped-minimum-wage-and-tip-credit",
      "tip-pooling-rules",
    ],
  },
  {
    id: "paychecks",
    title: "Paychecks, deductions and final pay",
    blurb: "Reading a pay stub, garnishment limits, pay frequency and what a last paycheck must include.",
    slugs: [
      "wage-garnishment-rules",
      "final-paycheck-laws-by-state",
      "how-to-read-a-pay-stub",
      "pto-payout-use-it-or-lose-it",
      "what-is-gross-pay",
      "biweekly-vs-semimonthly-pay",
      "late-or-bounced-paycheck",
    ],
  },
  {
    id: "classification",
    title: "Employee, contractor and exempt status",
    blurb: "Whether you are an employee, a contractor or exempt, and what each means for your pay.",
    slugs: [
      "independent-contractor-vs-employee",
      "exempt-vs-non-exempt-employees",
      "what-is-wage-theft",
      "is-overtime-mandatory",
    ],
  },
];

/** Clusters a guide belongs to, in declaration order. */
export function clustersForPost(slug: string): GuideCluster[] {
  return GUIDE_CLUSTERS.filter((c) => c.slugs.includes(slug));
}

/**
 * Guides related to a post. First the other guides in the same topic cluster(s), in
 * priority order; then any guide that shares a calculator with it, most shared first.
 * Last, the lead guide of each other cluster, so a small cluster is never a dead end.
 */
export function relatedPosts(slug: string, limit = 6): Post[] {
  const post = POSTS.find((p) => p.slug === slug);
  if (!post) return [];
  const bySlug = new Map(POSTS.map((p) => [p.slug, p]));
  const out: Post[] = [];
  const push = (p: Post | undefined) => {
    if (p && p.slug !== slug && !out.includes(p) && out.length < limit) out.push(p);
  };
  // Per cluster: its three strongest guides, then the guides that follow this one in the
  // cluster (wrapping round), so every guide in a long cluster gets inbound links.
  for (const c of clustersForPost(slug)) {
    c.slugs.slice(0, 3).forEach((s) => push(bySlug.get(s)));
    const at = c.slugs.indexOf(slug);
    for (let i = 1; i < c.slugs.length; i++) push(bySlug.get(c.slugs[(at + i) % c.slugs.length]));
  }
  const mine = new Set(post.related ?? []);
  const shared = (p: Post) => (p.related ?? []).filter((r) => mine.has(r)).length;
  POSTS.filter((p) => p.slug !== slug && shared(p) > 0)
    .sort((a, b) => shared(b) - shared(a))
    .forEach(push);
  // Last, the lead guide of each other cluster, so a small cluster is never a dead end.
  for (const c of GUIDE_CLUSTERS) if (!clustersForPost(slug).includes(c)) push(bySlug.get(c.slugs[0]));
  return out;
}

/** Guides that point at a calculator (their `related` list names it). Cluster-lead guides first. */
export function postsForCalculator(calcSlug: string, limit = 6): Post[] {
  const lead = new Map<string, number>();
  GUIDE_CLUSTERS.forEach((c) => c.slugs.forEach((s, i) => lead.set(s, Math.min(lead.get(s) ?? 99, i))));
  return POSTS.filter((p) => (p.related ?? []).includes(calcSlug))
    .sort((a, b) => (lead.get(a.slug) ?? 99) - (lead.get(b.slug) ?? 99))
    .slice(0, limit);
}

/** Guides for a hub page (state, city): resolved posts for a list of slugs, skipping unknown ones. */
export function guidesBySlug(slugs: string[]): Post[] {
  const bySlug = new Map(POSTS.map((p) => [p.slug, p]));
  return slugs.map((s) => bySlug.get(s)).filter((p): p is Post => Boolean(p));
}
