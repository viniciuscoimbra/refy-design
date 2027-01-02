/**
 * How far a glass canvas may reach to the right and below its host before it makes the box that
 * scrolls around it scroll further.
 *
 * The canvas is wider and taller than the glass: it keeps room for the shadow, the rim and the
 * swell of a press (8 to 30 px on each side). An absolutely positioned box counts toward the
 * scrollable area of the box that scrolls around it, even where that box clips it, so a row of
 * chips with `overflow-x: auto` gained a vertical scroll of 28 px, and the search field in the
 * site's navigation drawer gave the drawer a sideways scroll of 13 px (2027-01-02). Cropping the
 * canvas to the scroller's own content loses nothing that shows: the scroller clips what lies past
 * it anyway, at any scroll position.
 *
 * Only the right and the bottom: what lies left of or above a scroller's content does not scroll
 * in a left-to-right page. Right to left, only the bottom.
 */

export interface ScrollRoom {
  /** The farthest right the canvas may reach, in the host's padding-box px. */
  right: number
  /** The lowest the canvas may reach, in the host's padding-box px. */
  bottom: number
}

const SCROLLS = new Set(['auto', 'scroll', 'hidden'])
const RECHECK_MS = 1000

interface Found {
  scroller: HTMLElement | null
  rtl: boolean
  at: number
}
interface Extent {
  key: string
  at: number
  right: number
  bottom: number
}

const found = new WeakMap<Element, Found>()
const extents = new WeakMap<Element, Extent>()

/** A box that holds an absolutely positioned one: the one it is placed against, and clips it. */
function holdsAbsolute(s: CSSStyleDeclaration): boolean {
  return s.position !== 'static' || s.transform !== 'none' || s.filter !== 'none' || s.perspective !== 'none' || /paint|layout|strict|content/.test(s.contain) || s.willChange.includes('transform')
}

/**
 * The box that scrolls around the host and clips its canvas, or null when there is none below the
 * page itself, or when the glass leaves the flow of that box (fixed, or in the top layer: a menu,
 * a dialog), where cropping would cut what shows.
 */
function scrollerOf(host: Element): HTMLElement | null {
  const self = getComputedStyle(host)
  if (self.position === 'fixed' || host.matches(':popover-open, :modal')) return null
  // A host that scrolls or clips itself (a Segmented whose segments scroll, a chip that clips its
  // label) holds the canvas among its own content.
  if (SCROLLS.has(self.overflowX) || SCROLLS.has(self.overflowY)) return host as HTMLElement
  // The canvas is placed against the host, so it is clipped by the scrollers around the host; a
  // host that is absolutely positioned is clipped only by the boxes it is placed against and their own.
  let needsHolder = self.position === 'absolute'
  for (let el = host.parentElement; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
    const s = getComputedStyle(el)
    if (s.position === 'fixed' || el.matches(':popover-open, :modal')) return null
    const holder = holdsAbsolute(s)
    if ((!needsHolder || holder) && (SCROLLS.has(s.overflowX) || SCROLLS.has(s.overflowY))) return el as HTMLElement
    if (needsHolder && holder) needsHolder = false
    if (s.position === 'absolute') needsHolder = true
  }
  return null
}

/**
 * The right and bottom edges of what the scroller holds, in its scroll coordinates: its scroll size
 * read with the glass canvases inside it taken out of the layout for that one read. Measuring the
 * children instead missed content that runs past a child (a flex strip as wide as the scroller, with
 * chips overflowing it), and cut the glass of every chip past the first screen to 2 px.
 */
function extentOf(scroller: HTMLElement, now: number): Extent {
  const key = `${scroller.scrollWidth}|${scroller.scrollHeight}|${scroller.clientWidth}|${scroller.clientHeight}|${scroller.childElementCount}`
  const kept = extents.get(scroller)
  // The key cannot see content that shrank under canvases still reaching the old end: a second later it is read again.
  if (kept && kept.key === key && now - kept.at <= RECHECK_MS) return kept
  const canvases = [...scroller.querySelectorAll<HTMLCanvasElement>('canvas[aria-hidden]')].filter((c) => c.style.position === 'absolute')
  const was = canvases.map((c) => c.style.display)
  for (const c of canvases) c.style.display = 'none'
  const right = scroller.scrollWidth
  const bottom = scroller.scrollHeight
  canvases.forEach((c, i) => {
    c.style.display = was[i]
  })
  const extent = { key, at: now, right, bottom }
  extents.set(scroller, extent)
  return extent
}

/** The room the host's canvas has, or null when nothing needs cropping. */
export function scrollRoom(host: Element, now = performance.now()): ScrollRoom | null {
  let f = found.get(host)
  if (!f || now - f.at > RECHECK_MS || (f.scroller && !f.scroller.contains(host))) {
    const scroller = scrollerOf(host)
    f = { scroller, rtl: !!scroller && getComputedStyle(scroller).direction === 'rtl', at: now }
    found.set(host, f)
  }
  const scroller = f.scroller
  if (!scroller || !(host instanceof HTMLElement)) return null
  const extent = extentOf(scroller, now)
  // In a right-to-left box the content runs past the left edge: only the bottom is cut there.
  const across = (right: number) => (f.rtl ? Infinity : right)
  // The canvas sits in the host's content: in a host that scrolls, it scrolls along.
  if (scroller === host) return { right: across(extent.right), bottom: extent.bottom }
  const hostBox = host.getBoundingClientRect()
  const box = scroller.getBoundingClientRect()
  // A scaled preview (a template in a thumbnail): rects are on screen, the scroller's sizes in CSS px.
  const k = scroller.offsetWidth > 0 ? box.width / scroller.offsetWidth || 1 : 1
  const hx = (hostBox.left - box.left) / k - scroller.clientLeft + scroller.scrollLeft + host.clientLeft
  const hy = (hostBox.top - box.top) / k - scroller.clientTop + scroller.scrollTop + host.clientTop
  return { right: across(extent.right - hx), bottom: extent.bottom - hy }
}
