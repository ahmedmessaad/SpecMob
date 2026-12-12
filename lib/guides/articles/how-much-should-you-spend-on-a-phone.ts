import type { Guide } from '../types'

export const budgetGuide: Guide = {
  slug: 'how-much-should-you-spend-on-a-phone',
  title: 'How much should you spend on a phone?',
  metaTitle: 'How Much Should You Spend on a Phone?',
  description:
    'What more money buys at each phone price level, where the gains flatten out, and how to set a budget by cost per year instead of the sticker price.',
  lede: `Phone prices run from under $200 to well over $1,500, and the right amount is not the biggest one you can afford. Here is what extra money actually buys at each step, and where it stops being worth it.`,
  field: 'd',
  published: '2026-11-29',
  updated: '2026-11-29',
  takeaways: [
    `The biggest gains come early. Moving from a very cheap phone to a mid-range one changes more than moving from mid-range to flagship.`,
    `Think in cost per year. A phone that is supported for seven years can cost less to own than a cheaper phone supported for three.`,
    `Scores are tier-relative. Compare phones within a price level, not across a wide range.`,
  ],
  blocks: [
    { t: 'h2', id: 'idea', text: `Start with what you use, not what you can afford` },
    {
      t: 'p',
      text: `Most people use a phone for messages, browsing, social apps, maps, photos and video. Those jobs run well on a phone at almost any price today. What changes with money is how long the phone stays smooth, how good the camera and screen are in hard conditions, and how many years it gets updates.`,
    },
    {
      t: 'p',
      text: `So the useful question is what you would notice. Write down your top two or three things, for example battery, camera or a screen that is easy on the eyes, and spend where those improve.`,
    },

    { t: 'h2', id: 'levels', text: `What more money buys` },
    {
      t: 'table',
      head: [`Price level`, `What you usually get`, `What you usually give up`],
      rows: [
        [`Under $300`, `Enough speed for everyday apps, big batteries, a usable camera in good light`, `Fast sustained performance, top camera quality in low light, long update promises`],
        [`Around $500`, `Smoother screens, stronger chips, better cameras, often longer updates`, `The very best cameras and materials`],
        [`Around $700`, `Close to flagship speed and screen quality, strong cameras, longer support`, `The top zoom lenses and the newest features`],
        [`$1,000 and up`, `Best cameras, best screens, premium build, the longest update promises`, `Value per dollar. The gains are real but small`],
      ],
    },
    {
      t: 'p',
      text: `These are general patterns, not rules. Individual phones break them, which is why a ranking by actual specifications is more useful than a rule of thumb.`,
    },

    { t: 'best', title: `Highest-scoring phones up to $300 today`, budget: 300, limit: 3, note: `Pulled from Specmob’s tracked prices when this page loads.` },
    { t: 'best', title: `Highest-scoring phones up to $500 today`, budget: 500, limit: 3 },
    { t: 'best', title: `Highest-scoring phones up to $700 today`, budget: 700, limit: 3 },

    { t: 'h2', id: 'flattening', text: `Where the gains flatten out` },
    {
      t: 'p',
      text: `Most of the difference between a good phone and a very good one lies in the camera, the screen and the build. Speed stops being a limit for most people somewhere in the mid-range. Above that you pay for refinement: a better telephoto lens, a brighter screen, a lighter frame.`,
    },
    {
      t: 'p',
      text: `That does not make a flagship a bad buy. If you take a lot of photos, keep a phone for many years or use it for work, the extra can pay off. It is a bad buy when you pay for features you will not use.`,
    },

    { t: 'h2', id: 'per-year', text: `Think in cost per year` },
    {
      t: 'p',
      text: `Divide the price by the years of software updates. A phone at 800 with seven years of updates costs about 114 a year. A phone at 400 with three years costs about 133 a year. The cheaper phone costs more to own, and you will be shopping again sooner. Our guide to [how long a phone will last](/guide/how-long-will-a-phone-last) shows how to check the end date.`,
    },
    {
      t: 'p',
      text: `The reverse also holds. If you replace your phone every two years, long support is worth less to you, and a cheaper phone makes sense. The best price is the one that fits how long you will keep it.`,
    },

    { t: 'h2', id: 'timing', text: `Timing and condition` },
    {
      t: 'ul',
      items: [
        `**Last year’s model.** It often gives most of the performance for less. See [last year’s flagship or this year’s phone](/guide/last-years-flagship-or-this-years-phone).`,
        `**Sales.** Check the price history before you trust a discount. Our guide to [spotting a real phone deal](/guide/how-to-spot-a-real-phone-deal) explains how.`,
        `**Refurbished.** A good refurbished phone can move you up a tier for the same money. See [buying a refurbished phone](/guide/buying-a-refurbished-phone).`,
      ],
    },

    { t: 'h2', id: 'questions', text: `Questions people ask` },
    {
      t: 'p',
      text: `**Is a $1,000 phone worth it?** If you value the best camera, the best screen and the longest support, and you keep the phone for years, it can be. For most people a mid-range phone at about half the price does the same daily jobs.`,
    },
    {
      t: 'p',
      text: `**Is a cheap phone a false economy?** Not always. A phone under $300 can be a good buy if you check the update promise and the battery. It becomes a poor buy when support ends after two years.`,
    },
    {
      t: 'p',
      text: `**Should I count a case and a charger?** Yes. If the phone has no charger in the box, or you want a case and screen protector, add that to the price.`,
    },

    { t: 'h2', id: 'budget', text: `Set your budget` },
    {
      t: 'p',
      text: `Use the budget dial on the [home page](/) or the [Pick tool](/pick). Set a ceiling, choose up to three priorities, and Specmob ranks phones up to that price, with phones up to 5% above it marked as over budget. Prices vary by region and retailer, so treat the number as a guide. To see how the score works, read [what a Smart Score means](/guide/what-a-smart-score-means).`,
    },
  ],
  related: ['last-years-flagship-or-this-years-phone', 'what-a-smart-score-means'],
}
