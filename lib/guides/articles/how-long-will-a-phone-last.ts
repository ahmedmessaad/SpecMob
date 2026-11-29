import type { Guide } from '../types'

export const phoneLongevity: Guide = {
  slug: 'how-long-will-a-phone-last',
  title: 'How long will a phone last?',
  metaTitle: 'How Long Will a Phone Last? Updates, Battery, Repair',
  description:
    'How long a phone lasts depends on updates and battery, not speed. What EU, UK, US and Canadian rules say, plus a five-point check before you buy.',
  lede: `Most phones sold today are fast enough for years. What ends their life is the last security update and a worn-out battery, and both are things you can check before you buy.`,
  field: 'c',
  published: '2026-11-28',
  updated: '2026-11-28',
  takeaways: [
    `Software support is now the main limit on a phone’s life. Look for the end date, not just the number of years.`,
    `The EU sets minimum update, battery and spare-part rules. The UK requires makers to state their update period. In the US and Canada you rely on the maker’s promise.`,
    `The battery wears out first. Check what a replacement costs before you buy.`,
  ],
  blocks: [
    { t: 'h2', id: 'updates', text: `Why updates, not hardware, end a phone’s life` },
    {
      t: 'p',
      text: `Most phones sold in the past five years are fast enough for years of ordinary use. What ends their useful life is the day security patches stop, and the day the battery no longer lasts until evening. Both can be checked before you buy.`,
    },
    {
      t: 'p',
      text: `Google and Samsung currently promise up to seven years of updates on their recent flagships. Apple does not publish a fixed number, though its recent phones have received iOS updates for many years. Many cheaper Android phones promise only a few years, so always check the exact model.`,
    },

    { t: 'h2', id: 'rules', text: `What the rules say in the EU, UK, US and Canada` },
    {
      t: 'ul',
      items: [
        `**European Union.** Since June 2025, phones placed on the EU market must follow ecodesign rules: at least five years of operating-system and security updates after the maker stops selling the model, a battery that keeps at least 80% of its capacity after 800 charge cycles, and spare parts available for years. An energy label shows these figures. Check the label on the shop page.`,
        `**United Kingdom.** UK security rules require makers to publish the minimum period a phone will receive security updates. Look for that statement on the product page.`,
        `**United States and Canada.** There is no equivalent national rule for update length, so the maker’s promise is what you have. Get it from the product page and write down the end date.`,
      ],
    },
    {
      t: 'p',
      text: `These rules apply by where a phone is sold. A phone bought in the US does not carry EU rights, and an imported phone may fall outside all of them. Our guide to [China and global editions](/guide/china-version-vs-global-version) explains why that matters.`,
    },

    { t: 'h2', id: 'checklist', text: `Five checks before you buy` },
    {
      t: 'ul',
      items: [
        `**The end date.** Release date plus promised years. A phone released in 2026 with seven years is supported into 2033.`,
        `**Security patch frequency.** Monthly is better than quarterly.`,
        `**Battery replacement.** Ask what it costs and who does it. A phone with a cheap, easy battery swap is a longer-lived phone.`,
        `**Water and dust rating.** IP68 means dust-tight and protected against continuous immersion in water. Check the rating on the phone’s page.`,
        `**Storage.** The smallest option fills up first. If you plan to keep the phone five years, choose the next size up.`,
      ],
    },

    { t: 'ranking', title: `Top-ranked phones for battery life`, category: 'battery-life', limit: 3 },

    { t: 'h2', id: 'battery-care', text: `Making the battery last longer` },
    {
      t: 'ul',
      items: [
        `Use the charge limit setting if your phone has one. Stopping at 80% or 85% slows wear.`,
        `Avoid heat. Do not leave the phone in a hot car or charge it under a pillow.`,
        `Replace the battery before you replace the phone. It is usually the cheapest way to add a year or two, as long as updates continue.`,
      ],
    },

    { t: 'h2', id: 'questions', text: `Questions people ask` },
    {
      t: 'p',
      text: `**Does a phone stop working when updates end?** No. It keeps working, but it stops receiving fixes for newly found security holes. Over time some apps, banking apps in particular, may also stop supporting very old software versions. That is why the end date matters more than the age of the phone.`,
    },
    {
      t: 'p',
      text: `**Is a battery replacement worth it?** Our rule of thumb: yes, if the phone still has at least two years of updates left and the replacement costs less than about a quarter of what the phone would cost to replace. A worn battery on a phone with one year of updates left is a signal to start shopping.`,
    },
    {
      t: 'p',
      text: `**Can a phone really last seven years?** The software promise can. The hardware side depends on you: a battery replacement around year three or four, a case, and a screen protector are the usual price. Phones kept that long tend to be flagships bought with enough storage, because storage and battery wear are the two things that make an old phone feel old.`,
    },
    {
      t: 'p',
      text: `**What about refurbished phones?** Count from the original release date, not from the day you buy. A refurbished phone released in 2025 with a seven-year promise is supported until 2032, and you are buying the remaining years at a lower price. Ask for the battery health figure and the warranty length. Our guide to [last year’s flagship or this year’s phone](/guide/last-years-flagship-or-this-years-phone) shows how to price those remaining years.`,
    },
    {
      t: 'p',
      text: `**Where do I find the update promise?** On the maker’s product page or support page, usually under software updates or specifications. If you cannot find it, treat that as a warning. In the EU, the energy label and product information sheet should carry it. In the UK, makers must publish the security update period.`,
    },

    { t: 'h2', id: 'budget', text: `What this means for your budget` },
    {
      t: 'p',
      text: `Take two example phones. One costs 800 and gets seven years of updates, about 114 a year. The other costs 400 and gets three years, about 133 a year. The cheaper phone is more expensive to own. For anyone who keeps a phone for a long time, cost per year of support belongs next to the sticker price.`,
    },
    {
      t: 'p',
      text: `[Pick a phone](/pick) with your budget and priorities, or read [how we score](/methodology) to see what goes into a Smart Score. Comparing last year’s model with this year’s? See [last year’s flagship or this year’s phone](/guide/last-years-flagship-or-this-years-phone).`,
    },
  ],
  related: ['last-years-flagship-or-this-years-phone', 'china-version-vs-global-version'],
}
