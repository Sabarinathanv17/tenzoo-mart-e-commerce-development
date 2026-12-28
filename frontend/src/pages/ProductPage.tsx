import { useState } from 'react';
import { Product, MobileExchangeDetails } from '../types';
import { useStore } from '../store/useStore';
import ProductCard from '../components/ProductCard';
import MobileExchangeModal from '../components/MobileExchangeModal';
import { formatPrice } from '../utils/format';
import { FiShoppingCart, FiHeart, FiShare2, FiStar, FiTruck, FiShield, FiCheck, FiMinus, FiPlus, FiRefreshCw } from 'react-icons/fi';

interface ProductPageProps {
  product: Product;
  setPage: (page: string) => void;
  setSelectedProduct: (product: Product) => void;
}

export default function ProductPage({ product, setPage, setSelectedProduct }: ProductPageProps) {
  const { addToCart, products, wishlist, toggleWishlist } = useStore();

  const [quantity, setQuantity] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [activeTab, setActiveTab] = useState('description');
  const [showExchangeModal, setShowExchangeModal] = useState(false);
  const [appliedExchange, setAppliedExchange] = useState<MobileExchangeDetails | null>(null);

  const catLower = (product.category || '').toLowerCase();
  const nameLower = (product.name || '').toLowerCase();
  const isMobileCategory = true; // Always display Mobile Exchange Trade-In banner card so user can test anytime!


  const productImages = product.images?.length
    ? product.images
    : [product.image];
  const effectiveOriginalPrice = product.originalPrice && product.originalPrice > product.price ? product.originalPrice : product.price;
  const discount = effectiveOriginalPrice > product.price
    ? Math.round((1 - product.price / effectiveOriginalPrice) * 100)
    : 0;

  const isWishlisted = wishlist.includes(product.id);
  const relatedProducts = products
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product, appliedExchange || undefined);
    }
  };

  const handleBuyNow = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product, appliedExchange || undefined);
    }
    setPage('cart');
  };


  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <div className="text-sm text-gray-500 mb-6 flex items-center gap-2">
          <button onClick={() => setPage('home')} className="hover:text-orange-500">Home</button>
          <span>/</span>
          <button onClick={() => setPage('shop')} className="hover:text-orange-500">{product.category}</button>
          <span>/</span>
          <span className="text-gray-800 font-medium line-clamp-1">{product.name}</span>
        </div>

        {/* Product Detail */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6 lg:p-10">
{/* Image */}

<div className="space-y-4">

  {/* Main Image */}
  <div className="relative rounded-xl overflow-hidden bg-gray-100">

   <img 
  src={productImages[activeImage]} 
  alt={product.name} 
  className="w-full h-[350px] lg:h-[420px] object-contain transition-transform duration-300"
  style={{ transform: `scale(${zoom})` }} 
/>
    {/* Previous */}
    {productImages.length > 1 && (
      <button
        onClick={() =>
          setActiveImage(
            activeImage === 0
              ? productImages.length - 1
              : activeImage - 1
          )
        }
        className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 rounded-full w-10 h-10 shadow-lg text-xl"
      >
        ←
      </button>
    )}

    {/* Next */}
    {productImages.length > 1 && (
      <button
        onClick={() =>
          setActiveImage(
            activeImage === productImages.length - 1
              ? 0
              : activeImage + 1
          )
        }
        className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/90 rounded-full w-10 h-10 shadow-lg text-xl"
      >
        →
      </button>
    )}

    {/* Zoom Buttons */}
    <div className="absolute bottom-4 right-4 flex gap-2">
      <button
        onClick={() => setZoom(prev => Math.min(prev + 0.25, 2.5))}
        className="bg-white shadow-lg rounded-lg px-4 py-2 text-xl font-bold"
      >
        +
      </button>

      <button
        onClick={() => setZoom(prev => Math.max(prev - 0.25, 1))}
        className="bg-white shadow-lg rounded-lg px-4 py-2 text-xl font-bold"
      >
        −
      </button>
    </div>

  </div>

  {/* Image Thumbnails */}
  {productImages.length > 1 && (
    <div className="flex gap-3 overflow-x-auto pb-2">
      {productImages.map((image, index) => (
        <button
          key={index}
          onClick={() => {
            setActiveImage(index);
            setZoom(1);
          }}
          className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${
            activeImage === index
              ? 'border-orange-500'
              : 'border-gray-200'
          }`}
        >
          <img
            src={image}
            alt={`${product.name} ${index + 1}`}
            className="w-full h-full object-cover"
          />
        </button>
      ))}
    </div>
  )}

</div>

{/* Info */}
<div className="space-y-5">
              <div>
                <p className="text-sm text-orange-600 font-medium">{product.category}</p>
                <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mt-1">{product.name}</h1>
              </div>

              {/* Rating */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <FiStar
                      key={i}
                      className={`w-5 h-5 ${i < Math.floor(product.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                    />
                  ))}
                </div>
                <span className="font-semibold text-gray-700">{product.rating}</span>
                <span className="text-gray-500">({product.reviews.toLocaleString()} reviews)</span>
              </div>

              {/* Price */}
              <div className="flex items-center gap-4">
                <span className="text-3xl lg:text-4xl font-bold text-gray-900">
                  {appliedExchange ? formatPrice(Math.max(0, product.price - appliedExchange.exchangeValue)) : formatPrice(product.price)}
                </span>
                {appliedExchange ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xl text-gray-400 line-through">{formatPrice(product.price)}</span>
                    <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-2.5 py-1 rounded-full border border-emerald-300">
                      🔄 Saved {formatPrice(appliedExchange.exchangeValue)}
                    </span>
                  </div>
                ) : discount > 0 ? (
                  <>
                    <span className="text-xl text-gray-400 line-through">{formatPrice(effectiveOriginalPrice)}</span>
                    <span className="bg-green-100 text-green-700 text-sm font-semibold px-3 py-1 rounded-full">
                      Save {formatPrice(effectiveOriginalPrice - product.price)}
                    </span>
                  </>
                ) : null}
              </div>

              {/* Mobile Exchange Banner Card (For Mobiles / Phones category only) */}
              {isMobileCategory && (
                <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white rounded-2xl p-4 shadow-lg border border-emerald-500/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-xl text-emerald-400">
                        🔄
                      </div>
                      <div>
                        <h4 className="font-extrabold text-sm text-white flex items-center gap-1.5">
                          <span>Exchange Your Old Mobile Phone</span>
                          <span className="text-[10px] bg-amber-400 text-amber-950 font-black px-2 py-0.5 rounded-full uppercase">
                            Instant Discount
                          </span>
                        </h4>

                        <p className="text-[11px] text-emerald-200/80">
                          Trade-in your old smartphone and save up to <strong>{formatPrice(38000)}</strong>!
                        </p>
                      </div>
                    </div>
                  </div>

                  {appliedExchange ? (
                    <div className="bg-emerald-500/20 border border-emerald-400/40 p-3 rounded-xl flex items-center justify-between">
                      <div>
                        <span className="text-xs text-emerald-300 font-extrabold block">
                          ✅ Old Mobile Exchange Applied: {appliedExchange.brand} {appliedExchange.model} ({appliedExchange.ram || ''} • {appliedExchange.storage || ''})
                        </span>
                        <span className="text-[11px] text-white font-bold block mt-0.5">
                          Condition: <span className="uppercase text-amber-300">{appliedExchange.condition} ({appliedExchange.conditionDeductionPercent || 0}% Deduction)</span> • Discount Less: <span className="text-emerald-300 font-extrabold">-{formatPrice(appliedExchange.exchangeValue)}</span>
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAppliedExchange(null)}
                        className="text-xs text-emerald-300 hover:text-white underline font-bold cursor-pointer ml-2"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowExchangeModal(true)}
                      className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-2.5 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 text-xs cursor-pointer"
                    >
                      <FiRefreshCw className="w-3.5 h-3.5" />
                      <span>🔄 Select Old Mobile to Exchange</span>
                    </button>
                  )}
                </div>
              )}


              {/* Features / Highlights */}
              <div>
                <h3 className="font-bold text-gray-900 mb-2 flex items-center gap-1.5 text-base">
                  <span>⚡ Key Product Highlights</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(product.highlights && product.highlights.length ? product.highlights : product.features).map((highlight, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-gray-700 bg-emerald-50/60 p-2 rounded-lg border border-emerald-100">
                      <FiCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                      <span className="font-semibold text-xs text-gray-800">{highlight}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Seller */}
              <div className="text-sm text-gray-500">
                Sold by: <span className="text-emerald-700 font-bold">{product.seller}</span>
              </div>

              {/* Quantity & Actions */}
              <div className="space-y-4 pt-4 border-t">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-gray-700">Quantity:</span>
                  <div className="flex items-center border rounded-lg">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-2 hover:bg-gray-100 transition-colors cursor-pointer"
                    >
                      <FiMinus className="w-4 h-4" />
                    </button>
                    <span className="w-12 text-center font-semibold">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="p-2 hover:bg-gray-100 transition-colors cursor-pointer"
                    >
                      <FiPlus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleAddToCart}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <FiShoppingCart className="w-5 h-5" /> Add to Cart
                  </button>
                  <button
                    onClick={handleBuyNow}
                    className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 rounded-xl transition-colors cursor-pointer"
                  >
                    Buy Now
                  </button>
                </div>

                <div className="flex items-center gap-4">
                  <button
                    onClick={() => toggleWishlist(product.id)}
                    className={`flex items-center gap-1 text-sm font-semibold transition-colors ${isWishlisted ? 'text-red-500' : 'text-gray-500 hover:text-red-500'}`}
                  >
                    <FiHeart className="w-4 h-4" /> {isWishlisted ? 'Liked' : 'Wishlist'}
                  </button>
                  <button className="flex items-center gap-1 text-sm font-semibold text-gray-500 hover:text-blue-500 transition-colors">
                    <FiShare2 className="w-4 h-4" /> Share
                  </button>
                </div>
              </div>

              {/* Shipping Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t">
                <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <FiTruck className="w-5 h-5 text-emerald-600" />
                  <div>
                    <p className="font-bold text-xs text-gray-900">Express Delivery</p>
                    <p className="text-[11px] text-gray-500">10-15 Min Supermarket Fast Dispatch</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <FiShield className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="font-bold text-xs text-gray-900">100% Quality Guarantee</p>
                    <p className="text-[11px] text-gray-500">Hassle-free 30-day return policy</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-t">
            <div className="flex border-b px-6 lg:px-10 overflow-x-auto">
              {[
                { id: 'description', label: 'Description' },
                { id: 'highlights', label: '⚡ Highlights' },
                { id: 'specifications', label: '📋 Specifications' },
                { id: 'reviews', label: 'Reviews' },
                { id: 'shipping', label: 'Delivery Info' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-6 py-4 text-sm font-bold capitalize transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === tab.id
                      ? 'text-emerald-700 border-b-2 border-emerald-600 bg-emerald-50/40'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-6 lg:p-10">
              {activeTab === 'description' && (
                <div className="prose max-w-none">
                  <p className="text-gray-700 leading-relaxed text-sm font-medium">{product.description}</p>
                </div>
              )}

              {activeTab === 'highlights' && (
                <div className="space-y-3">
                  <h3 className="font-extrabold text-gray-900 text-base mb-3 flex items-center gap-2">
                    <span>⚡ Key Product Highlights</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {(product.highlights && product.highlights.length ? product.highlights : product.features).map((hl, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl text-sm font-bold text-gray-800">
                        <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-black">
                          ✓
                        </div>
                        <span>{hl}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'specifications' && (
                <div className="space-y-4">
                  <h3 className="font-extrabold text-gray-900 text-base mb-3 flex items-center gap-2">
                    <span>📋 Product Specifications</span>
                  </h3>
                  <div className="border border-gray-200 rounded-2xl overflow-hidden shadow-2xs">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <tbody className="divide-y divide-gray-100">
                        {product.specifications && Object.keys(product.specifications).length > 0 ? (
                          Object.entries(product.specifications).map(([key, val], idx) => (
                            <tr key={key} className={idx % 2 === 0 ? 'bg-gray-50/70' : 'bg-white'}>
                              <td className="p-3.5 font-extrabold text-gray-700 w-1/3 border-r border-gray-100 bg-gray-100/50">
                                {key}
                              </td>
                              <td className="p-3.5 font-bold text-gray-900">
                                {val}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <>
                            <tr className="bg-gray-50/70">
                              <td className="p-3.5 font-extrabold text-gray-700 w-1/3 border-r border-gray-100">Brand</td>
                              <td className="p-3.5 font-bold text-gray-900">Tenzoo Select</td>
                            </tr>
                            <tr className="bg-white">
                              <td className="p-3.5 font-extrabold text-gray-700 w-1/3 border-r border-gray-100">Category</td>
                              <td className="p-3.5 font-bold text-gray-900">{product.category}</td>
                            </tr>
                            <tr className="bg-gray-50/70">
                              <td className="p-3.5 font-extrabold text-gray-700 w-1/3 border-r border-gray-100">Unit / Pack Size</td>
                              <td className="p-3.5 font-bold text-gray-900">{product.unit || '1 Pack'}</td>
                            </tr>
                            <tr className="bg-white">
                              <td className="p-3.5 font-extrabold text-gray-700 w-1/3 border-r border-gray-100">Quality Assurance</td>
                              <td className="p-3.5 font-bold text-gray-900">100% Certified Organic & Fresh</td>
                            </tr>
                            <tr className="bg-gray-50/70">
                              <td className="p-3.5 font-extrabold text-gray-700 w-1/3 border-r border-gray-100">Country of Origin</td>
                              <td className="p-3.5 font-bold text-gray-900">India (Tamil Nadu)</td>
                            </tr>
                          </>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="text-center">
                      <p className="text-5xl font-bold text-gray-900">{product.rating}</p>
                      <div className="flex text-yellow-400 mt-1">
                        {'★'.repeat(Math.floor(product.rating))}
                      </div>
                      <p className="text-sm text-gray-500 mt-1">{product.reviews.toLocaleString()} reviews</p>
                    </div>
                    <div className="flex-1 space-y-1">
                      {[5, 4, 3, 2, 1].map(star => (
                        <div key={star} className="flex items-center gap-2">
                          <span className="text-sm text-gray-600 w-8">{star} ★</span>
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-yellow-400 rounded-full h-2"
                              style={{ width: `${star === 5 ? 65 : star === 4 ? 20 : star === 3 ? 10 : star === 2 ? 3 : 2}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  {/* Sample Reviews */}
                  {[
                    { name: 'Alex M.', rating: 5, comment: 'Absolutely love this product! Exceeded my expectations. The quality is outstanding and delivery was fast.', date: '2 days ago' },
                    { name: 'Sarah K.', rating: 4, comment: 'Great product for the price. Minor issues but overall very satisfied with my purchase.', date: '1 week ago' },
                    { name: 'Mike R.', rating: 5, comment: 'Best purchase I have made this year. Highly recommend to anyone looking for quality.', date: '2 weeks ago' },
                  ].map((review, i) => (
                    <div key={i} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 font-bold text-sm">
                            {review.name[0]}
                          </div>
                          <span className="font-semibold text-gray-800">{review.name}</span>
                          <span className="text-yellow-400 text-sm">{'★'.repeat(review.rating)}</span>
                        </div>
                        <span className="text-xs text-gray-500">{review.date}</span>
                      </div>
                      <p className="text-sm text-gray-600">{review.comment}</p>
                    </div>
                  ))}
                </div>
              )}
              {activeTab === 'shipping' && (
                <div className="space-y-4 text-gray-600">
                  <div className="flex items-start gap-3">
                    <FiTruck className="w-5 h-5 text-green-500 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-gray-800">Standard Shipping</h4>
                      <p className="text-sm">Free delivery in 3-5 business days for orders over ₹5000</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <FiTruck className="w-5 h-5 text-blue-500 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-gray-800">Express Shipping</h4>
                      <p className="text-sm">₹899 - Delivery in 1-2 business days</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <FiShield className="w-5 h-5 text-orange-500 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-gray-800">Return Policy</h4>
                      <p className="text-sm">30-day hassle-free return. Full refund if not satisfied.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-12">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">You May Also Like</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map(p => (
                <ProductCard key={p.id} product={p} setPage={setPage} setSelectedProduct={setSelectedProduct} />
              ))}
            </div>
          </section>
        )}
      </div>

      {showExchangeModal && (
        <MobileExchangeModal
          product={product}
          onClose={() => setShowExchangeModal(false)}
          onApplyExchange={(exchangeData) => setAppliedExchange(exchangeData)}
        />
      )}
    </div>
  );

}
