import type { Guide } from '../types'

export const switchToAndroid: Guide = {
  slug: 'switching-from-iphone-to-android',
  title: 'Switching from iPhone to Android: what changes',
  metaTitle: 'Switching From iPhone to Android: What Changes',
  description:
    'Moving from iPhone to Android is easier than it was, but iMessage, authenticator apps, Apple Watch and CarPlay catch people out. A checklist in the right order.',
  lede: `Moving from an iPhone to an Android phone is easier than it used to be, but a few things catch people out: iMessage, authenticator apps, watch and car pairing. Here is a checklist in the order you should do it.`,
  field: 'b',
  published: '2026-11-29',
  updated: '2026-11-29',
  takeaways: [
    `Do the risky steps on the iPhone first: turn off iMessage, move your authenticator apps and back up photos before you wipe or sell it.`,
    `Contacts, photos, messages and many apps move with a cable or the maker’s transfer tool. Apple Watch pairing, iMessage and FaceTime features do not.`,
    `Choose the Android phone by what you use most, then check how many years of updates it promises.`,
  ],
  blocks: [
    { t: 'h2', id: 'before', text: `Before you touch the new phone` },
    {
      t: 'p',
      text: `The order matters. Most problems people report after switching come from steps skipped on the old iPhone, and some cannot be fixed once the iPhone is wiped or sold.`,
    },
    {
      t: 'ul',
      items: [
        `**Turn off iMessage and FaceTime.** In the iPhone’s Settings, switch off iMessage. If you no longer have the iPhone, Apple provides an online tool to deregister your number. If you skip this, texts from other iPhone users may not reach you.`,
        `**Move your authenticator apps.** Set up each account’s codes on the new phone before you wipe the old one. If an app cannot transfer, use the account’s backup codes or reset two-factor sign-in while you still have the old phone.`,
        `**Back up your photos.** Upload them to a service you will keep, such as Google Photos, or copy the original files to a computer. Keep a second copy until you have checked the new phone.`,
        `**List your subscriptions.** Subscriptions billed through Apple do not move to Android. Open the subscriptions list in the iPhone settings and note what you pay for.`,
        `**Sign out of your Apple account** before you sell or give away the iPhone, so the next owner is not blocked.`,
      ],
    },

    { t: 'h2', id: 'data', text: `Moving your data` },
    {
      t: 'p',
      text: `Android makers and Google provide setup flows that copy contacts, calendars, photos, messages and some apps from an iPhone using a cable or Wi-Fi. Samsung has a tool called Smart Switch, and Google’s setup on Pixel phones covers the same ground. A cable is usually faster and more reliable than wireless. Plan on an hour for a phone with a lot of photos.`,
    },
    {
      t: 'p',
      text: `WhatsApp chat history can move from iPhone to many Android phones during setup. Support depends on the phone, so check WhatsApp’s help page for your model before you start. For saved passwords, iOS lets you export them to a file. Import that file into a password manager, then delete the file, since it contains your passwords in plain text.`,
    },

    { t: 'h2', id: 'not-carry', text: `What does not carry over` },
    {
      t: 'table',
      head: [`Thing`, `What happens`, `What to do`],
      rows: [
        [`Apple Watch`, `It does not work with Android.`, `Choose an Android-compatible watch, or keep the iPhone if the watch matters most to you.`],
        [`iMessage and FaceTime`, `Not available on Android.`, `iPhone users can still message you by SMS, and by RCS where your carrier supports it.`],
        [`AirPods`, `They work as ordinary Bluetooth headphones.`, `Features that rely on other Apple devices, such as automatic switching, will not work.`],
        [`iCloud files and photos`, `There is no iCloud app for Android.`, `Use the iCloud website, or export your files first.`],
        [`CarPlay`, `Replaced by Android Auto.`, `Check that your car supports Android Auto, wired or wireless.`],
        [`AirDrop`, `Not available.`, `Use the sharing feature built into your Android phone.`],
      ],
    },

    { t: 'h2', id: 'worries', text: `The worries people have, answered` },
    {
      t: 'ul',
      items: [
        `**“My notifications will be late.”** Some Android phones delay notifications from apps whose battery use is restricted. Open the battery settings, find your messaging and email apps, and set them to unrestricted. You usually only do this once.`,
        `**“Android Auto is worse than CarPlay.”** For everyday use, maps, calls, messages and music, they cover the same ground. Wireless support depends on both your car and your phone, so check both before you buy.`,
        `**“The camera will feel different.”** It will. Colour, skin tones and shutter speed vary by brand. Read our guide to [choosing a camera phone by what you shoot](/guide/choose-a-phone-camera-by-what-you-shoot) and test before the return window ends.`,
        `**“I will not know how to use it.”** Expect about a week of habit changes: the back gesture, the settings menu, the default apps. Nothing is permanent, and most settings can be changed.`,
      ],
    },

    { t: 'h2', id: 'choose', text: `Choosing the phone` },
    {
      t: 'p',
      text: `Do not pick by brand loyalty, since you are leaving one anyway. Pick by what you use most. If you take a lot of photos, start with the camera rankings. If you want to keep the phone for years, check the update promise first, because Google and Samsung currently promise up to seven years on their recent flagships while many cheaper phones promise far less. Our guide to [how long a phone lasts](/guide/how-long-will-a-phone-last) explains how to check.`,
    },
    {
      t: 'p',
      text: `Also count what you give up. If you rely on an Apple Watch or on iMessage group chats with family, price that in. Sometimes the right answer is to keep the iPhone.`,
    },
    { t: 'best', title: `Highest-scoring phones up to $900 today`, budget: 900, limit: 3, note: `Pulled from Specmob’s tracked prices when this page loads.` },
    { t: 'best', title: `Highest-scoring phones up to $600 today`, budget: 600, limit: 3 },

    { t: 'h2', id: 'first-week', text: `Your first-week checklist` },
    {
      t: 'ul',
      items: [
        `Switch on RCS chat features in the messages app, so chats with iPhone users work smoothly.`,
        `Set your messaging and email apps to unrestricted battery use.`,
        `Set up Android Auto in the car, if you use it.`,
        `Turn on automatic backup for photos and app data.`,
        `Remove the apps you do not want, and set your default browser and keyboard.`,
      ],
    },
    {
      t: 'p',
      text: `If you would rather answer a few questions than browse, [pick a phone](/pick) takes your budget and priorities and returns a ranked top five. Comparing a new Android with the iPhone you are leaving behind? Use the [compare page](/compare).`,
    },
  ],
  related: ['choose-a-phone-camera-by-what-you-shoot', 'how-long-will-a-phone-last', 'how-to-spot-a-real-phone-deal'],
}
