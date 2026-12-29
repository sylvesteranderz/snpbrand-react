import { supabase } from '@/lib/supabase'

/** Fixed unit costs (GHS). Keep in sync with the standalone admin app. */
export const UNIT_COST = { shirt: 150, slipper: 100 } as const

export const unitCostFor = (p: { category?: string | null }): number =>
  String(p.category || '').toLowerCase().startsWith('slipper') ? UNIT_COST.slipper : UNIT_COST.shirt

export interface StockLocation { id: string; name: string }

/** center = Kumasi (restocks arrive here), hub = Accra (orders ship from here). */
export async function fetchLocations(): Promise<StockLocation[]> {
  const { data } = await supabase!.from('locations').select('id, name').order('name')
  return (data ?? []) as StockLocation[]
}

export async function fetchLevels(productId: string, locationId: string): Promise<Record<string, number>> {
  const { data } = await supabase!
    .from('stock_levels')
    .select('size, quantity')
    .eq('product_id', productId)
    .eq('location_id', locationId)
  const map: Record<string, number> = {}
  ;(data ?? []).forEach((r: any) => { map[r.size] = r.quantity })
  return map
}

export async function fetchProductSizes(productId: string, fallback: string[] = []): Promise<string[]> {
  const { data } = await supabase!.from('products').select('sizes, size_stock').eq('id', productId).single()
  if (data?.sizes && Array.isArray(data.sizes) && data.sizes.length > 0) return data.sizes
  if (data?.size_stock && typeof data.size_stock === 'object') {
    const k = Object.keys(data.size_stock); if (k.length) return k
  }
  return fallback.length ? fallback : ['General']
}
