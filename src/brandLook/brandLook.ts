// Brand look (Dec 2026): the Visit Japan Web–style redesign in English Plan colours, shown to
// admins only (featureFlags.ts → brandLook) on the pages below, plus the Reading and Listening
// journey / browsing screens (never their tests — see brandLookBrowsing in App.tsx).
// CSS: BrandLook.generated.css (automatic hairlines / no hard shadows) + BrandLook.css (hand-tuned layer).

export const BRAND_LOOK_PAGES = ['home', 'workspace', 'writing'] as const

const OFF_KEY = 'ep-brand-look-off'
const FONT_ID = 'ep-brand-look-font'

/** Admins can switch back to the old look to compare; remembered on this device. */
export const readBrandLookOff = () => {
  try {
    return localStorage.getItem(OFF_KEY) === '1'
  } catch {
    return false
  }
}

export const writeBrandLookOff = (off: boolean) => {
  try {
    if (off) localStorage.setItem(OFF_KEY, '1')
    else localStorage.removeItem(OFF_KEY)
  } catch {
    /* private mode: the switch just isn't remembered */
  }
}

/** Noto Sans Thai is only fetched when the brand look is actually on (students never load it). */
export const ensureBrandLookFont = () => {
  if (typeof document === 'undefined' || document.getElementById(FONT_ID)) return
  const link = document.createElement('link')
  link.id = FONT_ID
  link.rel = 'stylesheet'
  link.href =
    'https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;500;600;700&family=Noto+Sans:wght@400;500;600;700&display=swap'
  document.head.appendChild(link)
}
