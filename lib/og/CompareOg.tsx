// lib/og/CompareOg.tsx
// Compare-page Open Graph card (1200 x 630, 1-4 phones). Built for phone
// screens: big names, big prices, one score per phone, no spec detail.
//   1-2 phones: image on the left, text on the right (like the site's compare tiles)
//   3-4 phones: image on top, text below
import {
  COLORS, OG_SIZE, DISPLAY, TEXT, WORDMARK_FONT, DISPLAY_CHAR,
  TopBar, BlackPill, OutlinePill, fitImage,
  type FetchedImage,
} from './shared'

/* ---------------- TUNABLES ---------------- */

const PAD_X = 56
const BAR_H = 88
const CARD_TOP = BAR_H + 44      // leaves room for the "Our pick" pill
const CARD_BOTTOM = 548          // keeps text clear of X's title pill
const PAD = 22
const NAME_TRACK = -0.025

export type CompareOgPhone = {
  id: string | number
  brand: string
  model: string                  // brand-free
  tierColor: string | null
  priceText: string
  score: number | null
  image: FetchedImage | null
}

export type CompareOgProps = { phones: CompareOgPhone[] }

export function compareGeometry(count: number) {
  const horizontal = count <= 2
  const rowAvail = OG_SIZE.width - PAD_X * 2
  const gap = count === 4 ? 28 : count === 3 ? 36 : 56
  const colWidth =
    count === 1
      ? 640
      : Math.floor((rowAvail - gap * (count - 1)) / count)
  const rowWidth = colWidth * count + gap * (count - 1)
  const rowLeft = Math.round((OG_SIZE.width - rowWidth) / 2)
  const cardH = CARD_BOTTOM - CARD_TOP
  const innerW = colWidth - PAD * 2
  const innerH = cardH - PAD * 2

  let imgW: number, imgH: number, textW: number, textH: number

  if (horizontal) {
    imgW = Math.round(innerW * 0.4)
    imgH = innerH
    textW = innerW - imgW - 22
    textH = innerH
  } else {
    textW = innerW
    textH = count === 3 ? 170 : 188
    imgW = innerW
    imgH = innerH - textH - 8
  }

  return { horizontal, gap, colWidth, rowWidth, rowLeft, cardH, innerW, innerH, imgW, imgH, textW, textH }
}

export function CompareOg({ phones }: CompareOgProps) {
  const count = phones.length
  const g = compareGeometry(count)

  /* One name size for all phones: longest word must fit, wrapping allowed. */
  const nameCap = count === 1 ? 64 : count === 2 ? 46 : count === 3 ? 38 : 30
  const longestWord = Math.max(
    1,
    ...phones.flatMap((p) => p.model.split(/\s+/).map((w) => w.length))
  )
  const nameSize = Math.max(
    22,
    Math.min(nameCap, Math.floor((g.textW * 0.98) / (longestWord * (DISPLAY_CHAR + NAME_TRACK))))
  )
  const priceSize = count === 4 ? 34 : count === 3 ? 42 : count === 2 ? 56 : 68
  const scoreSize = count === 4 ? 24 : count === 3 ? 28 : count === 2 ? 32 : 38
  const brandSize = count >= 3 ? 20 : 24

  // "Our pick" goes to the top score, but only when phones really differ.
  const scored = phones.map((p) => p.score).filter((v): v is number => v != null)
  const best = scored.length > 1 ? Math.max(...scored) : null
  const hasWinner = best != null && scored.some((v) => v !== best)

  const badge = count === 4 ? 56 : count === 3 ? 64 : 76
  const seamX = (i: number) => g.rowLeft + (i + 1) * g.colWidth + i * g.gap + Math.round(g.gap / 2)
  const badgeTop = Math.round(CARD_TOP + g.cardH / 2 - badge / 2)

  const textBlock = (p: CompareOgPhone, isBest: boolean) => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: g.horizontal ? 'flex-start' : 'center',
        width: g.textW,
        height: g.textH,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          fontFamily: TEXT,
          fontWeight: 700,
          fontSize: brandSize,
          letterSpacing: 1,
          color: COLORS.inkSoft,
          marginBottom: 6,
        }}
      >
        {p.tierColor ? (
          <div
            style={{
              display: 'flex',
              width: 12,
              height: 12,
              borderRadius: 6,
              background: p.tierColor,
              marginRight: 10,
            }}
          />
        ) : null}
        <div style={{ display: 'flex' }}>{p.brand}</div>
      </div>

      <div
        style={{
          display: 'flex',
          width: g.textW,
          justifyContent: g.horizontal ? 'flex-start' : 'center',
          textAlign: g.horizontal ? 'left' : 'center',
          fontFamily: DISPLAY,
          fontWeight: 700,
          fontSize: nameSize,
          lineHeight: 1.02,
          letterSpacing: nameSize * NAME_TRACK,
          color: COLORS.ink,
          maxHeight: Math.round(nameSize * 1.02 * (g.horizontal ? 3 : 2)),
          overflow: 'hidden',
        }}
      >
        {p.model}
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: g.horizontal ? 'column' : 'row',
          alignItems: g.horizontal ? 'flex-start' : 'center',
          justifyContent: 'center',
          marginTop: count >= 3 ? 8 : 14,
        }}
      >
        <div
          style={{
            display: 'flex',
            fontFamily: DISPLAY,
            fontWeight: 700,
            fontSize: priceSize,
            lineHeight: 1,
            letterSpacing: -priceSize * 0.03,
            color: COLORS.ink,
            marginRight: g.horizontal ? 0 : 10,
            marginBottom: g.horizontal ? 12 : 0,
          }}
        >
          {p.priceText}
        </div>

        {p.score != null ? (
          isBest || !hasWinner ? (
            <BlackPill size={scoreSize} padX={Math.round(scoreSize * 0.7)} padY={Math.round(scoreSize * 0.3)}>
              {p.score.toFixed(1)}
            </BlackPill>
          ) : (
            <OutlinePill size={scoreSize} padX={Math.round(scoreSize * 0.6)} padY={Math.round(scoreSize * 0.2)}>
              {p.score.toFixed(1)}
            </OutlinePill>
          )
        ) : null}
      </div>
    </div>
  )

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

      {phones.map((p, i) => {
        const isBest = hasWinner && p.score === best
        const place = fitImage(p.image, g.imgW, g.imgH)
        const left = g.rowLeft + i * (g.colWidth + g.gap)

        return (
          <div key={p.id} style={{ position: 'absolute', left, top: CARD_TOP, width: g.colWidth, height: g.cardH, display: 'flex' }}>
            <div
              style={{
                display: 'flex',
                flexDirection: g.horizontal ? 'row' : 'column',
                alignItems: 'center',
                width: g.colWidth,
                height: g.cardH,
                padding: PAD,
                background: COLORS.surface,
                borderRadius: 32,
                overflow: 'hidden',
              }}
            >
              <div style={{ position: 'relative', display: 'flex', width: g.imgW, height: g.imgH, marginRight: g.horizontal ? 22 : 0, marginBottom: g.horizontal ? 0 : 8 }}>
                {p.image && place ? (
                  <img
                    src={p.image.uri}
                    alt=""
                    width={place.w}
                    height={place.h}
                    style={{ position: 'absolute', left: place.left, top: place.top, width: place.w, height: place.h, objectFit: 'contain' }}
                  />
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: g.imgW,
                      height: g.imgH,
                      fontFamily: WORDMARK_FONT,
                      fontStyle: 'italic',
                      fontSize: 30,
                      color: COLORS.inkMuted,
                    }}
                  >
                    Specmob.
                  </div>
                )}
              </div>

              {textBlock(p, isBest || !hasWinner)}
            </div>

            {/* "Our pick" tab on the winner, like the site */}
            {isBest ? (
              <div style={{ position: 'absolute', left: 0, top: -40, display: 'flex' }}>
                <BlackPill size={24} padX={20} padY={9}>
                  <svg width="22" height="22" viewBox="0 0 24 24" style={{ marginRight: 10 }}>
                    <path d="M12 2l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 18l-6.4 3.6 1.4-7.1-5.3-5 7.2-.9z" fill="#FFFFFF" />
                  </svg>
                  <div style={{ display: 'flex' }}>OUR PICK</div>
                </BlackPill>
              </div>
            ) : null}
          </div>
        )
      })}

      {/* "vs" badges on the seams (painted last = on top) */}
      {phones.slice(0, -1).map((p, i) => (
        <div
          key={`vs-${p.id}`}
          style={{
            position: 'absolute',
            left: seamX(i) - badge / 2,
            top: badgeTop,
            width: badge,
            height: badge,
            borderRadius: badge / 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: COLORS.ink,
            border: `5px solid ${COLORS.bg}`,
            color: '#FFFFFF',
            fontFamily: DISPLAY,
            fontWeight: 700,
            fontSize: Math.round(badge * 0.38),
            paddingBottom: 2,
          }}
        >
          vs
        </div>
      ))}
    </div>
  )
}
