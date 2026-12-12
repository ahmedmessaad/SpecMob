import type { Guide } from '../types'

export const specSheetGuide: Guide = {
  slug: 'how-to-read-a-phone-spec-sheet',
  title: 'How to read a phone spec sheet',
  metaTitle: 'How to Read a Phone Spec Sheet: What Matters',
  description:
    'A spec sheet lists dozens of numbers. Which ones matter, which ones mislead, and why benchmark scores from different tests cannot be compared.',
  lede: `A spec sheet lists dozens of numbers, and the biggest ones on the box are not always the most useful. Here is what each section tells you, what it hides, and the traps to avoid when you compare two phones.`,
  field: 'b',
  published: '2026-11-29',
  updated: '2026-11-29',
  takeaways: [
    `Numbers only compare when they were measured the same way. Two benchmark scores from different tests say nothing about each other.`,
    `The big headline figures (megapixels, peak watts, peak nits) are the least reliable. Sensor size, real charging time and typical brightness say more.`,
    `The most important lines are often the plain ones: update promise, water rating and battery replacement.`,
  ],
  blocks: [
    { t: 'h2', id: 'idea', text: `The one rule` },
    {
      t: 'p',
      text: `A spec sheet is a list of claims, and a number is only useful if it can be compared with another number measured the same way. A phone with 5,000 mAh and a phone with 4,800 mAh do not necessarily last in that order, because the screen, the chip and the software also decide how fast the battery empties.`,
    },
    {
      t: 'p',
      text: `Read each line as “what does this tell me, and what does it leave out?” The table below does that for the lines that matter most.`,
    },

    {
      t: 'table',
      head: [`Line`, `What it tells you`, `What it leaves out`],
      rows: [
        [`Chipset`, `The processor and its generation`, `How well it is cooled and tuned in that phone`],
        [`RAM`, `How many apps stay ready`, `Speed of any one app. See [how much RAM you need](/guide/how-much-ram-does-a-phone-need)`],
        [`Storage`, `How many photos and apps fit`, `Whether the storage is fast. Newer standards read and write faster`],
        [`Display`, `Panel type, size, refresh rate, brightness`, `Quality of tuning. See [the display guide](/guide/oled-lcd-and-refresh-rate-explained)`],
        [`Battery (mAh)`, `Capacity of the cell`, `How efficiently the phone uses it`],
        [`Charging (W)`, `Peak charging power`, `How long a full charge really takes`],
        [`Main camera`, `Sensor size, aperture, stabilisation`, `Image processing, which decides the final photo`],
        [`IP rating`, `Dust and water resistance`, `Whether it survives salt water, drops or hot water`],
        [`Updates`, `How long the maker will patch it`, `Whether the promise includes security only or full updates`],
      ],
    },

    { t: 'h2', id: 'chip', text: `Chipset and benchmark scores` },
    {
      t: 'p',
      text: `A newer chip generation is usually faster and more efficient than an older one in the same tier. Within a tier, the name tells you roughly where a chip sits. Across makers it is harder, because each maker names its chips differently.`,
    },
    {
      t: 'p',
      text: `Benchmark scores look easy to compare, and they are the number most often misread. A score from a multi-core test and a score from a single-core test are different measurements. A graphics score from one test is not on the same scale as a graphics score from another. If one phone shows 11,000 and another shows 4,700, check that they come from the same test on the same settings before you decide one is more than twice as fast. Only compare benchmark numbers when the test names match.`,
    },

    { t: 'h2', id: 'battery', text: `Battery and charging` },
    {
      t: 'p',
      text: `Battery capacity in mAh is a fair first guide, and bigger is usually better in the same kind of phone. Some newer batteries pack more capacity into the same size, so two phones can have a different number and a similar thickness. Treat the figure as a starting point and look for a battery test or real-life endurance figure.`,
    },
    {
      t: 'p',
      text: `Charging watts are a peak. A phone that reaches its top power for a few minutes and then slows down may charge more slowly overall than the number suggests. Look for a time to reach 50% or 100%. Our [fast charging guide](/guide/fast-charging-explained) explains the curve.`,
    },

    { t: 'h2', id: 'camera', text: `Camera lines` },
    {
      t: 'p',
      text: `Megapixels say how many dots a photo has, not how good they are. Sensor size, aperture and stabilisation affect low-light results far more. A telephoto lens is worth more than a long list of extra low-resolution lenses. Our [camera guide](/guide/choose-a-phone-camera-by-what-you-shoot) goes through this by what you shoot.`,
    },

    { t: 'h2', id: 'plain', text: `The plain lines that matter most` },
    {
      t: 'ul',
      items: [
        `**Update promise.** The end date matters more than the chip. See [how long a phone will last](/guide/how-long-will-a-phone-last).`,
        `**IP rating.** IP68 means dust-tight and protected against continuous immersion in water. IP54 means splash resistance only. The first digit is dust, the second is water.`,
        `**Network bands and eSIM.** A phone must support the bands your carrier uses. This matters most for imports. See [China and global editions](/guide/china-version-vs-global-version).`,
        `**Weight and thickness.** You hold it every day. A few grams show on a spec sheet and in the hand.`,
        `**Box contents.** Many phones no longer include a charger. Check before you assume.`,
      ],
    },

    { t: 'h2', id: 'compare', text: `How to compare two phones fairly` },
    {
      t: 'ul',
      items: [
        `Compare within a price tier. A score that is good for a budget phone is not the same as one that is good for a flagship.`,
        `Compare the same test or the same unit, or do not compare the number at all.`,
        `Give the plain lines (updates, battery, water rating) more weight than the headline numbers.`,
        `Use a side-by-side tool. [Compare up to three phones](/compare) and look at where they differ, not at everything.`,
      ],
    },

    { t: 'h2', id: 'questions', text: `Questions people ask` },
    {
      t: 'p',
      text: `**Which spec matters most?** For most people, the update promise and the battery. A fast phone that stops receiving security fixes is a worse buy than a slightly slower one that is supported for years.`,
    },
    {
      t: 'p',
      text: `**Should I trust benchmark scores?** Trust them only when two phones were measured with the same test. They are good at showing a big gap between tiers and poor at ranking two similar phones.`,
    },
    {
      t: 'p',
      text: `**Why does Specmob use scores instead of raw specs?** A Smart Score combines many specs into one number rated against phones in the same price tier, so you can compare without reading every line. [What a Smart Score means](/guide/what-a-smart-score-means) explains how to use it.`,
    },

    { t: 'h2', id: 'budget', text: `What this means for your budget` },
    {
      t: 'p',
      text: `Spend on the lines that you will feel every day: battery, display, updates and camera. [Pick a phone](/pick) to set a budget and priorities, and let the ranking do the line-by-line work.`,
    },
  ],
  related: ['what-a-smart-score-means', 'how-much-ram-does-a-phone-need'],
}
