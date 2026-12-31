import { MessageCircle } from 'lucide-react'
import { getWhatsAppLink } from '@/features/orders/lib/fulfilment'

const WhatsAppButton = ({ orderNumber }: { orderNumber: string }) => (
  <a
    href={getWhatsAppLink(orderNumber)}
    target="_blank"
    rel="noopener noreferrer"
    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded bg-green-700 hover:bg-green-800 text-white font-medium transition-colors"
  >
    <MessageCircle className="w-5 h-5" />
    <span>Chat on WhatsApp</span>
  </a>
)

export default WhatsAppButton
