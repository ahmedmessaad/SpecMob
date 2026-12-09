import type { Guide } from '../types'

export const refurbishedGuide: Guide = {
  slug: 'buying-a-refurbished-phone',
  title: 'Buying a refurbished phone without regret',
  metaTitle: 'Refurbished Phone Buying Guide: What to Check',
  description:
    'A refurbished flagship can beat a new mid-range phone, if you check updates, locks, battery health and warranty. The checks to make before you pay.',
  lede: `A refurbished flagship can beat a new mid-range phone for the same money, if you check four things before you pay: remaining updates, locks, battery health and warranty.`,
  field: 'c',
  published: '2026-11-29',
  updated: '2026-11-29',
  takeaways: [
    `Count update years from the original release date, then pay for the years that remain.`,
    `Check three locks before you pay: the carrier lock, the account lock and the IMEI status.`,
    `Battery health and warranty length decide whether refurbished is a bargain or a risk.`,
  ],
  blocks: [
    { t: 'h2', id: 'why', text: `Why refurbished makes sense in 2026` },
    {
      t: 'p',
      text: `Memory chips cost more this year and new phones have gotten pricier, which makes last year’s flagship, bought refurbished, more attractive than usual. A one-year-old flagship often costs about what a new upper mid-range phone does, and brings a better camera, a better screen and a longer remaining update period. The price of that deal is a few checks you would not need to make on a new phone.`,
    },

    { t: 'h2', id: 'grades', text: `What the condition grades mean` },
    {
      t: 'p',
      text: `There is no standard grading scale. Each seller defines its own, so “excellent” at one store can mean something different at another. Read the definition, look at photos of the actual unit if you can, and ask for the battery health as a separate figure.`,
    },
    {
      t: 'table',
      head: [`Typical label`, `Usually means`, `Ask about`],
      rows: [
        [`Like new or excellent`, `No visible marks, fully tested.`, `Battery health and whether a new battery was fitted.`],
        [`Good`, `Light marks on the frame or screen.`, `Screen condition and any burn-in on OLED screens.`],
        [`Fair`, `Visible wear, works properly.`, `Photos of the exact unit and the return window.`],
      ],
    },

    { t: 'h2', id: 'checks', text: `The five checks` },
    {
      t: 'ul',
      items: [
        `**Remaining updates.** Release date plus the promised years. A phone released in 2025 with a seven-year promise is supported until 2032. Our guide to [how long a phone lasts](/guide/how-long-will-a-phone-last) explains how to find the promise.`,
        `**Battery health.** iPhones show a percentage in their settings. Many Android phones show battery health in settings or in the maker’s diagnostics app. Below about 85% you should expect a battery replacement within a year or two.`,
        `**Locks.** Confirm the phone is not carrier-locked to a network you do not use, and that the previous owner’s Apple or Google account is removed. An account-locked phone can be unusable.`,
        `**IMEI status.** The IMEI is the phone’s serial number. Run it through an IMEI check to make sure the phone has not been reported lost or stolen, since a blocked phone may not connect to a network.`,
        `**Function test.** Check both cameras, the speakers, the microphone, the charging port, face or fingerprint unlock and the screen for dead pixels or burn-in.`,
      ],
    },

    { t: 'h2', id: 'where', text: `Where to buy` },
    {
      t: 'table',
      head: [`Source`, `Good for`, `Watch for`],
      rows: [
        [`Maker or certified refurbisher`, `Tested units, a fitted battery in many cases, a proper warranty`, `Higher prices than other sources.`],
        [`Large retailer’s refurbished range`, `Wide choice, standard returns`, `Grades defined by the seller. Check the warranty length.`],
        [`Marketplace seller`, `Lower prices`, `Policies vary by seller. Check who ships it and who handles returns.`],
        [`Private sale`, `The lowest price`, `No warranty. Meet in person, check the IMEI and the account lock before you pay.`],
      ],
    },

    { t: 'h2', id: 'price', text: `What it should cost` },
    {
      t: 'p',
      text: `Use the same method as in our guide to [last year’s flagship or this year’s phone](/guide/last-years-flagship-or-this-years-phone): divide the price by the update years that remain. A refurbished phone with six years left at 480 costs 80 a year. A new phone with seven years left at 680 costs about 97. The saving is real, but it shrinks if the battery needs replacing soon.`,
    },
    {
      t: 'p',
      text: `Our rule of thumb: a refurbished phone should cost at least 20% less than the same model new and discounted. If the gap is smaller, the new phone’s warranty and fresh battery are usually worth the difference.`,
    },
    { t: 'best', title: `Highest-scoring phones up to $500 today`, budget: 500, limit: 3, note: `New-phone prices from Specmob’s tracker, for comparison with refurbished offers.` },
    { t: 'best', title: `Highest-scoring phones up to $700 today`, budget: 700, limit: 3 },

    { t: 'h2', id: 'arrival', text: `When it arrives: the first-week check` },
    {
      t: 'p',
      text: `Treat the first days as an inspection period, and make sure you know the return deadline before the box is opened. Run every function once: both cameras, all speakers, the microphone, charging with a standard cable, Wi-Fi, mobile data, face or fingerprint unlock and the screen at full brightness on a white background. Open the settings and confirm the model, storage size and the security patch date match what you ordered. A phone that has not received a recent patch may be near the end of its support.`,
    },
    {
      t: 'p',
      text: `Then check the battery under real use. Charge it fully, use it normally for a day, and note when it drops below 20%. A refurbished phone whose battery lasts half a day on its first full day is better returned than kept.`,
    },
    {
      t: 'ul',
      items: [
        `**Mistake: skipping the return window.** Most problems show up in the first week. Do not leave the phone in the box.`,
        `**Mistake: buying a model near the end of its support.** A cheap price on a phone with one year of updates left is not a bargain. Check the end date first.`,
        `**Mistake: trusting a grade without photos.** Ask for pictures of the exact unit, or buy where returns are easy.`,
        `**Mistake: paying for “unlocked” without checking.** Insert a SIM from a different network before you consider the purchase final.`,
      ],
    },

    { t: 'h2', id: 'rights', text: `Your rights` },
    {
      t: 'ul',
      items: [
        `**Buying from a business.** Consumer law gives you rights when you buy from a trader. In the EU a legal guarantee of at least two years applies, though some countries allow one year for second-hand goods. In the UK, the Consumer Rights Act covers goods bought from traders. Check the seller’s terms for details.`,
        `**United States and Canada.** Protection depends on the seller’s policy and on local law. Get the warranty and return terms in writing.`,
        `**Private sales.** These usually come with no warranty, often “sold as seen”. Only buy this way if you can test the phone first.`,
      ],
    },

    { t: 'h2', id: 'sell', text: `If you are selling your own phone` },
    {
      t: 'p',
      text: `The same checks apply in reverse. Sign out of your Apple or Google account, remove the SIM or eSIM, and reset the phone to factory settings. Buyers pay more for a phone with documented battery health and no locks. [See what your phone is worth](/tradein-estimate) before you accept a trade-in offer, since the estimate shows how condition changes the price.`,
    },
    {
      t: 'p',
      text: `Comparing a refurbished phone against a new one? [Compare](/compare) them, or [pick a phone](/pick) with your budget and priorities. Shopping this week? See [how to spot a real phone deal](/guide/how-to-spot-a-real-phone-deal).`,
    },
  ],
  related: ['how-to-spot-a-real-phone-deal', 'last-years-flagship-or-this-years-phone', 'how-long-will-a-phone-last'],
}
