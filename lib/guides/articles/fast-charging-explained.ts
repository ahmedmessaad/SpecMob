import type { Guide } from '../types'

export const fastChargingGuide: Guide = {
  slug: 'fast-charging-explained',
  title: 'Fast charging explained: watts, speed and battery wear',
  metaTitle: 'Fast Charging Explained: Watts, Speed, Battery Wear',
  description:
    'What the watt number on a phone really means, why the last 20% is slow, whether fast charging wears out the battery, and what to check before you buy.',
  lede: `Phone makers advertise charging in watts, and the biggest number wins the headline. What matters is how long a charge takes in daily life, whether a charger is in the box, and what fast charging does to the battery over the years.`,
  field: 'c',
  published: '2026-11-29',
  updated: '2026-11-29',
  takeaways: [
    `The watt figure is a peak. Charging is fast at first and slows as the battery fills, so look for the time to reach 50% and 100%.`,
    `Heat, not speed alone, is what wears a battery. A phone that stays cool while fast charging is fine, and a charge limit helps further.`,
    `Check the box. Many phones no longer include a charger, and a slow charger removes the benefit of a fast phone.`,
  ],
  blocks: [
    { t: 'h2', id: 'watts', text: `What the watt number means` },
    {
      t: 'p',
      text: `Watts are power: volts multiplied by amps. A higher watt figure means energy can flow into the battery faster. A 65 W phone can, in principle, charge about twice as fast as a 33 W phone with the same battery size.`,
    },
    {
      t: 'p',
      text: `In practice the number is the peak, reached for part of the charge only. Many mainstream phones charge in the range of 20 to 45 W, and some phones from Chinese brands go well beyond 100 W. The figure on the box tells you what is possible, not how long you will wait.`,
    },

    { t: 'h2', id: 'curve', text: `Why the last 20% is slow` },
    {
      t: 'p',
      text: `A battery cannot take full power all the way to the top. The phone charges at high power while the battery is low, then reduces power as it fills to protect the cell. That is why a phone can reach half in about twenty minutes and take as long again to finish.`,
    },
    {
      t: 'p',
      text: `This is useful. A quick ten-minute top-up in the morning matters more than the time to reach 100%, which you will usually do overnight. When you compare phones, a time to 50% is often the more honest figure.`,
    },

    { t: 'h2', id: 'wear', text: `Does fast charging wear out the battery?` },
    {
      t: 'p',
      text: `Every battery loses capacity as it is charged and used. The big factor is heat. Fast charging produces more heat, so a phone that manages it well, with a good design and software that slows charging when the phone gets warm, loses little extra capacity. Makers also tune the charging curve to protect the battery.`,
    },
    {
      t: 'ul',
      items: [
        `**Keep it cool.** Do not fast charge under a pillow, in a hot car or in direct sun.`,
        `**Use the charge limit** if the phone has one. Stopping at 80% or 85% slows wear. Our guide to [how long a phone will last](/guide/how-long-will-a-phone-last) has more on battery care.`,
        `**Use the cable and charger that fit.** A poor cable can overheat and charge slowly.`,
        `**Do not worry about occasional fast charging.** It is a design feature, and the phone manages it.`,
      ],
    },

    { t: 'h2', id: 'standards', text: `Chargers, cables and standards` },
    {
      t: 'p',
      text: `Phones fast charge by agreeing a power level with the charger. Some makers use their own system and need their own charger to reach full speed. Others use the common USB Power Delivery standard, so one good charger can serve several devices.`,
    },
    {
      t: 'p',
      text: `Check the power rating of the charger and the cable as well as the phone. A 100 W phone on a 20 W charger will charge at the slower rate. If a phone uses a proprietary system, a third-party charger may fall back to a basic speed.`,
    },

    { t: 'h2', id: 'box', text: `Is a charger in the box?` },
    {
      t: 'p',
      text: `A growing number of phones ship without a charger, and in some markets the charger is sold separately. A phone that charges fast with its own charger can charge slowly with the one you already own. Add the cost of a suitable charger to the price when you compare, and check the box contents on the shop page.`,
    },

    { t: 'h2', id: 'wireless', text: `Wireless charging` },
    {
      t: 'p',
      text: `Wireless charging is convenient and usually slower than a cable. It also makes more heat. It is a good fit for a desk or a bedside, and a cable is better when you need speed. Qi2 is a newer wireless standard with magnets that hold the phone in place for better alignment. Check which version a phone and pad support.`,
    },

    { t: 'ranking', title: `Top-ranked phones for fast charging`, category: 'fast-charging', limit: 3 },

    {
      t: 'table',
      head: [`If you…`, `Prioritise`],
      rows: [
        [`Charge overnight`, `Battery size and a charge limit. Peak watts matter little`],
        [`Top up during the day`, `Time to 50% and a charger in the box`],
        [`Travel often`, `A charger you already own and a standard you can reuse`],
        [`Use a desk or bedside`, `Wireless charging, ideally Qi2`],
      ],
    },

    { t: 'h2', id: 'questions', text: `Questions people ask` },
    {
      t: 'p',
      text: `**Is 100 W charging safe?** Yes, when the phone and charger are designed together and the phone manages heat. Use the charger and cable made for it, and do not charge under bedding.`,
    },
    {
      t: 'p',
      text: `**Is it bad to charge to 100%?** Holding a battery at full for long periods causes slightly more wear. A charge limit or an overnight setting that delays the last part helps, but it is a small effect, and you should not let it make the phone less useful.`,
    },
    {
      t: 'p',
      text: `**Does fast charging work with any charger?** It works at the speed the weakest part allows: the charger, the cable or the phone. Match all three to get the headline speed.`,
    },

    { t: 'h2', id: 'budget', text: `What this means for your budget` },
    {
      t: 'p',
      text: `If you charge overnight, fast charging is a nice extra and not worth a large premium. If you top up through the day, pay for it. [Pick a phone](/pick) with fast charging and battery life as priorities, and see [how to read a phone spec sheet](/guide/how-to-read-a-phone-spec-sheet) for the other numbers.`,
    },
  ],
  related: ['how-long-will-a-phone-last', 'how-to-read-a-phone-spec-sheet'],
}
