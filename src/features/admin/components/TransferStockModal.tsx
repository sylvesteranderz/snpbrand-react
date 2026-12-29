import React, { useState, useEffect } from 'react'
import { X, ArrowRightLeft } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { Product } from '@/types'
import { fetchLocations, fetchLevels, fetchProductSizes, StockLocation } from '@/features/admin/lib/stockOps'

interface Props { product: Product; onClose: () => void; onSuccess: () => void }

/** Moves stock between locations (default Kumasi center -> Accra hub). Logged as a transfer pair. */
const TransferStockModal: React.FC<Props> = ({ product, onClose, onSuccess }) => {
  const [locations, setLocations] = useState<StockLocation[]>([])
  const [fromId, setFromId] = useState('')
  const [sizes, setSizes] = useState<string[]>([])
  const [levels, setLevels] = useState<Record<string, number>>({})
  const [qtys, setQtys] = useState<Record<string, string>>({})
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [results, setResults] = useState<{ size: string; success: boolean; error?: string }[]>([])

  const toLoc = locations.find(l => l.id !== fromId)
  const fromLoc = locations.find(l => l.id === fromId)
  const label = (l?: StockLocation) => !l ? '…' : l.name === 'Accra' ? 'Accra (hub)' : l.name === 'Kumasi' ? 'Kumasi (center)' : l.name

  useEffect(() => {
    ;(async () => {
      const [locs, sz] = await Promise.all([fetchLocations(), fetchProductSizes(product.id, product.sizes || [])])
      setLocations(locs); setSizes(sz)
      setFromId((locs.find(l => l.name === 'Kumasi') || locs[0])?.id || '')
    })()
  }, [product.id, product.sizes])

  useEffect(() => {
    if (!fromId) return
    ;(async () => {
      setLoading(true); setResults([]); setQtys({})
      setLevels(await fetchLevels(product.id, fromId))
      setLoading(false)
    })()
  }, [fromId, product.id])

  const total = Object.values(qtys).reduce((s, v) => s + (parseInt(v) || 0), 0)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setResults([])
    if (!fromId || !toLoc) { setError('Could not resolve locations.'); return }
    const items = sizes.map(size => ({ size, qty: parseInt(qtys[size]) || 0 })).filter(i => i.qty > 0)
    if (items.length === 0) { setError('Enter a quantity for at least one size.'); return }
    const over = items.find(i => i.qty > (levels[i.size] ?? 0))
    if (over) { setError(`Only ${levels[over.size] ?? 0} of size ${over.size} at ${fromLoc?.name}.`); return }

    setSaving(true)
    const out: { size: string; success: boolean; error?: string }[] = []
    for (const { size, qty } of items) {
      try {
        const { error: rpcErr } = await supabase!.rpc('transfer_stock', {
          p_product_id: product.id, p_size: size,
          p_from_location_id: fromId, p_to_location_id: toLoc.id,
          p_qty: qty, p_note: note.trim() || null,
        })
        if (rpcErr) throw new Error(rpcErr.message)
        setLevels(prev => ({ ...prev, [size]: (prev[size] ?? 0) - qty }))
        setQtys(prev => ({ ...prev, [size]: '' }))
        out.push({ size, success: true })
      } catch (err: any) {
        out.push({ size, success: false, error: err?.message ?? 'Transfer failed' })
      }
    }
    setResults(out); setSaving(false)
    if (out.every(r => r.success)) setTimeout(() => onSuccess(), 1000)
  }

  return (
    <AnimatePresence>
      <motion.div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
        <motion.div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto" initial={{ scale: 0.93, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.93, opacity: 0 }} onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-lg"><ArrowRightLeft className="w-5 h-5 text-blue-600" /></div>
              <div>
                <h2 className="font-semibold text-gray-900 text-base">Transfer Stock</h2>
                <p className="text-xs text-gray-500 mt-0.5 max-w-[220px] truncate">{product.name}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-full"><X className="w-5 h-5 text-gray-500" /></button>
          </div>

          <form onSubmit={submit} className="p-5 space-y-5">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Direction</label>
              <select value={fromId} onChange={e => setFromId(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                {locations.map(l => (
                  <option key={l.id} value={l.id}>{label(l)} → {label(locations.find(x => x.id !== l.id))}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">Quantity per size</label>
              {loading ? (
                <div className="grid grid-cols-3 gap-2">{[1, 2, 3].map(i => <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />)}</div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {sizes.map(size => {
                    const have = levels[size] ?? 0
                    return (
                      <div key={size} className="flex flex-col">
                        <label className="text-xs font-medium text-gray-600 mb-1 text-center">{size}</label>
                        <p className="text-xs text-gray-400 text-center mb-1">available: {have}</p>
                        <input
                          type="number" min="0" max={have} disabled={have === 0}
                          value={qtys[size] ?? ''} onChange={e => setQtys(prev => ({ ...prev, [size]: e.target.value }))}
                          placeholder="0"
                          className="w-full px-2 py-2 border border-gray-300 rounded-lg text-sm text-center disabled:bg-gray-100 focus:ring-2 focus:ring-blue-400"
                        />
                      </div>
                    )
                  })}
                </div>
              )}
              {total > 0 && <p className="text-xs text-gray-500 mt-2 text-right">Total units: <strong className="text-gray-800">{total}</strong></p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Note (optional)</label>
              <input type="text" value={note} onChange={e => setNote(e.target.value)} placeholder="e.g. Sent with Prince" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
            </div>

            {error && <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>}
            {results.length > 0 && (
              <div className="space-y-1">
                {results.map(r => (
                  <div key={r.size} className={`flex items-start gap-2 text-xs rounded-lg px-3 py-2 border ${r.success ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
                    <span className="font-bold shrink-0">{r.success ? '✓' : '✗'} Size {r.size}</span>
                    {!r.success && <span className="break-words">{r.error}</span>}
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-3 pt-1">
              <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50">Cancel</button>
              <button type="submit" disabled={saving || loading || total < 1} className="flex-1 px-4 py-2.5 text-white text-sm font-medium rounded-lg disabled:opacity-60 bg-blue-600 hover:bg-blue-700">{saving ? 'Moving…' : 'Confirm Transfer'}</button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

export default TransferStockModal
