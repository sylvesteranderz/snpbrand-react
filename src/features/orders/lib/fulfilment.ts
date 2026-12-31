import { contactInfo } from '@/utils/data'

// The one place for pickup points, timing and the WhatsApp link.
// The confirmation email has its own copy: supabase/functions/send-confirmation
export const DELIVERY_TIME = '1–3 days'

export const PICKUP_POINTS: Record<string, { area: string; place: string }> = {
  legon: { area: 'Accra', place: 'Evandy Hall, Legon Campus' },
  knust: { area: 'Kumasi', place: 'Ayeduase' }
}

export const getPickupPoint = (campus?: string) => {
  const point = campus ? PICKUP_POINTS[campus.toLowerCase()] : undefined
  return point ? `${point.place}, ${point.area}` : undefined
}

export const getWhatsAppLink = (orderNumber: string) =>
  `https://wa.me/${contactInfo.phone.replace(/\D/g, '')}?text=${encodeURIComponent(`Hello SnP Brand, I have a question about my order ${orderNumber}.`)}`
