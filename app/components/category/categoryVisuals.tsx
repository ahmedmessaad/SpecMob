import {
  Camera, Battery, Zap, Tag, Feather, Bolt, Smartphone, Layers, Droplets, BarChart3,
} from 'lucide-react'

export interface CategoryPalette {
  bg: string
  iconBg: string
  iconColor: string
}

// Hex values (not CSS vars) because these render in OG images. Hues match the site tokens.
const RED = { bg: '#FCEAEA', iconBg: '#F3C6C9', iconColor: '#B32A38' }
const GREEN = { bg: '#E7F3ED', iconBg: '#C9E3D2', iconColor: '#1F7A56' }
const GOLD = { bg: '#F6EEE0', iconBg: '#EAD8B4', iconColor: '#A97A2F' }
const BLUE = { bg: '#EAEDFA', iconBg: '#C9D2F2', iconColor: '#3457C7' }
const ORANGE = { bg: '#F7EFEA', iconBg: '#EED9C9', iconColor: '#B0562E' }
const NEUTRAL = { bg: '#EFEDE7', iconBg: '#DAD5C6', iconColor: '#6D6A61' }

const PALETTE: CategoryPalette[] = [RED, GREEN, GOLD, BLUE, ORANGE, NEUTRAL, RED, GREEN, GOLD, BLUE]

const ORDER = [
  'camera-phones', 'battery-life', 'gaming-phones', 'fast-charging', 'lightweight',
  'compact-phones', 'foldables', 'water-resistant', 'under-300', 'under-500', 'under-700',
]

export function paletteFor(slug: string): CategoryPalette {
  const idx = ORDER.indexOf(slug)
  return PALETTE[(idx === -1 ? ORDER.length : idx) % PALETTE.length]
}

export function categoryIcon(slug: string, size = 16): React.ReactNode {
  const p = { size, strokeWidth: 1.5 }
  switch (slug) {
    case 'camera-phones': return <Camera {...p} />
    case 'battery-life': return <Battery {...p} />
    case 'gaming-phones': return <Zap {...p} />
    case 'fast-charging': return <Bolt {...p} />
    case 'lightweight': return <Feather {...p} />
    case 'compact-phones': return <Smartphone {...p} />
    case 'foldables': return <Layers {...p} />
    case 'water-resistant': return <Droplets {...p} />
    case 'under-300':
    case 'under-500':
    case 'under-700': return <Tag {...p} />
    default: return <BarChart3 {...p} />
  }
}

export function shortLabel(title: string): string {
  if (/^Lightest\b/i.test(title)) return 'Lightweight'
  if (/^Fastest Charging/i.test(title)) return 'Fast Charging'
  const under = title.match(/Under \$[\d,]+/i)
  if (under) return under[0]
  return (
    title
      .replace(/^Best\s+/i, '')
      .replace(/\s+(Smartphones|Phones?)$/i, '')
      .trim() || title
  )
}
