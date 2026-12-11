# Link and keyword sweep, 11 December 2026

Data: Search Console for wagecoach.com, 12 Sep to 10 Dec 2026 (0 clicks, 1,339 impressions, average position 39.2). Keyword volumes are from the existing plan (Keyword Planner, October 2026); no new Keyword Planner pull was made for this site because the pages in play already have measured targets.

## Done

- **Related links rebuilt.** `lib/related.ts` now defines six guide clusters. The old rule linked two guides only if they shared a calculator, and almost every guide shares the overtime calculator, so the first four guides in the list got every link and 14 of 31 guides got none, including `/blog/demand-letter-unpaid-wages` (28 impressions, position 8), `/blog/attorney-for-unpaid-wages` (30 impressions, position 10) and `/blog/statute-of-limitations-unpaid-wages`. Every guide now links to its cluster's lead guides and neighbours, then to shared-calculator guides, then to the lead of other clusters, with the cluster name in the heading. `test/related.test.mts` now fails if any guide has fewer than three related guides or fewer than two inbound ones.
- **Hubs.** The blog index has a by-topic section above the full list. State pages link to the claim, final paycheck, overtime, breaks, minimum wage and limitation guides. City pages link to the minimum wage, tipped wage and claim guides. `/wage-claim` links to the recovery cluster. Calculator pages list their guides cluster-lead first instead of in file order.
- **Retitles:**
  - `/blog/on-call-pay-rules`: "Do You Get Paid for Being On Call? The Rules Explained" (125 impressions, position 29, query "do you get paid for being on call").
  - `/blog/independent-contractor-vs-employee`: "Independent Contractor vs Employee: IRS, FLSA and ABC Tests" (107 impressions, position about 60, test and checklist variants of the query).
- **Plan doc.** Added section 6 with one owner page per keyword family, including which plan keywords now belong to a redirected post's surviving owner.

## Proposals (not applied)

1. **No new pages.** With 0 clicks and about 1,300 impressions the constraint is trust and links, not coverage. The project notes already warn against mass-generated pages; none were added.
2. **City pages.** `/cities/san-jose-ca` (48 impressions, position 11.9), `/cities/west-hollywood-ca` (47, 18.6) and `/cities/tukwila-wa` (27, 14.8) are the only city pages near page one. The other templated city pages show 9 to 57 impressions at positions 26 to 87. If they are still at position 40+ after the next pull, consider merging the weakest into their state page. No noindex or redirect is applied.
3. **Retired-URL impressions.** Search Console still lists the redirected `/blog/what-is-time-and-a-half`, `/blog/signs-of-employee-misclassification` and others. They resolve through `lib/redirects.ts`; nothing to do but wait.
4. **Check the Helm7 branch.** The repo has both `master` and `main` on origin and they have diverged (`main` has the Sentry logs commit, `master` has the Wage Watch 503 fix). README says Helm7 builds from `master`, which is what this sweep pushed to. If the `main` commit is also meant to ship, someone should merge it into `master`.

## Not doable here

- With 0 clicks and one-impression queries, per-page click-through-rate rewrites would be guesses. Titles were only changed where a clear query phrase matched a clear mismatch.
