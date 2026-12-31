import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Package, ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatPrice } from '@/utils/currency'
import { useAuth } from '@/features/auth/hooks/useAuthSupabase'
import { OrderService } from '@/services/supabaseService'
import { getOrderStatusView } from '@/features/orders/lib/orderStatus'

interface OrderItem {
  id: string
  name: string
  price: number
  quantity: number
  image: string
}

interface Order {
  id: string
  orderNumber: string
  date: string
  status: string
  paymentStatus: string
  paymentMethod: string
  deliveryMethod?: string
  total: number
  items: OrderItem[]
}

const Orders = () => {
  const { user } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOrders = async () => {
      if (user?.id) {
        try {
          const data = await OrderService.getUserOrders(user.id)
          // Map Supabase data to component format if needed
          const mappedOrders: Order[] = data.map((order: any) => ({
            id: order.id,
            orderNumber: order.order_number, // Map order_number to display ID if preferred, or keep id
            date: order.created_at,
            status: order.status,
            paymentStatus: order.payment_status,
            paymentMethod: order.payment_method,
            deliveryMethod: order.shipping_address?.delivery_method,
            total: order.total_amount,
            items: order.items || []
          }))
          setOrders(mappedOrders)
        } catch (error) {
          console.error('Error fetching orders:', error)
        } finally {
          setLoading(false)
        }
      }
    }

    fetchOrders()
  }, [user?.id])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen py-8"
    >
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center space-x-4">
            <Link
              to="/account"
              className="inline-flex items-center space-x-2 text-gray-600 hover:text-primary-500 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Account</span>
            </Link>
          </div>
          <h1 className="text-3xl font-chilanka font-normal text-gray-900">
            My Orders
          </h1>
        </motion.div>

        {/* Orders List */}
        <div className="space-y-6">
          {loading ? (
            <p className="text-center py-12 text-gray-600">Loading your orders...</p>
          ) : orders.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-center py-12"
            >
              <Package className="w-24 h-24 text-gray-300 mx-auto mb-6" />
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">No orders yet</h2>
              <p className="text-gray-600 mb-8">Start shopping to see your orders here</p>
              <Link to="/shop" className="btn-primary">
                Start Shopping
              </Link>
            </motion.div>
          ) : (
            orders.map((order, index) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="bg-white rounded-lg shadow-sm border p-6"
              >
                {/* Order Header */}
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      Order #{order.orderNumber}
                    </h3>
                    <p className="text-sm text-gray-500">
                      Placed on {new Date(order.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-block px-3 py-1 mb-1 text-xs font-medium rounded-full ${getOrderStatusView(order).badge}`}>
                      {getOrderStatusView(order).label}
                    </span>
                    <div className="text-lg font-semibold text-gray-900">
                      {formatPrice(order.total)}
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div className="space-y-3">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded-md"
                      />
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{item.name}</h4>
                        <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-gray-900">
                          {formatPrice(item.price)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Order Actions */}
                <div className="flex items-center justify-between mt-4 pt-4 border-t">
                  <div className="flex space-x-3">
                    <Link
                      to={`/order-tracking/${order.orderNumber}`}
                      className="text-sm text-primary-500 hover:text-primary-600 font-medium"
                    >
                      Track Order
                    </Link>
                    <button className="text-sm text-gray-500 hover:text-gray-700 font-medium">
                      Reorder
                    </button>
                  </div>
                  {order.status === 'delivered' && (
                    <button className="btn-outline-primary text-sm">
                      Leave Review
                    </button>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </motion.div>
  )
}

export default Orders
