import type { Guide } from '../types'

export const chinaVsGlobal: Guide = {
  slug: 'china-version-vs-global-version',
  title: 'China version vs global version: what the spec sheet hides',
  metaTitle: 'China vs Global Version: What the Spec Sheet Hides',
  description:
    'China and global editions of the same phone can differ in software, network bands, connectivity and warranty. What to check if you buy in the US, Canada, UK or EU.',
  lede: `The same phone name can mean two different phones. What can differ between the China and global editions, and how to check before you pay.`,
  field: 's',
  published: '2026-11-28',
  updated: '2026-11-28',
  takeaways: [
    `A China edition and its global edition can share a name and look alike on a spec sheet while differing in software, network bands, connectivity chips, battery or charging, and warranty.`,
    `In the US and Canada the network band list matters most. In Europe and the UK, warranty and software matter most.`,
    `Compare only editions sold in your region. Specmob’s rankings exclude regional editions and prefer the global one.`,
  ],
  blocks: [
    { t: 'h2', id: 'why', text: `Why one phone name can mean two phones` },
    {
      t: 'p',
      text: `Many Chinese brands, including Xiaomi, OPPO, vivo, Honor and OnePlus, sell a model in more than one edition. The China edition is built for that market. The global edition is built for Europe and other regions. They often share a name and a design, and their spec sheets can look almost the same.`,
    },
    {
      t: 'p',
      text: `The differences are in the details. A recent example: Notebookcheck reports that the global Xiaomi 18 Pro Max loses 4x4 Wi-Fi and UWB compared with the China version, a connectivity change that does not show up in the headline specs. Reviews now routinely label editions, for example “(Global)” in a review title. Always check which edition a spec sheet describes.`,
    },

    { t: 'h2', id: 'differs', text: `What commonly differs` },
    {
      t: 'table',
      head: [`Area`, `China edition`, `Global edition`],
      rows: [
        [`Software and services`, `Chinese app ecosystem. Google services are usually not preinstalled.`, `Google Play and Google services included.`],
        [`Network bands`, `Built for Chinese carriers.`, `Built for carriers in other regions. Check the list for yours.`],
        [`Connectivity hardware`, `May include extra chips or antennas.`, `Can be reduced to cut cost, as in the Xiaomi example.`],
        [`Battery and charging`, `Can be larger or faster in some models.`, `Can be smaller or slower in the same model.`],
        [`Warranty and returns`, `Valid in China.`, `Valid where sold, usually in your region.`],
        [`Updates and features`, `Follow the China schedule.`, `Follow the global schedule. Some features differ.`],
      ],
    },

    { t: 'h2', id: 'terms', text: `The two terms in that example` },
    {
      t: 'p',
      text: `**4x4 Wi-Fi** means the phone uses four antennas at once for Wi-Fi. More antennas can mean faster and more stable connections, especially on fast routers or far from the router. **UWB (ultra-wideband)** lets a phone judge the exact position of nearby devices. It is used for finding trackers, some digital car keys and precise device-to-device features. Neither shows up in the usual spec headlines such as chip, camera and battery, which is why a cost-cutting change like this is easy to miss.`,
    },
    {
      t: 'p',
      text: `The pattern is worth remembering. When a global edition costs less to make or sell, the savings often come from parts that spec sheets do not highlight. Read the full specification page for your region’s edition, not a review of another one.`,
    },

    { t: 'h2', id: 'owner-reports', text: `What owners often complain about` },
    {
      t: 'ul',
      items: [
        `**Delayed notifications.** Aggressive battery management on some Android skins can stop apps from waking up. Owners usually fix it in settings, but it surprises people who switch from another brand.`,
        `**Banking and payment apps.** Apps that check the software’s certification can refuse to run on phones with non-certified software. Check that your bank’s app is supported before importing a China edition.`,
        `**Region-locked features.** Some camera modes, assistants and cloud features are tied to the region the phone was made for.`,
        `**Resale.** A global edition is easier to resell in Europe and the UK than an imported China edition.`,
      ],
    },

    { t: 'h2', id: 'north-america', text: `If you are in the US or Canada` },
    {
      t: 'p',
      text: `Most global editions of Chinese-brand phones are not sold through US carriers, and some do not support every US or Canadian 5G band. A phone that turns on and makes calls can still miss the bands your carrier uses for indoor coverage. Before you buy, find the phone’s band list and compare it with your carrier’s list. Check eSIM, VoLTE and Wi-Fi calling support too, which some carriers require.`,
    },

    { t: 'h2', id: 'europe', text: `If you are in Europe or the UK` },
    {
      t: 'p',
      text: `The global edition is the normal version here and is covered by local consumer law and, in the EU, the ecodesign rules described in our guide to [how long a phone lasts](/guide/how-long-will-a-phone-last). Buying a China edition from an importer usually means no local warranty, features that may be Chinese-only, and possibly a different charger plug. Customs and VAT can also erase the price difference.`,
    },

    { t: 'h2', id: 'price', text: `Why it is cheaper, and what you give up` },
    {
      t: 'p',
      text: `Markets differ in competition and price, so a China edition can list for less. After shipping, VAT, the missing local warranty and the trouble of a return, the saving may disappear. Compare on the same footing: the same edition, the same storage, and the price in your region.`,
    },

    { t: 'h2', id: 'check', text: `Three steps to check an edition` },
    {
      t: 'ul',
      items: [
        `**Match the model number.** Take the exact model number from the seller and match it to the maker’s page for your region.`,
        `**Check bands and services.** Compare the band list with your carrier’s, and confirm Google services are included.`,
        `**Get the warranty in writing.** Confirm it is valid in your country before you pay.`,
      ],
    },

    { t: 'h2', id: 'seller-questions', text: `Questions to ask a seller before you pay` },
    {
      t: 'ul',
      items: [
        `Which exact model number is this, and which edition does it belong to?`,
        `Does it have Google Play and Google services, and is the language set to English out of the box?`,
        `Which 5G and LTE bands does it support, and does that include the ones my carrier uses?`,
        `Is the warranty valid in my country, and who handles a repair or return?`,
        `Is the charger plug right for my country, and does the phone fast-charge with a standard adapter?`,
      ],
    },

    { t: 'h2', id: 'specmob', text: `How Specmob handles editions` },
    {
      t: 'p',
      text: `Specmob’s best-of rankings exclude regional editions and prefer the global edition when both exist. Buy links come from retailers in their own regions, so check the store before you pay. If a spec on our site looks wrong against a review, [tell us](/contact).`,
    },
    {
      t: 'p',
      text: `[Pick a phone](/pick) with your budget and priorities, or browse the [best phones](/best). Planning to keep it for years? Read [how long a phone lasts](/guide/how-long-will-a-phone-last).`,
    },
  ],
  related: ['how-long-will-a-phone-last', 'last-years-flagship-or-this-years-phone'],
}
