import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Star, Heart, ShoppingCart, Plus, Minus, ArrowLeft } from 'lucide-react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Thumbs, Navigation } from 'swiper/modules'
import { useCart } from '@/features/cart/hooks/useCartSupabase'
import { useWishlist } from '@/features/wishlist/hooks/useWishlistSupabase'
import RelatedProducts from '@/features/products/components/RelatedProducts'
import { useProducts } from '@/features/products/hooks/useProductsSupabase'
import { formatPrice } from '@/utils/currency'
import { Product } from '@/types'
import { ProductService } from '@/services/supabaseService'
import 'swiper/css'
import 'swiper/css/thumbs'
import 'swiper/css/navigation'

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>()
  const { storeProducts: products } = useProducts()
  const [product, setProduct] = useState<Product | undefined>(undefined)
  // const [isLoading, setIsLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor] = useState('')
  const [inWishlist, setInWishlist] = useState(false)

  const { addToCart } = useCart()
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist()

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      if (!id) return;


      // Try to find in existing products context first
      let found = products.find(p => p.id === id);

      // If not found (maybe direct link entry), try fetching specifically
      if (!found) {
        try {
          const fetched = await ProductService.getProductById(id);
          if (fetched) found = fetched;
        } catch (error) {
          console.error("Failed to fetch product", error);
        }
      }

      setProduct(found);
      if (found?.images) setSelectedImage(0);

    };

    fetchProduct();
  }, [id, products]);

  // Moving from one product to another keeps this page mounted, so clear the last product's choices
  useEffect(() => {
    setSelectedSize('')
    setQuantity(1)
    setSelectedImage(0)
  }, [id])

  // Check wishlist status on mount
  useEffect(() => {
    const checkWishlistStatus = async () => {
      if (product) {
        const status = await isInWishlist(product.id)
        setInWishlist(status)
      }
    }
    if (product) {
      checkWishlistStatus()
    }
  }, [isInWishlist, product])

  // Deselect size if its stock quantity drops to 0 via realtime db updates
  useEffect(() => {
    if (product && selectedSize && product.size_stock) {
      if (product.size_stock[selectedSize] === 0) {
        setSelectedSize('')
      }
    }
  }, [product, selectedSize])

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-gray-900 mb-4">Product Not Found</h1>
          <Link to="/shop" className="btn-primary">
            Back to Shop
          </Link>
        </div>
      </div>
    )
  }

  const handleAddToCart = () => {
    if (product.sizes && product.sizes.length > 0) {
      if (!selectedSize) {
        alert('Please select a size')
        return
      }
    }

    addToCart(product, quantity || 1, selectedSize, selectedColor)
  }

  const handleWishlistToggle = async () => {
    if (!product) return
    const inWishlistStatus = await isInWishlist(product.id)
    if (inWishlistStatus) {
      removeFromWishlist(product.id)
      setInWishlist(false)
    } else {
      addToWishlist(product)
      setInWishlist(true)
    }
  }

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-5 h-5 ${i < Math.floor(rating) ? 'text-primary-400 fill-current' : 'text-gray-300'
          }`}
      />
    ))
  }

  const isActuallyOutOfStock = product.in_stock === false;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen py-8"
    >
      <div className="container mx-auto px-4">
        {/* Back Button */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-6"
        >
          <Link
            to="/shop"
            className="inline-flex items-center space-x-2 text-gray-600 hover:text-primary-500 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Shop</span>
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            {/* Main Image */}
            <div className="mb-4 bg-gray-50 rounded-2xl p-4">
              <img
                src={product.images && product.images.length > 0 ? product.images[selectedImage] : product.image}
                alt={product.name}
                className="w-full h-96 object-contain rounded-xl"
              />
            </div>

            {/* Thumbnail Images */}
            {product.images && product.images.length > 1 && (
              <Swiper
                modules={[Thumbs, Navigation]}
                spaceBetween={10}
                slidesPerView={4}
                navigation
                className="thumbnail-swiper"
              >
                {product.images.map((image, index) => (
                  <SwiperSlide key={index}>
                    <button
                      onClick={() => setSelectedImage(index)}
                      className={`w-full h-20 bg-gray-50 rounded-lg border-2 transition-colors p-1 ${selectedImage === index ? 'border-primary-500' : 'border-gray-300'
                        }`}
                    >
                      <img
                        src={image}
                        alt={`${product.name} ${index + 1}`}
                        className="w-full h-full object-contain rounded-md"
                      />
                    </button>
                  </SwiperSlide>
                ))}
              </Swiper>
            )}
          </motion.div>

          {/* Product Info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="space-y-6"
          >
            {/* Badges */}
            <div className="flex space-x-2">
              {product.isNew && (
                <span className="bg-green-100 text-green-800 text-sm font-medium px-3 py-1 rounded-full">
                  New
                </span>
              )}
              {product.isOnSale && (
                <span className="bg-red-100 text-red-800 text-sm font-medium px-3 py-1 rounded-full">
                  Sale
                </span>
              )}
              {isActuallyOutOfStock && (
                <span className="bg-gray-100 text-gray-800 text-sm font-medium px-3 py-1 rounded-full">
                  Out of Stock
                </span>
              )}
            </div>

            {/* Title */}
            <h1 className="text-3xl lg:text-4xl font-chilanka font-normal text-gray-900">
              {product.name}
            </h1>

            {/* Rating */}
            <div className="flex items-center space-x-2">
              <div className="flex items-center">
                {renderStars(product.rating)}
              </div>
              <span className="text-sm text-gray-500">
                {product.rating} ({product.reviews} reviews)
              </span>
            </div>

            {/* Price */}
            <div className="flex items-center space-x-4">
              <span className="text-3xl font-bold text-price-500">{formatPrice(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-xl text-gray-500 line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
            </div>

            {/* Description */}
            <p className="text-gray-600 leading-relaxed">
              {product.description}
            </p>

            {/* Size Selection */}
            {product.sizes && product.sizes.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  Size <span className="text-red-500">*</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const qty = product.size_stock?.[size] ?? 0
                    const isOut = qty === 0
                    const isSelected = selectedSize === size

                    return (
                      <button
                        key={size}
                        disabled={isOut}
                        onClick={() => !isOut && setSelectedSize(size)}
                        className={`
                          relative px-4 py-2 rounded-md border text-sm font-medium transition-all
                          ${isOut
                            ? 'border-gray-200 text-gray-300 cursor-not-allowed bg-gray-50'
                            : 'border-gray-300 text-gray-800 hover:border-primary-500 cursor-pointer'
                          }
                          ${isSelected && !isOut ? 'border-primary-500 bg-primary-500 text-white' : ''}
                        `}
                      >
                        {size}
                        {isOut && (
                          <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <span className="w-full border-t border-gray-300 absolute rotate-[-20deg]" />
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
                {!selectedSize && (
                  <p className="text-sm text-red-500 mt-2">Please select a size</p>
                )}
              </div>
            )}

            {/* {/* Color Selection */}
            {/* {product.colors && product.colors.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Color</h3>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-3 py-2 min-w-[50px] text-center border rounded-md transition-colors ${selectedColor === color
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-300 hover:border-primary-500'
                        }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )} */}

            {/* Quantity */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Quantity</h3>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center font-medium">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-2 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex space-x-4">
              <button
                onClick={handleAddToCart}
                disabled={isActuallyOutOfStock || (product.sizes && product.sizes.length > 0 && !selectedSize)}
                className={`flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center   gap-2 ${product.sizes && product.sizes.length > 0 && !selectedSize ? 'opacity-50' : ''
                  }`}
              >
                <ShoppingCart className="w-5 h-5 " />
                <span className="font-medium ">Add to Cart</span>
              </button>
              <button
                onClick={handleWishlistToggle}
                className={`px-6 py-3 rounded-md border transition-colors ${inWishlist
                  ? 'bg-accent-500 text-white border-accent-500'
                  : 'border-gray-300 text-gray-600 hover:bg-accent-500 hover:text-white hover:border-accent-500'
                  }`}
              >
                <Heart className="w-5 h-5" />
              </button>
            </div>

            {/* Tags */}
            {product.tags && product.tags.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {product.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>

        <RelatedProducts product={product} />
      </div>
    </motion.div>
  )
}

export default ProductDetail
