import ProductCard from '@/features/products/components/ProductCard'
import { useProducts } from '@/features/products/hooks/useProductsSupabase'
import { getRelatedProducts, getRelatedTitle } from '@/features/products/lib/relatedProducts'
import { Product } from '@/types'

const RelatedProducts = ({ product }: { product: Product }) => {
  const { storeProducts } = useProducts()
  const related = getRelatedProducts(product, storeProducts)

  if (related.length === 0) return null

  return (
    <div className="mt-16">
      <h2 className="text-3xl lg:text-4xl font-chilanka font-normal text-gray-900 mb-8">
        {getRelatedTitle(product)}
      </h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {related.map(item => (
          <ProductCard key={item.id} product={item} />
        ))}
      </div>
    </div>
  )
}

export default RelatedProducts
