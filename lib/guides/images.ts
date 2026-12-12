/** Hero images for guide articles. Files are produced by scripts/fetch-guide-images.mjs into public/guides. */
export interface GuideImage {
  src: string
  alt: string
  width: 1200
  height: 630
  photographer: string
  photographerUrl: string
  sourceUrl: string
}

const UTM = 'utm_source=specmob&utm_medium=referral'

function entry(slug: string, id: string, username: string, photographer: string, alt: string): GuideImage {
  return {
    src: `/guides/${slug}.webp`,
    alt,
    width: 1200,
    height: 630,
    photographer,
    photographerUrl: `https://unsplash.com/@${username}?${UTM}`,
    sourceUrl: `https://unsplash.com/photos/${id}?${UTM}`,
  }
}

const IMAGES: Record<string, GuideImage> = {
  'fast-charging-explained': entry('fast-charging-explained', 'W9Z87k4hV08', 'andreas_haslinger', 'Andreas Haslinger', 'Smartphone connected to a charging cable'),
  'are-foldable-phones-worth-it': entry('are-foldable-phones-worth-it', 'PdfqLVSk-kg', 'rmrdnl', 'Daniel Romero', 'Person holding a foldable flip phone'),
  'choose-a-phone-camera-by-what-you-shoot': entry('choose-a-phone-camera-by-what-you-shoot', 'f-8MZ5BlEwk', 'theregisti', 'TheRegisti', 'Macro view of a smartphone camera module'),
  'how-much-ram-does-a-phone-need': entry('how-much-ram-does-a-phone-need', 'jXd2FSvcRr8', 'umby', 'Umberto', 'Close-up of a blue circuit board'),
  'how-to-read-a-phone-spec-sheet': entry('how-to-read-a-phone-spec-sheet', 'pfR18JNEMv8', 'vishnumaiea', 'Vishnu Mohanan', 'Dark blue printed circuit board with gold contacts'),
  'buying-a-refurbished-phone': entry('buying-a-refurbished-phone', 'J_tkqH61vHA', 'yogasukma', 'Yoga Sukma', 'Technician repairing a phone motherboard under a magnifying lamp'),
  'oled-lcd-and-refresh-rate-explained': entry('oled-lcd-and-refresh-rate-explained', '0VGG7cqTwCo', 'frostroomhead', 'Rodion Kutsaiev', 'Person holding a smartphone with a lit display'),
  'how-to-spot-a-real-phone-deal': entry('how-to-spot-a-real-phone-deal', 'mIqyYpSNq3o', 'tamanna_rumee', 'Tamanna Rumee', 'Sale sign on a dark background'),
  'china-version-vs-global-version': entry('china-version-vs-global-version', 'yZ6MnFo5hX0', 'nejc_soklic', 'Nejc Soklič', 'World globe on a desk'),
  'last-years-flagship-or-this-years-phone': entry('last-years-flagship-or-this-years-phone', 'k7lb5oYYYAw', 'sunlingyan', 'Sun Lingyan', 'Two phones side by side on a wooden surface'),
  'switching-from-iphone-to-android': entry('switching-from-iphone-to-android', 'f-gxmsZlj9c', 'steve_j', 'Steve A Johnson', 'Two phones on a white table'),
  'how-long-will-a-phone-last': entry('how-long-will-a-phone-last', 'bHR2emO4iL0', 'tashakostyuk', 'Tasha Kostyuk', 'Collection of old mobile phones'),
  'how-much-should-you-spend-on-a-phone': entry('how-much-should-you-spend-on-a-phone', 'jpqyfK7GB4w', 'towfiqu999999', 'Towfiqu barbhuiya', 'Person stacking coins on a table'),
  'buy-now-or-wait-galaxy-s27': entry('buy-now-or-wait-galaxy-s27', 'BXOXnQ26B7o', 'aronvisuals', 'Aron Visuals', 'Hourglass resting on stones'),
  'what-a-smart-score-means': entry('what-a-smart-score-means', 'JKUTrJ4vK00', 'lukechesser', 'Luke Chesser', 'Performance analytics graphs on a laptop screen'),
}

export function guideImage(slug: string): GuideImage | null {
  return IMAGES[slug] ?? null
}
