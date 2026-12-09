// lib/og/PhoneOg.tsx
// Phone-page Open Graph card (1200 x 630). Built to read on a phone screen
// in a chat or feed: brand + model, price, score. Nothing smaller than ~26px.
import {
  COLORS, OG_SIZE, DISPLAY, TEXT, WORDMARK_FONT, DISPLAY_CHAR,
  TopBar, fitImage,
  type FetchedImage,
} from './shared'

/* ---------------- TUNABLES ---------------- */

const PAD_X = 56
const BAR_H = 88
const TEXT_TOP = BAR_H + 28
const SAFE_BOTTOM = 105          // keep text above X's title pill

const CARD_LEFT = 700
const CARD_TOP = BAR_H + 28
const CARD_H = 630 - CARD_TOP - 40
const CARD_PAD = 24

const NAME_MAX = 104
const NAME_TRACK = -0.03         // em, like the site's headings

export type PhoneOgProps = {
  brand: string
  model: string
  tierText: string
  tierColor: string
  year: number | null
  priceLabel: string
  priceText: string
  scoreText: string
  image: FetchedImage | null
}

export const PHONE_CARD_IMAGE_BOX = {
  width: OG_SIZE.width - PAD_X - CARD_LEFT - CARD_PAD * 2,
  height: CARD_H - CARD_PAD * 2,
}

export function PhoneOg(p: PhoneOgProps) {
  const cardW = OG_SIZE.width - PAD_X - CARD_LEFT
  const textW = CARD_LEFT - 44 - PAD_X
  const textH = OG_SIZE.height - SAFE_BOTTOM - TEXT_TOP

  const box = PHONE_CARD_IMAGE_BOX
  const place = fitImage(p.image, box.width, box.height)

  /* Brand line + model line, same size, each on one line. */
  const hasPrice = p.priceText !== ''
  const hasScore = p.scoreText !== ''
  const lines = [p.brand, p.model].filter(Boolean)
  const longest = Math.max(1, ...lines.map((l) => l.length))

  const EYEBROW = 26 + 18
  const BOTTOM = hasPrice || hasScore ? 150 + 26 : 0
  const LINE = 1.0

  const byWidth = Math.floor((textW * 0.98) / (longest * (DISPLAY_CHAR + NAME_TRACK)))
  const byHeight = Math.floor((textH - EYEBROW - BOTTOM) / (lines.length * LINE))
  const nameSize = Math.max(40, Math.min(NAME_MAX, byWidth, byHeight))

  const eyebrow = [p.tierText.toUpperCase(), p.year ? String(p.year) : '']
    .filter(Boolean)
    .join('   ')

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        width: '100%',
        height: '100%',
        background: COLORS.bg,
        overflow: 'hidden',
      }}
    >
      <TopBar height={BAR_H} />

      {/* Text column */}
      <div
        style={{
          position: 'absolute',
          left: PAD_X,
          top: TEXT_TOP,
          width: textW,
          height: textH,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        {/* Tier + year */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            marginBottom: 18,
            fontFamily: TEXT,
            fontWeight: 700,
            fontSize: 26,
            letterSpacing: 2,
            color: COLORS.inkSoft,
          }}
        >
          <div
            style={{
              display: 'flex',
              width: 16,
              height: 16,
              borderRadius: 8,
              background: p.tierColor,
              marginRight: 14,
            }}
          />
          <div style={{ display: 'flex' }}>{eyebrow}</div>
        </div>

        {/* Brand + model */}
        {lines.map((line) => (
          <div
            key={line}
            style={{
              display: 'flex',
              fontFamily: DISPLAY,
              fontWeight: 700,
              fontSize: nameSize,
              lineHeight: LINE,
              letterSpacing: nameSize * NAME_TRACK,
              color: COLORS.ink,
              whiteSpace: 'nowrap',
            }}
          >
            {line}
          </div>
        ))}

        {/* Price left, Smart Score right: same split as the product page */}
        {hasPrice || hasScore ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              marginTop: 26,
              width: textW,
              borderTop: `3px solid ${COLORS.ink}`,
              paddingTop: 18,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              {hasPrice ? (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <div
                    style={{
                      display: 'flex',
                      fontFamily: TEXT,
                      fontWeight: 700,
                      fontSize: 22,
                      letterSpacing: 2,
                      color: COLORS.inkMuted,
                      textTransform: 'uppercase',
                      marginBottom: 4,
                    }}
                  >
                    {p.priceLabel}
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      fontFamily: DISPLAY,
                      fontWeight: 700,
                      fontSize: 84,
                      lineHeight: 1,
                      letterSpacing: -2.5,
                      color: COLORS.ink,
                    }}
                  >
                    {p.priceText}
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex' }} />
              )}

              {hasScore ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', width: 230 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline' }}>
                    <div
                      style={{
                        display: 'flex',
                        fontFamily: DISPLAY,
                        fontWeight: 700,
                        fontSize: 84,
                        lineHeight: 1,
                        letterSpacing: -2.5,
                        color: COLORS.ink,
                      }}
                    >
                      {p.scoreText}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        fontFamily: DISPLAY,
                        fontWeight: 700,
                        fontSize: 30,
                        color: COLORS.inkMuted,
                        marginLeft: 4,
                      }}
                    >
                      /10
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      fontFamily: TEXT,
                      fontWeight: 700,
                      fontSize: 22,
                      letterSpacing: 2,
                      color: COLORS.inkSoft,
                      marginTop: 6,
                    }}
                  >
                    SMART SCORE
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      width: 230,
                      height: 8,
                      marginTop: 10,
                      borderRadius: 4,
                      background: COLORS.line,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        width: Math.round(230 * Math.min(1, Number(p.scoreText) / 10)),
                        height: 8,
                        borderRadius: 4,
                        background: '#3457C7',
                      }}
                    />
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      {/* Phone card: white, rounded, like the product page gallery */}
      <div
        style={{
          position: 'absolute',
          left: CARD_LEFT,
          top: CARD_TOP,
          width: cardW,
          height: CARD_H,
          display: 'flex',
          background: COLORS.surface,
          borderRadius: 36,
          overflow: 'hidden',
        }}
      >
        {p.image && place ? (
          <img
            src={p.image.uri}
            alt=""
            width={place.w}
            height={place.h}
            style={{
              position: 'absolute',
              left: CARD_PAD + place.left,
              top: CARD_PAD + place.top,
              width: place.w,
              height: place.h,
              objectFit: 'contain',
            }}
          />
        ) : (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              height: '100%',
              fontFamily: WORDMARK_FONT,
              fontStyle: 'italic',
              fontSize: 44,
              color: COLORS.inkMuted,
            }}
          >
            Specmob.
          </div>
        )}
      </div>
    </div>
  )
}
