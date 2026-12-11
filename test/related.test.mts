import { POSTS } from "../lib/posts.ts";
import { relatedPosts, postsForCalculator, GUIDE_CLUSTERS, clustersForPost } from "../lib/related.ts";
import { ok, eq, report } from "./_assert.mts";

// Every cluster slug is a live guide, and every guide sits in a cluster.
const slugs = new Set(POSTS.map((p) => p.slug));
for (const c of GUIDE_CLUSTERS) {
  eq(new Set(c.slugs).size, c.slugs.length, `${c.id}: no duplicate slugs`);
  for (const s of c.slugs) ok(slugs.has(s), `${c.id}: ${s} is a live guide`);
}
for (const p of POSTS) ok(clustersForPost(p.slug).length > 0, `${p.slug}: belongs to a topic cluster`);

// Related lists never include the post itself or repeat an entry. Each entry is in the
// same cluster, shares a calculator, or is the lead guide of another cluster, and each guide has at least 3.
const inbound = new Map<string, number>();
for (const p of POSTS) {
  const rel = relatedPosts(p.slug);
  eq(new Set(rel.map((r) => r.slug)).size, rel.length, `${p.slug}: no duplicates`);
  ok(!rel.some((r) => r.slug === p.slug), `${p.slug}: excludes itself`);
  const mine = clustersForPost(p.slug).flatMap((c) => c.slugs);
  for (const r of rel) {
    const sameCluster = mine.includes(r.slug);
    const sharesCalc = (r.related ?? []).some((c) => (p.related ?? []).includes(c));
    const isLead = GUIDE_CLUSTERS.some((c) => c.slugs[0] === r.slug);
    ok(sameCluster || sharesCalc || isLead, `${p.slug} -> ${r.slug}: same cluster, shared calculator or cluster lead`);
    inbound.set(r.slug, (inbound.get(r.slug) ?? 0) + 1);
  }
  ok(rel.length >= 3, `${p.slug}: at least 3 related guides`);
  ok(rel.length <= 6, `${p.slug}: at most 6 related guides`);
}
// No guide is left without an inbound related link.
for (const p of POSTS) ok((inbound.get(p.slug) ?? 0) >= 2, `${p.slug}: linked from at least 2 other guides`);

eq(relatedPosts("no-such-post").length, 0, "unknown slug returns nothing");
for (const slug of ["double-time-calculator", "exempt-salary-calculator", "pto-payout-calculator", "back-pay-calculator"]) {
  ok(postsForCalculator(slug).length > 0, `${slug}: at least one guide links to it`);
}
report("related");
