import React, { useState, useEffect } from 'react'
import { X, SlidersHorizontal } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { Product } from '@/types'
import { fetchLocations, fetchLevels, fetchProductSizes, StockLocation } from '@/features/admin/lib/stockOps'

interface AdjustStockModalProps {
  product: Product
  onClose: () => void
  onSuccess: () => void
}

interface SizeRow { size: string; current: number; target: string }

/**
 * Correct-the-count tool. Sets the real on-hand quantity for one location; the ledger
 * records the difference as an adjustment (adjust_stock_to). A reason is required.
 */
const AdjustStockModal: React.FC<AdjustStockModalProps> = ({ product, onClose, onSuccess }) => {
  const [locations, setLocations] = useState<StockLocation[]>([])
  const [locationId, setLocationId] = useState<string>('')
  const [sizes, setSizes] = useState<string[]>([])
  const [rows, setRows] = useState<SizeRow[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [sizeResults, setSizeResults] = useState<{ size: string; success: boolean; error?: string }[]>([])

  // Locations + sizes once; hub (Accra) is the default because orders ship from there
  useEffect(() => {
    ;(async () => {
      const [locs, sz] = await Promise.all([fetchLocations(), fetchProductSizes(product.id, product.sizes || [])])
      setLocations(locs)
      setSizes(sz)
      setLocationId((locs.find(l => l.name === 'Accra') || locs[0])?.id || '')
    })()
  }, [product.id, product.sizes])

  // Levels whenever the location changes
  useEffect(() => {
    if (!locationId || sizes.length === 0) return
    ;(async () => {
      setLoading(true)
      setSizeResults([])
      const map = await fetchLevels(product.id, locationId)
      setRows(sizes.map(size => ({ size, current: map[size] ?? 0, target: String(map[size] ?? 0) })))
      setLoading(false)
    })()
  }, [locationId, sizes, product.id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSizeResults([])

    if (rows.some(r => (parseInt(r.target) || 0) < 0)) { setError('A target cannot be negative.'); return }
    const changes = rows.filter(r => (parseInt(r.target) || 0) !== r.current)
    if (changes.length === 0) { setError('No changes detected — all targets match current stock.'); return }
    if (note.trim().length < 5) { setError('Enter a reason (at least 5 characters). It is kept in the ledger.'); return }

    setSaving(true)
    const results: { size: string; success: boolean; error?: string }[] = []
    for (const r of changes) {
      const target = parseInt(r.target) || 0
      try {
        const { error: rpcErr } = await supabase!.rpc('adjust_stock_to', {
          p_product_id: product.id,
          p_size: r.size,
          p_location_id: locationId,
          p_target: target,
          p_reason: note.trim(),
        })
        if (rpcErr) throw new Error(rpcErr.message)
        setRows(prev => prev.map(row => row.size === r.size ? { ...row, current: target } : row))
        results.push({ size: r.size, success: true })
      } catch (err: any) {
        results.push({ size: r.size, success: false, error: err?.message || 'Failed to adjust stock' })
      }
    }
    setSizeResults(results)
    setSaving(false)
    if (results.every(r => r.success)) setTimeout(() => onSuccess(), 1200)
  }

  const hasChanges = rows.some(r => (parseInt(r.target) || 0) !== r.current)
  const locName = locations.find(l => l.id === locationId)?.name

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto"
          initial={{ scale: 0.93, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.93, opacity: 0 }}
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-50 rounded-lg"><SlidersHorizontal className="w-5 h-5 text-amber-600" /></div>
              <div>
                <h2 className="font-semibold text-gray-900 text-base">Correct Count</h2>
                <p className="text-xs text-gray-500 mt-0.5 max-w-[220px] truncate">{product.name}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-full transition-colors">
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-5 space-y-5">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Location</label>
              <select
                value={locationId} onChange={e => setLocationId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              >
                {locations.map(l => (
                  <option key={l.id} value={l.id}>
                    {l.name === 'Accra' ? 'Accra (hub)' : l.name === 'Kumasi' ? 'Kumasi (center)' : l.name}
                  </option>
                ))}
              </select>
            </div>

            <p className="text-xs text-gray-500 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
              Set the <strong>real quantity on the shelf at {locName || 'this location'}</strong>. Use this only to fix a wrong count;
              restocks, transfers and sales have their own buttons. Each change is logged in the ledger with your reason.
            </p>

            <div>
              <div className="grid grid-cols-3 gap-x-3 mb-1 px-1">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Size</span>
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide text-center">Current</span>
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide text-center">Set to</span>
              </div>
              {loading ? (
                <div className="space-y-2">{[1, 2, 3].map(i => <div key={i} className="h-10 bg-gray-100 rounded-lg animate-pulse" />)}</div>
              ) : (
                <div className="space-y-2">
                  {rows.map((r, i) => {
                    const delta = (parseInt(r.target) || 0) - r.current
                    return (
                      <div key={r.size} className={`grid grid-cols-3 gap-x-3 items-center px-3 py-2 rounded-lg border ${delta !== 0 ? 'border-amber-300 bg-amber-50' : 'border-gray-200 bg-gray-50'}`}>
                        <span className="text-sm font-semibold text-gray-800">{r.size}</span>
                        <span className="text-sm text-gray-600 text-center font-medium">{r.current}</span>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number" min="0" value={r.target}
                            onChange={e => setRows(prev => prev.map((row, idx) => idx === i ? { ...row, target: e.target.value } : row))}
                            className="w-16 px-2 py-1 border border-gray-300 rounded-lg text-sm text-center focus:ring-2 focus:ring-amber-400 focus:border-amber-400"
                          />
                          {delta !== 0 && <span className={`text-xs font-bold ${delta > 0 ? 'text-green-600' : 'text-red-600'}`}>{delta > 0 ? `+${delta}` : delta}</span>}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Reason <span className="text-red-500">*</span></label>
              <input
                type="text" value={note} onChange={e => setNote(e.target.value)}
                placeholder="e.g. Recount found 2 more pairs"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-400 focus:border-amber-400"
              />
            </div>

            {error && <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>}

            {sizeResults.length > 0 && (
              <div className="space-y-1">
                {sizeResults.map(r => (
                  <div key={r.size} className={`flex items-start gap-2 text-xs rounded-lg px-3 py-2 border ${r.success ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
                    <span className="font-bold shrink-0">{r.success ? '✓' : '✗'} Size {r.size}</span>
                    {!r.success && <span className="break-words">{r.error}</span>}
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-3 pt-1">
              <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors">Cancel</button>
              <button type="submit" disabled={saving || loading || !locationId || !hasChanges} className="flex-1 px-4 py-2.5 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-60 bg-amber-500 hover:bg-amber-600">
                {saving ? 'Saving…' : 'Apply Correction'}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

export default AdjustStockModal
