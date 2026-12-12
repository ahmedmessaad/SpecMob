import type { Guide } from '../types'

export const buyNowOrWait: Guide = {
  slug: 'buy-now-or-wait-galaxy-s27',
  title: 'Galaxy S27: buy a flagship now or wait?',
  metaTitle: 'Galaxy S27: Buy a Flagship Now or Wait?',
  description:
    'Galaxy S27 is reportedly due in early 2027. A five-minute test to decide whether to buy a flagship now or wait, with what is confirmed and what is rumor.',
  lede: `The Galaxy S27 is expected in a few months and flagships are discounted right now. Here is how to decide without guessing, using what is confirmed, what is only rumor, and what each choice costs you.`,
  field: 'a',
  published: '2026-11-28',
  updated: '2026-11-28',
  takeaways: [
    `If your phone is failing, buy now. Two or three months of daily frustration cost more than most launch-day savings.`,
    `If your phone still works well, waiting for the announcement costs nothing but time, and the previous model usually gets cheaper afterwards.`,
    `Do not wait for a rumored feature or a rumored price. Only specs and prices Samsung confirms count.`,
  ],
  blocks: [
    { t: 'h2', id: 'short-answer', text: `The short answer` },
    {
      t: 'p',
      text: `Reports from several outlets point to a Samsung Galaxy S27 launch in January or February 2027, roughly two to three months from now. Samsung has not confirmed a date. For anyone shopping for a flagship the question is simple: is a phone you can buy today, probably at a discount, better for you than a phone you cannot see yet?`,
    },
    {
      t: 'p',
      text: `It depends on one thing more than any spec: how well your current phone is working. The rest of this guide gives you a way to decide in about five minutes.`,
    },

    { t: 'h2', id: 'confirmed', text: `What is confirmed, and what is rumor` },
    {
      t: 'ul',
      items: [
        `**Timing (reported, not confirmed).** Several outlets expect January or February 2027. Samsung’s last few flagship launches fell between January and March, which fits.`,
        `**Camera (rumor).** A leak reported today says the Galaxy S27 Ultra’s new main camera will improve night photography and video. Another claims Samsung will drop the laser autofocus module on the Ultra for the first time since the Galaxy S21 Ultra. Treat both as rumors until the spec sheet is official.`,
        `**Software (reported).** Samsung is reportedly working on new Camera app modes, including a Vision mode and Auto portrait, that may arrive with the S27. Features like these sometimes reach older Galaxy phones through One UI updates, so a missing feature on an S26 is not always permanent.`,
        `**Price (rumor, plus context).** Memory chips have become more expensive in 2026 and makers have been passing part of that on. Leaks about S27 pricing exist, but none is official. A higher launch price is a reason to look hard at the S26 line, not proof that it will get cheaper.`,
      ],
    },

    { t: 'h2', id: 'test', text: `The five-minute test` },
    { t: 'p', text: `Answer these in order and stop at the first one that applies.` },
    {
      t: 'ul',
      items: [
        `**Is your phone failing?** A battery that no longer lasts the day, a charging port that works only sometimes, or security updates that have ended are reasons to buy now. Put a number on the cost of waiting before you compare it with a saving.`,
        `**Is there a deal you would regret missing?** Flagships are discounted heavily around Black Friday, and the discount on a current model may not repeat before spring. Open the phone’s page on Specmob and look at the price history chart. If today’s price is at or near the lowest point, that is a strong signal.`,
        `**Will the S27 change something you use?** Be honest. A better night camera matters if you photograph people indoors. It does not if you mostly send photos in chat. If the rumored changes do not touch how you use the phone, you are waiting for a spec sheet, not a better phone.`,
        `**Do you buy at launch?** Launch prices are rarely discounted. The usual saving is on the previous model after the new one arrives. If last year’s phone would make you happy, waiting is a plan. If you want the new one, wait and budget for full price.`,
      ],
    },

    { t: 'h2', id: 'cost', text: `What waiting costs, and what it can save` },
    {
      t: 'p',
      text: `Treat it as arithmetic. Suppose the discount on today’s model might grow by about $100 after the S27 is announced. Spread over a three-month wait, that is about $33 a month. If your current phone costs you more than that in lost time, a spare charger bought out of frustration or a cracked-screen repair, waiting loses. The numbers here are an example, not a forecast. Use your own.`,
    },
    {
      t: 'best',
      title: `Highest-scoring phones up to $1,000 today`,
      budget: 1000,
      limit: 3,
      note: `Pulled from Specmob’s tracked prices when this page loads.`,
    },
    {
      t: 'best',
      title: `Highest-scoring phones up to $1,300 today`,
      budget: 1300,
      limit: 3,
    },

    { t: 'h2', id: 'situations', text: `Which situation are you in?` },
    {
      t: 'table',
      head: [`Your situation`, `What we would do`],
      rows: [
        [`Phone is failing and you need it now`, `Buy now. Choose from the current top flagships and check the price history on the phone page.`],
        [`Phone works fine, you want the newest`, `Wait for the announcement. Decide on confirmed specs and the real launch price.`],
        [`You own a Galaxy S24 or S25`, `Usually no rush. Check the Smart Score gap on a [compare page](/compare) before paying for a year-over-year change.`],
        [`Phone is four or more years old and holding up`, `You have time. Waiting for the S27 and the previous-generation discounts that follow is the cheapest path.`],
        [`You want to spend less than a flagship`, `Look at last year’s flagship and the best upper mid-range phones. [This guide](/guide/last-years-flagship-or-this-years-phone) explains how to decide.`],
        [`You have a carrier deal with a trade-in`, `Check when the offer ends. See what your old phone is worth in the [trade-in estimator](/tradein-estimate), since resale and trade-in values fall with age.`],
      ],
    },

    { t: 'h2', id: 'dont-wait', text: `Do not wait for these` },
    {
      t: 'ul',
      items: [
        `**A rumored spec that is not confirmed.** Leaks are right often enough to be interesting and wrong often enough to be risky.`,
        `**A rumored price cut.** Discounts on the previous model are not guaranteed, especially in a year when component costs are up.`,
        `**“Next year’s will be better.”** It is always true, and as a rule it means never buying.`,
      ],
    },

    { t: 'h2', id: 'decide', text: `How we would decide` },
    {
      t: 'p',
      text: `If we were buying a flagship today, we would check the battery health of the phone we already own, open the price history on the candidate’s phone page, and put the top two candidates side by side on the [compare page](/compare). If the old phone were dying or the price were at its tracked low, we would buy. If neither were true, we would set a date, the S27 announcement, and decide then.`,
    },
    {
      t: 'p',
      text: `Specmob scores phones within their price tier, so two flagships a year apart often sit close together. A small Smart Score gap is a reason to buy the cheaper one. If you would rather answer a few questions than read, [pick a phone](/pick) takes your budget and priorities and returns a ranked top five. When Samsung announces the S27, we will update this guide.`,
    },
  ],
  related: ['last-years-flagship-or-this-years-phone', 'how-long-will-a-phone-last'],
}
