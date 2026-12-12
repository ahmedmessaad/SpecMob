import type { Guide } from '../types'

export const smartScoreGuide: Guide = {
  slug: 'what-a-smart-score-means',
  title: 'What a Smart Score means, and how to use it',
  metaTitle: 'What a Smart Score Means and How to Use It',
  description:
    'A Smart Score is a ten-point rating given within a price tier. What goes into it, what it cannot tell you, and five common ways to misread it.',
  lede: `A Smart Score is one number on a ten-point scale, rated within a price tier. Here is what goes into it, what it does not tell you, and the mistakes people make when they read it.`,
  field: 's',
  published: '2026-11-29',
  updated: '2026-11-29',
  takeaways: [
    `A Smart Score is the average of six components, each rated from 1 to 10 against phones in the same price tier.`,
    `It describes quality within a tier, so an 8.5 budget phone and an 8.5 flagship are not equal.`,
    `Use the components and the price, not just the total.`,
  ],
  blocks: [
    { t: 'h2', id: 'parts', text: `What goes into the number` },
    {
      t: 'p',
      text: `The overall Smart Score is the average of six scores. Each one covers a part of the phone that buyers care about.`,
    },
    {
      t: 'ul',
      items: [
        `**Camera.** The main sensor, stabilisation, ultrawide, telephoto and zoom, and video capability.`,
        `**Performance.** The chip class and memory, plus benchmark results where they are listed.`,
        `**Battery.** Capacity relative to the device, and wired and wireless charging speed.`,
        `**Display.** Panel type, refresh rate, resolution, brightness and size.`,
        `**Build.** Materials, water and dust resistance, and durability features.`,
        `**Value.** What the hardware delivers for its price compared with phones of a similar price.`,
      ],
    },

    { t: 'h2', id: 'how', text: `How the scores are produced` },
    {
      t: 'p',
      text: `Specs come from public manufacturer listings and phone databases. An AI model rates each phone’s specs on the six components and stores a short written reasoning with the result. The best-of rankings are then computed from those specs and scores with fixed formulas. Specmob does not run hands-on lab tests, and it does not accept payment for placement. Every brand is scored by the same rules. The [how we score](/methodology) page has the details.`,
    },
    {
      t: 'p',
      text: `That is a spec-based rating, and it has limits. It cannot measure shutter lag, software polish or how a battery behaves in your day. Treat the score as a well-organised starting point, not a verdict.`,
    },

    { t: 'h2', id: 'tiers', text: `Why scores are rated within a tier` },
    {
      t: 'p',
      text: `Specmob groups phones into five tiers: budget, mid-range, upper mid-range, flagship and ultra flagship. Each component is rated against phones in the same tier. An 8.5 in the mid-range means an excellent phone for its price. It does not mean the phone matches an 8.5 flagship, which is held to a higher standard. That is why the tier always appears next to the score.`,
    },

    { t: 'h2', id: 'mistakes', text: `Five ways to misread a score` },
    {
      t: 'ul',
      items: [
        `**Comparing across tiers.** A 9.0 budget phone and a 9.0 flagship are different promises. Compare phones in the same tier, or at the same price.`,
        `**Treating tiny gaps as meaningful.** A difference of a tenth of a point is noise. On the compare page, a gap under 0.3 is labelled close for this reason.`,
        `**Ignoring the components.** Two phones can share the same total and be strong in different places. Look at the part you care about.`,
        `**Ignoring price.** A high score at a price you cannot reach is not an option. Check the current price and its history.`,
        `**Ignoring the edition.** A score applies to a specific edition. Our guide to [China and global versions](/guide/china-version-vs-global-version) shows how editions can differ.`,
      ],
    },

    { t: 'h2', id: 'example', text: `Same total, different phones` },
    {
      t: 'p',
      text: `Here is an invented example to show why components matter. Both phones score 8.0, but they get there differently.`,
    },
    {
      t: 'table',
      head: [`Component`, `Phone A`, `Phone B`],
      rows: [
        [`Camera`, `9`, `7`],
        [`Performance`, `8`, `9`],
        [`Battery`, `7`, `9`],
        [`Display`, `8`, `8`],
        [`Build`, `8`, `7`],
        [`Value`, `8`, `8`],
        [`Smart Score (average)`, `8.0`, `8.0`],
      ],
    },
    {
      t: 'p',
      text: `A buyer who shoots a lot of photos should look at Phone A. A buyer who games and wants a long battery should look at Phone B. The total hides that difference, and the [compare page](/compare) shows it.`,
    },

    { t: 'h2', id: 'colours', text: `What the colours mean` },
    {
      t: 'p',
      text: `Scores use one colour scale across the site. Blue is 9.0 and above, dark green is 8.0 and above, light green is 7.0 and above, amber is 6.5 and above, and red is anything lower. The scale is the same on every page so you can scan a list quickly.`,
    },

    { t: 'h2', id: 'questions', text: `Questions people ask` },
    {
      t: 'p',
      text: `**Why does an expensive phone sometimes get a low value score?** Value compares what the hardware delivers with what the phone costs, against phones at a similar price. Cheaper does not automatically mean better value, and a high price does not automatically mean poor value. A flagship that costs much more than its rivals for a similar spec list will score lower on value even if it scores well elsewhere.`,
    },
    {
      t: 'p',
      text: `**Can a score change?** Yes. Scores can change when a specification is corrected, when a phone’s price moves relative to its peers, or when the analysis is refreshed. If a score looks wrong to you, [tell us](/contact) and include the phone name and what looks off.`,
    },
    {
      t: 'p',
      text: `**Do affiliate links or ads affect scores?** No. Affiliate links never change a ranking or a score, and scores are produced the same way for every brand. See [Fund Specmob](/fund) for how the site pays its bills.`,
    },
    {
      t: 'p',
      text: `**Is a Smart Score a review?** No. A review reports what someone found after weeks of use. A Smart Score organises what a phone’s specifications say, within its price tier. Use it to build a shortlist, then read hands-on reviews for the finalists, especially on camera quality and software.`,
    },

    { t: 'h2', id: 'use', text: `How to use it well` },
    {
      t: 'ul',
      items: [
        `Decide your budget first. That fixes the tier.`,
        `Choose up to three priorities and let the [pick a phone](/pick) tool rank by them.`,
        `Open two or three finalists on the [compare page](/compare) and look at the components.`,
        `Check the price history on each phone’s page before you buy.`,
        `If you keep phones a long time, read [how long a phone lasts](/guide/how-long-will-a-phone-last) and weigh updates alongside the score.`,
      ],
    },
  ],
  related: ['how-long-will-a-phone-last', 'choose-a-phone-camera-by-what-you-shoot', 'last-years-flagship-or-this-years-phone'],
}
