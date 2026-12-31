# How practice rounds are scheduled

`itemsLeft` in [practice.ts](../../../../src/utils/practice.ts) decides what comes next, from the logs alone.

1. **Items come in the order of the content.** A round is never shuffled, so contrasts can sit side by side.
2. **Every attempt shows the right answer,** also after a right one. A pass counts as a miss.
3. **A miss comes back after up to two other items** (`RETRY_GAP`), while the feedback is fresh.
4. **Multiple choice and concept cards:** one right answer clears an item.
5. **Typing:** an item needs two right answers in a row (`REQUIRED_CORRECT`), with the rest of the queue in between. The quick retry after a miss comes from short-term memory, so it doesn't count.

Gap choice and gap bank have no rounds: the whole text is graded at once.

## Why

These rules follow the three reviews listed [below](#references). Each line below names the finding and where it comes from.

- **Typed recall with the answer shown afterwards.** Retrieval helps most when it "requires effortful processing (e.g. production rather than recognition tests), it occurs multiple times with relatively long intervals between retrieval attempts, and it is followed by feedback after each attempt". Feedback after a correct answer also helps, because it keeps answers the learner was unsure of (Roediger & Butler 2011, "Educational implications" and "Feedback enhances the testing effect"). Recall practice beats fill-in-the-blank, which beats recognition (Dunlosky et al. 2013, §8.2a).
- **Repeated recall only counts when it's spaced.** In Pyc & Rawson's Swahili–English study, recalls 6 minutes apart raised recall a week later, levelling off around 5–7 recalls. Recalls 1 minute apart "produced floor-level performance, no matter how many times the item was successfully retrieved" (Roediger & Butler 2011, Fig. 2). Repeating tests "in immediate succession" has "minimal or nonexistent effects", and longer gaps within a session are better (Dunlosky et al. 2013, §8.2a). This is why the quick retry after a miss doesn't count, and why counted answers go to the end of the queue.
- **Two counted answers, not five.** More correct recalls help, "albeit with diminishing returns as higher criterion levels are achieved". More practice sessions help too (Dunlosky et al. 2013, §8.2a). A homework is one short sitting, and the course repeats material across later homework, so two spaced recalls per sitting keeps rounds short.
- **Equal gaps over growing gaps, errors allowed.** Growing gaps win on a test 30 minutes later. Equal gaps, which delay the first test, win after a day or more. The best schedules space recalls widely "even if some errors are made" (Roediger & Butler 2011, "Expanding retrieval schedules"). The evidence for growing gaps is "necessarily tentative" (Cepeda et al. 2006, "Expanding Versus Fixed ISIs").
- **No shuffling.** In French vocabulary studies, mixing categories didn't improve recall a week later: "it does not appear that interleaved practice of vocabulary boosts retention". Interleaving helps mathematics and diagnosis tasks instead (Dunlosky et al. 2013, §10.2c, rated moderate utility in §10.5).
- **Spacing across days matters most.** The best gap between study sessions grows with how long the material must be kept. For months, it is "well in excess of 1 day", and spacing over days beats a single sitting (Cepeda et al. 2006, "Educational Implications of Findings"). The app has no review scheduler across days, so this comes from the course: later homework reuses earlier items.

## References

Copies are in `papers/` on the owner's computer. Git ignores them, because they aren't ours to share.

- Roediger, H. L., III, & Butler, A. C. (2011). The critical role of retrieval practice in long-term retention. _Trends in Cognitive Sciences, 15_(1), 20–27. https://doi.org/10.1016/j.tics.2010.09.003. [PDF](https://bpb-us-e2.wpmucdn.com/sites.wustl.edu/dist/8/805/files/2026/06/Roediger-and-Butler-2011-The-critical-role-of-retrieval-practice-in-long-term-retention.pdf).
- Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. _Psychological Bulletin, 132_(3), 354–380. https://doi.org/10.1037/0033-2909.132.3.354. [PDF](https://www.evullab.org/pdf/CepedaPashlerVulWixtedRohrer-PB-2006.pdf).
- Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., & Willingham, D. T. (2013). Improving students' learning with effective learning techniques. _Psychological Science in the Public Interest, 14_(1), 4–58. https://doi.org/10.1177/1529100612453266. [PDF](https://www.whz.de/fileadmin/lehre/hochschuldidaktik/docs/dunloskiimprovingstudentlearning.pdf).
- Not read, so not relied on: Adesope, O. O., Trevisan, D. A., & Sundararajan, N. (2017). Rethinking the use of tests: A meta-analysis of practice testing. _Review of Educational Research, 87_(3), 659–701. https://doi.org/10.3102/0034654316689306. No readable copy was available.
