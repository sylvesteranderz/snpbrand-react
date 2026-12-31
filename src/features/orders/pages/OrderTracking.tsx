import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle, Circle, ArrowLeft, RefreshCw, MapPin, Clock } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { formatPrice } from '@/utils/currency'
import { OrderService } from '@/services/supabaseService'
import { useAuth } from '@/features/auth/hooks/useAuthSupabase'
import { getOrderStatusView, getPaymentLabel, isPaid } from '@/features/orders/lib/orderStatus'
import { DELIVERY_TIME, getPickupPoint } from '@/features/orders/lib/fulfilment'
import WhatsAppButton from '@/features/orders/components/WhatsAppButton'

interface OrderData {
  orderNumber: string
  placedAt: string
  status: string
  paymentStatus: string
  paymentMethod: string
  deliveryMethod?: string
  city?: string
  total: number
  items: Array<{
    id: string
    name: string
    price: number
    quantity: number
    image: string
    selectedSize?: string
    selectedColor?: string
  }>
}

const OrderTracking = () => {
  const { orderNumber } = useParams<{ orderNumber: string }>()
  const { isAuthenticated } = useAuth()
  const [order, setOrder] = useState<OrderData | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchOrder = async () => {
    if (!orderNumber) return

    setLoading(true)
    try {
      const data: any = await OrderService.getOrderTracking(orderNumber)

      if (data) {
        const mappedOrder: OrderData = {
          orderNumber: data.order_number,
          placedAt: data.created_at,
          status: data.status,
          paymentStatus: data.payment_status,
          deliveryMethod: data.shipping_address?.delivery_method || undefined,
          city: data.shipping_address?.city || undefined,
          items: (data.items || []).map((item: any, idx: number) => ({
            id: `${data.order_number}-${idx}`,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image: item.image,
            selectedSize: item.selected_size || undefined,
            selectedColor: item.selected_color || undefined,
          })),
          paymentMethod: data.payment_method,
          total: Number(data.total_amount) || 0
        }
        setOrder(mappedOrder)
      } else {
        setOrder(null)
      }
    } catch (error) {
      console.error('Error fetching order:', error)
      setOrder(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrder()
  }, [orderNumber])

  const handleRefresh = async () => {
    setRefreshing(true)
    await fetchOrder()
    setRefreshing(false)
  }

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="min-h-screen py-16 flex items-center justify-center"
      >
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading order details...</p>
        </div>
      </motion.div>
    )
  }

  if (!order) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="min-h-screen py-16 flex items-center justify-center"
      >
        <div className="text-center">
          <h1 className="text-3xl font-semibold text-gray-900 mb-4">Order Not Found</h1>
          <p className="text-gray-600 mb-8">We couldn't find this order. Check the order number and try again.</p>
          <Link to="/" className="btn-primary">
            Go Home
          </Link>
        </div>
      </motion.div>
    )
  }

  const statusView = getOrderStatusView(order)
  const paid = isPaid(order)
  const delivered = order.status === 'delivered'
  const stopped = order.status === 'cancelled' || order.status === 'expired'

  // The database keeps the current status, not a history, so only the order
  // date is known. Never fill in dates for the other steps.
  const steps: Array<{ label: string; done: boolean; date?: string }> = [
    { label: 'Order placed', done: true, date: order.placedAt }
  ]
  if (paid) {
    steps.push({ label: 'Payment received', done: true })
  } else if (!delivered && !stopped) {
    steps.push({ label: order.paymentMethod === 'pay_on_delivery' ? 'Pay on delivery' : 'Payment', done: false })
  }
  if (['confirmed', 'processing', 'shipped'].includes(order.status)) {
    steps.push({ label: statusView.label, done: true })
  }
  if (!stopped) {
    steps.push({ label: order.deliveryMethod === 'pickup' ? 'Picked up' : 'Delivered', done: delivered })
  }

  const isPickup = order.deliveryMethod === 'pickup'
  const pickupPoint = isPickup ? getPickupPoint(order.city) : undefined
  // Only promise a time for orders we are actually going to send
  const onItsWay = !delivered && !stopped && (paid || order.paymentMethod === 'pay_on_delivery')

  // The total is the items, plus a gift bag or minus a discount if there was one
  const itemsTotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const hasItems = order.items.length > 0
  const difference = hasItems ? Math.round((order.total - itemsTotal) * 100) / 100 : 0

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen py-8 bg-gray-50"
    >
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex items-center justify-between mb-8"
        >
          {isAuthenticated && (
            <Link
              to="/orders"
              className="inline-flex items-center space-x-2 text-gray-600 hover:text-primary-500 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Orders</span>
            </Link>
          )}
          <div className="flex items-center space-x-4">
            <h1 className="text-3xl font-chilanka font-normal text-gray-900">
              Order Tracking
            </h1>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="p-2 text-gray-600 hover:text-primary-500 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Tracking */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-2 space-y-6"
          >
            {/* Order Status */}
            <div className="bg-white rounded-lg shadow-sm p-6 border">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Order Status</h2>
                <p className="text-sm text-gray-500">Order #{order.orderNumber}</p>
              </div>

              <span className={`inline-block px-3 py-1 text-sm font-medium rounded-full ${statusView.badge}`}>
                {statusView.label}
              </span>
              <p className="text-gray-600 mt-3 mb-6">
                {statusView.description}
                {order.status === 'expired' && (
                  <>
                    {' '}
                    <Link to="/contact" className="text-primary-600 underline">Send us a message</Link>
                  </>
                )}
              </p>

              <ol className="space-y-4">
                {steps.map((step) => (
                  <li key={step.label} className="flex items-start space-x-3">
                    {step.done
                      ? <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
                      : <Circle className="w-6 h-6 text-gray-300 flex-shrink-0" />}
                    <div>
                      <p className={step.done ? 'font-medium text-gray-900' : 'text-gray-500'}>{step.label}</p>
                      {step.date && (
                        <p className="text-xs text-gray-500">{new Date(step.date).toLocaleString()}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>

              {onItsWay && (
                <div className="mt-6 pt-6 border-t space-y-3 text-gray-700">
                  <p className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-primary-500 flex-shrink-0 mt-0.5" />
                    <span>{isPickup ? 'Usually ready for pickup' : 'Usually arrives'} {DELIVERY_TIME} after ordering.</span>
                  </p>
                  {pickupPoint && (
                    <p className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-primary-500 flex-shrink-0 mt-0.5" />
                      <span>Pickup point: <strong>{pickupPoint}</strong></span>
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Order Items */}
            <div className="bg-white rounded-lg shadow-sm p-6 border">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Order Items</h2>
              <div className="space-y-4">
                {order.items.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    className="flex items-center space-x-4 p-4 border rounded-lg"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded-md"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-medium text-gray-900 truncate">
                        {item.name}
                      </h3>
                      {item.selectedSize && (
                        <p className="text-sm text-gray-500">Size: {item.selectedSize}</p>
                      )}
                      {item.selectedColor && (
                        <p className="text-sm text-gray-500">Color: {item.selectedColor}</p>
                      )}
                      <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                    </div>
                    <p className="text-lg font-semibold text-price-500">{formatPrice(item.price * item.quantity)}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Order Summary Sidebar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-1"
          >
            <div className="bg-white rounded-lg shadow-sm p-6 border sticky top-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Order Summary</h2>

              <div className="space-y-3 mb-6">
                {hasItems && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-medium">{formatPrice(itemsTotal)}</span>
                  </div>
                )}
                {difference !== 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">{difference > 0 ? 'Gift bag' : 'Discount'}</span>
                    <span className="font-medium">{difference > 0 ? '+' : '-'} {formatPrice(Math.abs(difference))}</span>
                  </div>
                )}
                {order.deliveryMethod === 'pickup' && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Pickup</span>
                    <span className="font-medium text-green-600">Free</span>
                  </div>
                )}
                {order.deliveryMethod === 'delivery' && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Delivery</span>
                    <span className="font-medium">Not included</span>
                  </div>
                )}
                <hr />
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total</span>
                  <span>{formatPrice(order.total)}</span>
                </div>
              </div>

              <div className="mb-6 p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  {paid
                    ? <CheckCircle className="w-4 h-4 text-green-500" />
                    : <Circle className="w-4 h-4 text-gray-400" />}
                  <span className="text-sm font-medium text-gray-700">{getPaymentLabel(order)}</span>
                </div>
              </div>

              <div className="space-y-3">
                <WhatsAppButton orderNumber={order.orderNumber} />
                <Link
                  to="/shop"
                  className="w-full btn-primary block text-center"
                >
                  Continue Shopping
                </Link>
                {isAuthenticated && (
                  <Link
                    to="/orders"
                    className="w-full btn-outline-primary block text-center"
                  >
                    View All Orders
                  </Link>
                )}
                <button
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className="w-full btn-outline-primary flex items-center justify-center space-x-2"
                >
                  <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                  <span>Refresh Status</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}

export default OrderTracking
