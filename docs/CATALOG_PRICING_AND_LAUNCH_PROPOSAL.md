---
type: proposal
updated: 2026-12-04
tags: [games, pricing, marketing, launch]
---


# Bible Story Pals — pricing and launch proposal

Reviewed 2026-12-04. Proposal only. Launch target source: the owner’s Company Goals.md (2026-11-30), with supplemental catalog-tracker candidates (2026-11-29).

**Timing:** App Store target December 5, 2026; Google Play resubmission needs the appropriate child age groups, per Company Goals.

**Evidence snapshot:** [Dan8NOD/bible-story-pals](https://github.com/Dan8NOD/bible-story-pals), remote default `main`, commit `e87b2672fae596f48ab9ff17728b24f32ef7b0f6`. This is a source audit, not a live storefront audit or device playtest. “Current” prices below mean the checked-in reference, fallback or StoreKit test catalog; actual localized store prices and approvals remain unverified. All proposed dollar amounts are USD planning prices.

## What exists

Fifteen stories and three prayers. Creation, Noah and Moses plus Thanks and Bedtime prayers are free. Native iOS gating depends on the Unlocks plugin; web content stays open. Sixteen non-consumable products are in the local StoreKit catalog. Current $6.49 Everything exceeds the $5.00 sum of both $2 worlds and the $1 paid prayer; bundle merchandising needs correction. No live storefront prices were queried.

## Current items and proposed ladder

| Item | Product ID | Current source price/status | Proposed regular USD | One-line reason |
| --- | --- | --- | --- | --- |
| All of Story Island | com.dancruz.biblestorypals.world.island | $2.00 (test/reference) | $2.99 | 9 additional paid stories; larger world supports the higher content rung without pricing each language separately. |
| All of Friendship Sea | com.dancruz.biblestorypals.world.sea | $2.00 (test/reference) | $1.99 | 3 additional paid stories; smaller world is the lower-priced bundle rung. |
| Story: david | com.dancruz.biblestorypals.story.david | $1.00 (test/reference) | $0.99 | One permanent story is the smallest paid scope, so it stays at the cheap entry price. |
| Story: psalm23 | com.dancruz.biblestorypals.story.psalm23 | $1.00 (test/reference) | $0.99 | One permanent story is the smallest paid scope, so it stays at the cheap entry price. |
| Story: jonah | com.dancruz.biblestorypals.story.jonah | $1.00 (test/reference) | $0.99 | One permanent story is the smallest paid scope, so it stays at the cheap entry price. |
| Story: daniel | com.dancruz.biblestorypals.story.daniel | $1.00 (test/reference) | $0.99 | One permanent story is the smallest paid scope, so it stays at the cheap entry price. |
| Story: nativity | com.dancruz.biblestorypals.story.nativity | $1.00 (test/reference) | $0.99 | One permanent story is the smallest paid scope, so it stays at the cheap entry price. |
| Story: baptism | com.dancruz.biblestorypals.story.baptism | $1.00 (test/reference) | $0.99 | One permanent story is the smallest paid scope, so it stays at the cheap entry price. |
| Story: storm | com.dancruz.biblestorypals.story.storm | $1.00 (test/reference) | $0.99 | One permanent story is the smallest paid scope, so it stays at the cheap entry price. |
| Story: loaves | com.dancruz.biblestorypals.story.loaves | $1.00 (test/reference) | $0.99 | One permanent story is the smallest paid scope, so it stays at the cheap entry price. |
| Story: sheep | com.dancruz.biblestorypals.story.sheep | $1.00 (test/reference) | $0.99 | One permanent story is the smallest paid scope, so it stays at the cheap entry price. |
| Story: bigcatch | com.dancruz.biblestorypals.story.bigcatch | $1.00 (test/reference) | $0.99 | One permanent story is the smallest paid scope, so it stays at the cheap entry price. |
| Story: samaritan | com.dancruz.biblestorypals.story.samaritan | $1.00 (test/reference) | $0.99 | One permanent story is the smallest paid scope, so it stays at the cheap entry price. |
| Story: zacchaeus | com.dancruz.biblestorypals.story.zacchaeus | $1.00 (test/reference) | $0.99 | One permanent story is the smallest paid scope, so it stays at the cheap entry price. |
| Prayer: God Bless the People I Love | com.dancruz.biblestorypals.prayer.blessing | $1.00 (test/reference) | $0.99 | One permanent prayer is the smallest paid scope, so it stays at the cheap entry price. |
| Everything Pack | com.dancruz.biblestorypals.bundle.everything | $6.49 (test/reference) | $4.99 | All current stories and prayers; lower than the $5.97 proposed component total and fixes the current $6.49 overcharge versus $5 components. |

All current product IDs above are existing source IDs; do not replace them in implementation. Existing purchases must retain their content. “World” price measures newly unlocked stories; languages are included. The paid Blessing prayer is separate from both world products.

## Marketing and launch plan

**Starter offer:** Any single story or the Blessing prayer at $0.99 is the smallest paid scope. Present to adults after the free sample, with the free stories still available.

**Launch-window pack/feature:** Use the existing Everything Pack at a proposed $4.49 for actual launch days 1–7, then $4.99. At normal proposed prices, two worlds plus the paid prayer cost $5.97, so the bundle is a real saving. For December 5, use this only if already approved and tested; otherwise launch with the confirmed existing catalog and queue the correction.

**Store angle:** Hook: “Read, listen, then play the story.” Show EN/ES switching, a story mini-game and what the free sample includes. Nativity is an existing seasonal angle, not a new paid Christmas chapter. Present a finite one-time family purchase.

**Social angle:** Prepare a parent-facing EN/ES page-switch clip, Noah play clip and Nativity read-and-play clip. Draft CTA: “Start with three stories; choose a story, world or complete pack.” Use church/family educator channels only through owner-approved posts, never by messaging people from this task.

Use D as the actual verified release day, not an expired target. D−7 to D−1: owner checks the proposed price/contents, captures real footage and prepares one store page plus three organic clips. D to D+2: publish the clearest gameplay clip and feature the starter choice only after availability is confirmed. D+3 to D+7: explain the launch feature/pack and exact ending date if paid. D+8: remove expired messaging and restore the stated regular offer if one was approved. D+14 and D+28: review aggregate outcomes before changing one offer or creative at a time. If already live, use a dated relaunch/update window and do not call it a first launch. These are tasks for a later authorized release, not actions performed by this review.

## Release dependencies and measurement

Reconcile listing, native product approvals and bundle arithmetic. Android wrapper presence does not prove an Android billing catalog: do not promise native paid unlocks there without evidence. Child-target audience, parent area and store assets must match the release build.

**Measure:** Store-page conversion and aggregate item mix; adult usability tests should measure whether parents can explain the free sample and one-time bundle before buying. No third-party child analytics.

Discount claims must use a genuine comparison price or the stated component total. Honor prior ownership, keep permanent unlocks permanent, and show store-localized prices in any implemented purchase UI. A new bundle here is an implementation dependency, not an existing product. No prices, purchase logic, gameplay files, engine version, store settings or public posts are changed by this document.

## Evidence

- [js/unlocks.js](https://github.com/Dan8NOD/bible-story-pals/blob/e87b2672fae596f48ab9ff17728b24f32ef7b0f6/js/unlocks.js)
- [ios/App/App/Unlocks.storekit](https://github.com/Dan8NOD/bible-story-pals/blob/e87b2672fae596f48ab9ff17728b24f32ef7b0f6/ios/App/App/Unlocks.storekit)
- [js/stories.js](https://github.com/Dan8NOD/bible-story-pals/blob/e87b2672fae596f48ab9ff17728b24f32ef7b0f6/js/stories.js)
- [js/prayers.js](https://github.com/Dan8NOD/bible-story-pals/blob/e87b2672fae596f48ab9ff17728b24f32ef7b0f6/js/prayers.js)
- [docs/app-store-listing.md](https://github.com/Dan8NOD/bible-story-pals/blob/e87b2672fae596f48ab9ff17728b24f32ef7b0f6/docs/app-store-listing.md)
