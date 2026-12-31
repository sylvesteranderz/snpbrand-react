// One place that turns what the database stores about an order into what the
// customer reads. Only say things the database actually records.

export interface OrderFacts {
  status: string
  paymentStatus?: string
  paymentMethod?: string
  deliveryMethod?: string
}

export interface OrderStatusView {
  label: string
  description: string
  badge: string
}

export const isPaid = (order: OrderFacts) => order.paymentStatus === 'paid'

// Orders that count towards "Total Orders" and "Total Spent"
export const isPaidOrder = (order: OrderFacts) => isPaid(order) && order.status !== 'cancelled'

export const getPaymentLabel = (order: OrderFacts) => {
  if (order.paymentMethod === 'pay_on_delivery') return isPaid(order) ? 'Paid' : 'Pay on delivery'
  return isPaid(order) ? 'Paid online' : 'Not paid'
}

export const getOrderStatusView = (order: OrderFacts): OrderStatusView => {
  switch (order.status) {
    case 'delivered':
      return order.deliveryMethod === 'pickup'
        ? { label: 'Picked up', description: 'Your order has been collected.', badge: 'text-green-700 bg-green-100' }
        : { label: 'Delivered', description: 'Your order has been delivered.', badge: 'text-green-700 bg-green-100' }
    case 'shipped':
      return { label: 'On the way', description: 'Your order is on its way.', badge: 'text-purple-700 bg-purple-100' }
    case 'processing':
      return { label: 'Being prepared', description: 'We are preparing your order.', badge: 'text-blue-700 bg-blue-100' }
    case 'confirmed':
      return { label: 'Confirmed', description: 'We have confirmed your order.', badge: 'text-blue-700 bg-blue-100' }
    case 'cancelled':
      return { label: 'Cancelled', description: 'This order was cancelled.', badge: 'text-red-700 bg-red-100' }
    case 'expired':
      return {
        label: 'Payment not completed',
        description: 'We did not receive a payment, so this order was not processed. If you were charged, let us know.',
        badge: 'text-gray-700 bg-gray-100'
      }
    default:
      if (isPaid(order)) {
        return { label: 'Paid', description: 'We have received your payment and your order.', badge: 'text-blue-700 bg-blue-100' }
      }
      if (order.paymentMethod === 'pay_on_delivery') {
        return { label: 'Order received', description: 'We have received your order.', badge: 'text-blue-700 bg-blue-100' }
      }
      return { label: 'Awaiting payment', description: 'We are waiting for your payment to be confirmed. If you just paid, refresh in a minute.', badge: 'text-gray-700 bg-gray-100' }
  }
}
