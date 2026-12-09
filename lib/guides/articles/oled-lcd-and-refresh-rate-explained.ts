import type { Guide } from '../types'

export const displayGuide: Guide = {
  slug: 'oled-lcd-and-refresh-rate-explained',
  title: 'OLED, LCD and refresh rate: what a phone display spec means',
  metaTitle: 'OLED vs LCD and Refresh Rate: Phone Display Guide',
  description:
    'OLED or LCD, 60 or 120 Hz, FHD or QHD, nits. What each phone display number means, what it costs in battery, and which ones are worth paying for.',
  lede: `The screen is the part of a phone you look at all day, and its spec line is a pile of abbreviations. Here is what OLED, refresh rate, resolution and brightness mean, which ones you will notice, and which are marketing.`,
  field: 'b',
  published: '2026-11-29',
  updated: '2026-11-29',
  takeaways: [
    `OLED gives deeper blacks and richer contrast than LCD. It is standard on mid-range and above, and LCD is now mostly a budget choice.`,
    `A higher refresh rate (90 or 120 Hz) makes scrolling smoother. A variable rate that drops low when nothing moves saves battery.`,
    `Full HD+ is sharp enough at phone size. Higher resolution costs battery for a difference most people cannot see.`,
  ],
  blocks: [
    { t: 'h2', id: 'panel', text: `OLED or LCD` },
    {
      t: 'p',
      text: `On an OLED screen each pixel makes its own light, so a black pixel is simply off. That gives deep blacks, strong contrast and a thin panel. An LCD uses a backlight behind the whole screen, so blacks look greyer, but the panels are cheaper to make.`,
    },
    {
      t: 'p',
      text: `Most mid-range and flagship phones now use OLED, and LCD survives mainly on budget models. Terms like AMOLED and Super AMOLED are brand names for kinds of OLED. They tell you the family, not how good one particular screen is.`,
    },

    { t: 'h2', id: 'refresh', text: `Refresh rate: 60, 90, 120 Hz and beyond` },
    {
      t: 'p',
      text: `Refresh rate is how many times per second the screen redraws. At 60 Hz it redraws 60 times, at 120 Hz twice as often. The difference shows when you scroll and in games: motion looks smoother and more responsive. Once you have used 120 Hz, 60 Hz can look slightly choppy.`,
    },
    {
      t: 'p',
      text: `A fixed high refresh rate uses more battery. Many phones therefore use a variable rate that rises when you scroll and drops very low when the screen is still. Look for “adaptive” or “variable” refresh rate, sometimes with a range such as 1 to 120 Hz. Phones with that range tend to give you the smoothness without paying for it in battery life.`,
    },

    { t: 'h2', id: 'resolution', text: `Resolution: sharp enough is enough` },
    {
      t: 'p',
      text: `Phone screens are small, so the pixel count that looks sharp is lower than on a monitor. Full HD+ is sharp for almost everyone. Higher resolutions such as QHD+ add detail that most people cannot see at normal distance, and they use more power. A phone that can switch resolution to save battery is a fair compromise. Do not pay extra for resolution alone.`,
    },

    { t: 'h2', id: 'brightness', text: `Brightness and the “nits” number` },
    {
      t: 'p',
      text: `Brightness is measured in nits. It matters outdoors: in sunlight a dim screen is hard to read. Makers usually quote a peak figure, often reached only for a small part of the screen in HDR video. The brightness you get in ordinary use, with the whole screen white, is lower. Use the number to compare phones from the same maker, and be careful when comparing different makers.`,
    },
    {
      t: 'p',
      text: `A phone with a typical brightness around the level of its rivals and a high peak is a good outdoor screen. If you read in sunlight a lot, check reviews that measure it.`,
    },

    { t: 'h2', id: 'flicker', text: `Flicker and PWM dimming` },
    {
      t: 'p',
      text: `Many OLED screens dim by switching pixels on and off very quickly, called PWM. Most people never notice. A few get eye strain or headaches at low brightness. If you are sensitive, look for a phone that lists a high PWM frequency or a DC-like dimming mode, and test it in a shop or inside the return window.`,
    },

    { t: 'h2', id: 'glass', text: `Glass and protection` },
    {
      t: 'p',
      text: `A glass brand on the spec sheet tells you who made the cover glass, not how well that phone will survive a drop. Use a case and a screen protector, and treat the glass name as a mild positive.`,
    },

    {
      t: 'table',
      head: [`Spec`, `Worth paying for?`, `Why`],
      rows: [
        [`OLED panel`, `Yes, if the budget allows`, `Better contrast and black levels in every screen you look at`],
        [`90 to 120 Hz`, `Yes`, `Smoother scrolling that you notice daily`],
        [`Adaptive (variable) rate`, `Yes`, `Smoothness without the battery cost`],
        [`QHD+ resolution`, `Rarely`, `Little visible gain, more battery use`],
        [`Peak brightness figure`, `Compare carefully`, `Measured differently by each maker`],
        [`Glass brand`, `Minor`, `Does not replace a case`],
      ],
    },

    { t: 'best', title: `Highest-scoring phones up to $500 today`, budget: 500, limit: 3, note: `Pulled from Specmob’s tracked prices when this page loads.` },

    { t: 'h2', id: 'questions', text: `Questions people ask` },
    {
      t: 'p',
      text: `**Does 120 Hz drain the battery?** It can. A fixed 120 Hz setting uses more power than 60 Hz. Phones with adaptive refresh rate lower it when the screen is still, which removes most of the penalty.`,
    },
    {
      t: 'p',
      text: `**Is OLED bad for burn-in?** Burn-in, where a static image leaves a faint ghost, is possible on OLED after long periods of the same image at high brightness. Modern phones reduce the risk, and ordinary use rarely causes it.`,
    },
    {
      t: 'p',
      text: `**Is a curved screen better?** It is a design choice. Curved edges can look good but cause accidental touches and reflections, and they make screen protectors harder to fit. A flat screen is easier to live with.`,
    },

    { t: 'h2', id: 'budget', text: `What this means for your budget` },
    {
      t: 'p',
      text: `Aim for OLED with a 90 or 120 Hz refresh rate, ideally variable, and skip resolution upgrades. [Pick a phone](/pick) and choose display quality or a high refresh rate as a priority, or see how the whole spec sheet fits together in [how to read a phone spec sheet](/guide/how-to-read-a-phone-spec-sheet).`,
    },
  ],
  related: ['how-to-read-a-phone-spec-sheet', 'choose-a-phone-camera-by-what-you-shoot'],
}
