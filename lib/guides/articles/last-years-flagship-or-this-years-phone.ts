import type { Guide } from '../types'

export const lastYearsFlagship: Guide = {
  slug: 'last-years-flagship-or-this-years-phone',
  title: 'Last year’s flagship or this year’s phone?',
  metaTitle: 'Last Year’s Flagship or This Year’s Phone?',
  description:
    'Last year’s flagship on discount or this year’s model? Three checks to decide: price per year of support, what really changes, and where you buy it.',
  lede: `A discounted flagship from last year and a new phone often cost the same. Three checks tell you which one is the better buy for how long you keep a phone.`,
  field: 'b',
  published: '2026-11-28',
  updated: '2026-11-28',
  takeaways: [
    `Compare price per remaining year of software support, not the sticker price. A newer phone with the same promise gets one more year of updates.`,
    `A discounted last-year flagship usually beats a new mid-range phone on camera and screen. It loses on warranty and battery if you buy it refurbished or used.`,
    `Pay extra for this year’s model only when it changes something you will notice.`,
  ],
  blocks: [
    { t: 'h2', id: 'short-answer', text: `The short answer` },
    {
      t: 'p',
      text: `For most buyers in the US, Canada, the UK and Europe, a last-year flagship at a real discount is better value than a new phone one tier down at the same price. A new flagship is worth its premium only when it adds something you will use. Three checks show which case you are in.`,
    },

    { t: 'h2', id: 'support', text: `Check 1: price per year of support` },
    {
      t: 'p',
      text: `Google and Samsung currently promise up to seven years of software updates on their recent flagships. The clock starts at launch, so a phone released a year later keeps getting updates a year longer, even under the same promise. That extra year is the cleanest measure of what age costs you.`,
    },
    {
      t: 'p',
      text: `Here is the arithmetic with example prices, not live ones. Say a one-year-old flagship costs 480 and the new model costs 680, both with seven-year promises. The older phone has about six years of updates left, so it costs 80 per remaining year. The newer one has seven, so about 97. The older phone is cheaper per year, but by less than the sticker price suggests. If the older phone cost 580, the gap would almost vanish.`,
    },
    {
      t: 'p',
      text: `Run it with your own prices. Our rule of thumb: if the per-year cost is within about 10%, buy the one you want more, and give extra weight to battery health and warranty.`,
    },

    { t: 'h2', id: 'changes', text: `Check 2: what actually changes year to year` },
    {
      t: 'ul',
      items: [
        `**Updates.** One extra year, as above. It matters most if you keep phones for five years or more.`,
        `**Battery.** A new phone has a fresh battery. A refurbished or open-box phone may not. Ask for the battery health figure before you buy.`,
        `**Camera.** Year-over-year changes usually show up in one lens, such as the telephoto, or in processing. Compare the lenses you use, not the headline megapixels.`,
        `**Chip and heat.** Newer chips are usually more efficient, but last year’s flagship chip is still fast for everyday use. Heat matters mostly in long gaming sessions.`,
        `**Battery size and charging.** Check both numbers. They vary more between brands than between generations.`,
      ],
    },

    { t: 'h2', id: 'where', text: `Check 3: where you buy it` },
    { t: 'p', text: `A discounted new phone, a refurbished phone and a used phone are three different purchases.` },
    {
      t: 'table',
      head: [`Source`, `Good for`, `Watch for`],
      rows: [
        [`New, discounted`, `Full warranty and a fresh battery`, `Discounts tied to a trade-in or a carrier lock. Read the conditions.`],
        [`Refurbished by a retailer or maker`, `A large saving, usually tested`, `Battery health, warranty length and whether the phone is unlocked.`],
        [`Used, private sale`, `The biggest saving`, `No warranty. Check the IMEI, locks and battery.`],
      ],
    },

    { t: 'h2', id: 'midrange', text: `New mid-range, or last year’s flagship?` },
    {
      t: 'p',
      text: `This is the other common version of the question. At one budget, a new upper mid-range phone and a discounted flagship are often close in price. Specmob scores phones within their tier, so an 8.5 mid-range phone is not a weaker flagship. It is a strong phone for its price. The flagship tends to win on camera hardware and display, and the newer mid-range phone on battery and warranty. If you will keep the phone five years, weigh updates and battery first.`,
    },
    { t: 'best', title: `Highest-scoring phones up to $700 today`, budget: 700, limit: 3, note: `Pulled from Specmob’s tracked prices when this page loads.` },
    { t: 'best', title: `Highest-scoring phones up to $900 today`, budget: 900, limit: 3 },

    { t: 'h2', id: 'verdict', text: `Choose last year’s, or this year’s` },
    {
      t: 'table',
      head: [`Choose last year’s phone if`, `Choose this year’s phone if`],
      rows: [
        [`The per-year cost is clearly lower, by more than about 15%`, `The per-year cost is within about 10%`],
        [`You keep phones three to four years`, `You keep phones five years or longer`],
        [`Its camera and screen already do what you need`, `The new model upgrades a lens or feature you use`],
        [`It is new, or refurbished with a long warranty`, `The older model is only available used`],
      ],
    },

    { t: 'h2', id: 'examples', text: `Two real questions, worked through` },
    {
      t: 'p',
      text: `**A Pixel 7 owner, four and a half years in.** A typical question this week: a refurbished Pixel 10 at €478, a refurbished Pixel 10 Pro at €549, or a new Pixel 11 at €679. The buyer wants to keep the phone four years and rarely takes photos. Assume, as an example, that the Pixel 10 launched in August 2025 and the Pixel 11 in August 2026, each with a seven-year promise. That leaves about 5.7 years for the Pixel 10 and 6.7 for the Pixel 11. The refurbished Pixel 10 costs about €84 per remaining year, the Pixel 10 Pro about €96, the new Pixel 11 about €101. For someone who rarely shoots photos and keeps phones four years, the Pixel 10 wins easily: the extra year of support on the Pixel 11 is a year they will not use.`,
    },
    {
      t: 'p',
      text: `**A Galaxy S22 Ultra owner with a worn battery.** Another typical question: a Pixel 11 Pro at €799 against a Galaxy S26 Ultra at €850 with a trade-in. A €50 gap is too small to decide on price, so decide on the annoyance you have today. If your complaint is battery wear, ask which phone has the larger battery and cheaper replacement. If it is shutter lag or photos of people, try both in a shop or buy where returns are easy. When two phones cost almost the same, the return window is worth more than the spec sheet.`,
    },
    {
      t: 'p',
      text: `The pattern in both cases: the per-year number narrows the field, and your own habits make the final call. The prices above come from forum posts and are examples of the method, not offers.`,
    },

    { t: 'h2', id: 'history', text: `Use price history, not “percent off”` },
    {
      t: 'p',
      text: `A discount only means something against the price the phone usually sells for. Every phone page on Specmob has a price history chart. Open it before you buy. If today’s price is at or near the lowest point, it is a real discount. If it equals last month’s price, the sale is just the price.`,
    },
    {
      t: 'p',
      text: `Not sure what you need? [Pick a phone](/pick) with your budget and two priorities, or [compare](/compare) two candidates side by side. If you have an old phone to sell, [see what it is worth](/tradein-estimate) first. It changes the real price of the upgrade.`,
    },
  ],
  related: ['buy-now-or-wait-galaxy-s27', 'how-long-will-a-phone-last'],
}
