import { Product } from '@/types'

type Segment = 'tops' | 'mens' | 'womens' | 'other'

const MAX_RELATED = 4

/**
 * What to show for each kind of product, in display order. `take` is how many
 * to pick from that group first; free slots are then filled in the same order.
 */
const MIX: Record<Exclude<Segment, 'other'>, { segment: Segment; take: number }[]> = {
  mens: [{ segment: 'tops', take: 2 }, { segment: 'mens', take: 2 }],
  womens: [{ segment: 'womens', take: 4 }, { segment: 'tops', take: 0 }],
  tops: [{ segment: 'mens', take: 2 }, { segment: 'tops', take: 2 }],
}

// Colours are read from the name because the `colors` field is mostly empty or placeholder data.
const COLOURS: [string, RegExp][] = [
  ['black', /black|noire/i],
  ['brown', /brown|brune/i],
  ['white', /white/i],
  ['grey', /gr[ea]y/i],
  ['cream', /cr[eè]me?/i],
  ['blue', /blue/i],
  ['green', /green/i],
  ['pink', /pink/i],
  ['purple', /purple/i],
  ['gold', /gold/i],
]

const coloursOf = (product: Product) =>
  COLOURS.filter(([, pattern]) => pattern.test(product.name)).map(([colour]) => colour)

const segmentOf = (product: Product): Segment => {
  if (product.category === 'apparel') return 'tops'
  if (product.category === 'slippers') return product.subcategory === 'female' ? 'womens' : 'mens'
  return 'other'
}

/** Picks in-stock products to show under `current`: same colour first, then most stock. */
export const getRelatedProducts = (current: Product, products: Product[]): Product[] => {
  const colours = coloursOf(current)
  const matchesColour = (p: Product) => coloursOf(p).some(c => colours.includes(c))

  const candidates = products
    .filter(p => p.id !== current.id && p.in_stock !== false && (p.stockQuantity ?? 0) > 0)
    .sort((a, b) =>
      Number(matchesColour(b)) - Number(matchesColour(a)) ||
      (b.stockQuantity ?? 0) - (a.stockQuantity ?? 0)
    )

  const segment = segmentOf(current)
  if (segment === 'other') {
    return candidates.filter(p => p.category === current.category).slice(0, MAX_RELATED)
  }

  const groups = MIX[segment].map(({ segment: s, take }) => ({
    take,
    items: candidates.filter(p => segmentOf(p) === s),
  }))
  let free = MAX_RELATED - groups.reduce((n, g) => n + Math.min(g.take, g.items.length), 0)

  return groups.flatMap(({ take, items }) => {
    const picked = Math.min(take, items.length)
    const extra = Math.min(free, items.length - picked)
    free -= extra
    return items.slice(0, picked + extra)
  })
}

export const getRelatedTitle = (current: Product) =>
  ['mens', 'tops'].includes(segmentOf(current)) ? 'Complete the look' : 'You might also like'
