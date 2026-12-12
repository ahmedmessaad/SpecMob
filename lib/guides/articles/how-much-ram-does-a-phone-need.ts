import type { Guide } from '../types'

export const ramGuide: Guide = {
  slug: 'how-much-ram-does-a-phone-need',
  title: 'How much RAM does a phone need?',
  metaTitle: 'How Much RAM Does a Phone Need? 6, 8, 12 or 16 GB',
  description:
    'RAM decides how many apps stay ready, not how fast a phone feels. How much you need for everyday use, photos and gaming, and why virtual RAM is not extra RAM.',
  lede: `RAM is the most heavily advertised number on a phone box and one of the least understood. Here is what it actually does, how much you need for the way you use a phone, and the spec-sheet tricks to ignore.`,
  field: 'c',
  published: '2026-11-29',
  updated: '2026-11-29',
  takeaways: [
    `RAM decides how many apps stay ready in the background. It does not make an open app run faster. The chip does that.`,
    `8 GB is a comfortable level for most people. Go to 12 GB only for heavy multitasking, demanding games or a phone you plan to keep for five years or more.`,
    `“Virtual RAM” and “RAM boost” use storage, which is much slower than real memory. Compare phones on the physical RAM figure only.`,
  ],
  blocks: [
    { t: 'h2', id: 'what', text: `What RAM actually does` },
    {
      t: 'p',
      text: `RAM is a phone’s short-term memory. It holds the apps and data you used recently so they reopen where you left them instead of loading from scratch. More RAM means more apps can stay ready at once.`,
    },
    {
      t: 'p',
      text: `It does not set how fast a single app runs. That depends on the chip, the storage and the software. A phone with a fast chip and modest RAM can feel quicker in one app than a phone with more RAM and a slower chip. RAM also has nothing to do with how many photos and files you can keep. That is storage, a separate number.`,
    },

    { t: 'h2', id: 'how-much', text: `How much RAM you need` },
    {
      t: 'table',
      head: [`RAM`, `Good for`, `Watch out for`],
      rows: [
        [`4 GB`, `Calls, messaging, light browsing, a handful of apps`, `Apps reload often, and it gets tight as software grows`],
        [`6 GB`, `Everyday use on a tight budget`, `Fine today, but may feel limited in the last years of the phone’s life`],
        [`8 GB`, `Browsing, social apps, photos, video, casual games`, `Little to worry about for most people`],
        [`12 GB`, `Heavy multitasking, demanding games, photo and video editing`, `Costs more than it helps unless you use those things`],
        [`16 GB and up`, `Gaming-focused phones and a few flagships`, `Most people will never use the extra`],
      ],
    },
    {
      t: 'p',
      text: `Treat these as a rough guide for Android phones. Apple does not advertise RAM on its phones and manages memory differently, so compare iPhones by chip and model year rather than by a RAM number.`,
    },

    { t: 'h2', id: 'virtual', text: `Virtual RAM and “RAM boost” are not extra RAM` },
    {
      t: 'p',
      text: `Some Android makers add a setting that uses part of the phone’s storage as extra memory. The names vary: virtual RAM, memory extension, RAM boost. It is still storage, and storage is far slower than real RAM. It can help a little with keeping apps open, but it does not behave like more memory.`,
    },
    {
      t: 'p',
      text: `When a listing says “8 GB + 8 GB”, the phone has 8 GB of real RAM. Compare the first number, and ignore the sum.`,
    },

    { t: 'h2', id: 'longevity', text: `RAM and how long a phone lasts` },
    {
      t: 'p',
      text: `Apps and operating systems get heavier every year, so a phone with more RAM tends to stay smooth for longer. If you plan to keep a phone for four years or more, stepping up one tier from what you need today is reasonable.`,
    },
    {
      t: 'p',
      text: `It is not the first thing to spend on, though. The end date of software updates and the cost of a battery replacement decide the life of a phone more than RAM does. Our guide to [how long a phone will last](/guide/how-long-will-a-phone-last) covers both.`,
    },

    { t: 'h2', id: 'gaming-ai', text: `Gaming and on-device AI` },
    {
      t: 'p',
      text: `For games, sustained performance matters more than the RAM figure. A phone that overheats and slows down after ten minutes is a poor gaming phone at any RAM size. Extra RAM helps a game stay loaded when you switch to a message and back.`,
    },
    {
      t: 'p',
      text: `Some newer features run AI models on the phone itself, and some makers set a minimum RAM for them. If those features matter to you, check the maker’s requirements for the specific feature rather than assuming every phone has it.`,
    },

    { t: 'ranking', title: `Top-ranked phones for gaming`, category: 'gaming-phones', limit: 3 },

    { t: 'h2', id: 'questions', text: `Questions people ask` },
    {
      t: 'p',
      text: `**Is 4 GB of RAM enough?** For calls, messages and light browsing, yes. You will notice apps reloading when you switch between them, and a 4 GB phone has little room left as updates make software heavier. If you can afford 6 GB or 8 GB, take it.`,
    },
    {
      t: 'p',
      text: `**Does more RAM drain the battery?** Memory uses a small amount of power to hold its contents. The difference between two RAM sizes is small next to the screen and the chip, so do not choose on that basis.`,
    },
    {
      t: 'p',
      text: `**What is the difference between RAM and storage?** RAM is the working memory that empties when the phone restarts. Storage is where your apps, photos and files live permanently. A phone can have a lot of one and little of the other.`,
    },
    {
      t: 'p',
      text: `**Can I add more RAM to a phone later?** No. It is built into the phone, so choose the amount when you buy.`,
    },

    { t: 'h2', id: 'budget', text: `What this means for your budget` },
    {
      t: 'p',
      text: `Past 8 GB, the money is usually better spent on a stronger chip, a bigger battery or a longer update promise. [Pick a phone](/pick) with performance as a priority and Specmob ranks on the whole set of specs, not on RAM alone. To read the other numbers on a spec sheet, see [how to read a phone spec sheet](/guide/how-to-read-a-phone-spec-sheet).`,
    },
  ],
  related: ['how-to-read-a-phone-spec-sheet', 'how-long-will-a-phone-last'],
}
