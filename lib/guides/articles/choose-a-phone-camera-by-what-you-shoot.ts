import type { Guide } from '../types'

export const cameraByUse: Guide = {
  slug: 'choose-a-phone-camera-by-what-you-shoot',
  title: 'How to choose a phone camera by what you shoot',
  metaTitle: 'How to Choose a Camera Phone by What You Shoot',
  description:
    'Spec sheets say a lot about a phone camera and miss what bothers people most. How to read the numbers by use, plus a ten-minute test for the return window.',
  lede: `Spec sheets tell you a lot about a phone camera and miss the things that bother people most. How to read the numbers for what you shoot, what only a test can show, and a ten-minute check for the return window.`,
  field: 'a',
  published: '2026-11-29',
  updated: '2026-11-29',
  takeaways: [
    `Match the camera to what you shoot: people, zoom, night, video or a bit of everything.`,
    `Sensor size, aperture, stabilisation and the telephoto lens matter more than megapixel counts.`,
    `Processing, skin tones and shutter lag are not on the spec sheet. Test them, and use the return window as a safety net.`,
  ],
  blocks: [
    { t: 'h2', id: 'how', text: `How Specmob scores cameras` },
    {
      t: 'p',
      text: `Specmob’s camera ranking is built from listed hardware, never from main-sensor megapixels. The score weighs the main camera’s light gathering (sensor size relative to aperture) and stabilisation most, then the telephoto lens, video features, the ultrawide and the selfie camera. The weights are 40, 25, 15, 12 and 8 per cent, and the result is blended with an AI-rated camera score. [How we score](/methodology) shows the full method.`,
    },
    {
      t: 'p',
      text: `That makes the ranking a good starting point and an honest one: hardware you can verify. It also means it cannot see what software does after the shutter, which is where many camera complaints begin. The rest of this guide covers both halves.`,
    },

    { t: 'h2', id: 'people', text: `If you mostly shoot people` },
    {
      t: 'p',
      text: `Photos of people are usually decided by processing, not by lens count. Skin tones, face detail against a bright background, and how fast the phone captures a moving subject are software questions. Hardware helps in two places. A larger main sensor and a wider aperture let in more light indoors, and a telephoto lens of about 2x to 3x gives flattering portraits without leaning in.`,
    },
    {
      t: 'p',
      text: `The hardest test for any phone is a person in front of a bright sky, a window or a sunset. Reviews describe this as backlit shooting. Spec sheets say nothing about it, so test it yourself.`,
    },

    { t: 'h2', id: 'zoom', text: `If you shoot zoom` },
    {
      t: 'p',
      text: `Look at the optical zoom of the telephoto lens, such as 3x, 5x or more, not the “100x” number in the advertising. Past the optical range the phone crops and sharpens digitally, and quality drops. A periscope lens, which folds the light path sideways inside the phone, is how phones reach 5x and beyond without being thick. A higher-resolution telephoto sensor helps in the in-between zoom levels.`,
    },

    { t: 'h2', id: 'night', text: `If you shoot at night or indoors` },
    {
      t: 'p',
      text: `Night photos depend on how much light the main sensor collects and how steady the camera is during a long exposure. Look for a large main sensor, a wide aperture and optical image stabilisation. Night mode processing then combines several frames. Two phones with similar hardware can differ a lot here, so compare real night samples, not specs alone.`,
    },

    { t: 'h2', id: 'video', text: `If you shoot video` },
    {
      t: 'p',
      text: `For most people, smooth stabilisation and reliable 4K at 30 or 60 frames per second matter more than 8K. Dolby Vision recording gives better colour on supported screens. If you film in low light, such as at concerts, check how the phone handles stabilisation and exposure when the scene gets dark.`,
    },

    { t: 'h2', id: 'table', text: `What to look for, by use` },
    {
      t: 'table',
      head: [`If you shoot`, `Look for on the spec sheet`, `Test in person`],
      rows: [
        [`People and family`, `Large main sensor, wide aperture, 2x to 3x telephoto`, `A person against a window or the sun. Face detail and colour.`],
        [`Distant subjects`, `Optical zoom of 5x or more, periscope lens`, `Zoom at 3x, 5x and the maximum optical level.`],
        [`Night and indoors`, `Large sensor, stabilisation, wide aperture`, `A dim room, with and without night mode.`],
        [`Video`, `4K at 60 fps, stabilisation, Dolby Vision`, `Film while walking, then check the shake.`],
        [`Everything, casually`, `A strong main camera and a decent ultrawide`, `Speed: how fast the first shot is saved.`],
      ],
    },
    { t: 'ranking', title: `Top-ranked camera phones on Specmob`, category: 'camera-phones', limit: 3 },

    { t: 'h2', id: 'test', text: `A ten-minute test for the shop or the return window` },
    {
      t: 'ul',
      items: [
        `**Shutter lag.** Photograph a hand waving or a pet moving. Check whether the moment you pressed is the moment you got.`,
        `**Backlit person.** Take a portrait with the person in front of a bright window. Compare face detail and the sky.`,
        `**Zoom.** Photograph a distant sign at 3x, 5x and the longest optical zoom. Check whether the text is readable.`,
        `**Low light.** Photograph a dim room without flash. Zoom in on the result.`,
        `**Selfie.** Take one indoors and one outdoors. Some phones smooth skin heavily by default.`,
        `**Video.** Film for ten seconds while walking and check how steady it is.`,
      ],
    },

    { t: 'h2', id: 'samples', text: `How to read sample photos and reviews` },
    {
      t: 'p',
      text: `When you look at review photos, compare the same scene shot by each phone, and look at faces and bright areas before you look at sharpness. A photo can look crisp and still have grey skin or a blown-out sky. Zoom in on shadows and on text. Check the date of the review too: camera quality changes with software updates, so a review written at launch may not describe the phone you buy months later.`,
    },
    {
      t: 'p',
      text: `The ultrawide and the selfie camera are easy to overlook. If you take group shots or travel photos, check the ultrawide’s sensor and whether it has autofocus, which also enables close-up shots. If you video call or take selfies often, check the selfie camera’s resolution and whether it focuses automatically, since some phones use a fixed-focus lens that struggles with close faces.`,
    },

    { t: 'h2', id: 'megapixels', text: `Stop chasing megapixels` },
    {
      t: 'p',
      text: `A 200-megapixel sensor does not produce 200-megapixel photos in daily use. Phones usually combine neighbouring pixels and save a smaller, cleaner image. What matters is the physical size of the sensor and the quality of the processing behind it. A phone with a high megapixel count can look worse than one with a lower count and better light gathering, which is why our ranking does not count them.`,
    },
    {
      t: 'p',
      text: `Ready to narrow the list? [Pick a phone](/pick) and choose camera as a priority, [compare](/compare) two candidates, or see the [best camera phones](/best/camera-phones). Switching platforms? Our guide to [moving from iPhone to Android](/guide/switching-from-iphone-to-android) covers what changes.`,
    },
  ],
  related: ['switching-from-iphone-to-android', 'last-years-flagship-or-this-years-phone', 'how-to-spot-a-real-phone-deal'],
}
