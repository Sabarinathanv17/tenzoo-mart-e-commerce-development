import { Product } from '../types';
import { useStore } from '../store/useStore';
import { FiStar, FiHeart, FiPlus, FiMinus, FiClock } from 'react-icons/fi';
import { formatPrice } from '../utils/format';

interface ProductCardProps {
  product: Product;
  setPage: (page: string) => void;
  setSelectedProduct: (product: Product) => void;
}

export default function ProductCard({ product, setPage, setSelectedProduct }: ProductCardProps) {
  const {
    addToCart,
    updateCartQuantity,
    getItemQuantityInCart,
    toggleWishlist,
    isWishlisted
  } = useStore();

  const inWishlist = isWishlisted(product.id);
  const cartQty = getItemQuantityInCart(product.id);

  const effectiveOriginalPrice = product.originalPrice && product.originalPrice > product.price
    ? product.originalPrice
    : Math.round(product.price * 1.25);

  const discountPercent = effectiveOriginalPrice > product.price
    ? Math.round(((effectiveOriginalPrice - product.price) / effectiveOriginalPrice) * 100)
    : 15;

  const handleClick = () => {
    setSelectedProduct(product);
    setPage('product');
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group border border-gray-100 flex flex-col justify-between relative">
      {/* Top Media Area */}
      <div className="relative overflow-hidden cursor-pointer bg-slate-50 aspect-square flex items-center justify-center p-3" onClick={handleClick}>
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Discount Badge */}
        {discountPercent > 0 && (
          <span className="absolute top-2.5 left-2.5 bg-emerald-600 text-white text-[11px] font-extrabold px-2 py-0.5 rounded-md shadow-sm">
            {discountPercent}% OFF
          </span>
        )}

        {(product.category === 'Phones' || product.category === 'Mobiles' || product.name.toLowerCase().includes('iphone') || product.name.toLowerCase().includes('galaxy') || product.name.toLowerCase().includes('pixel')) && (
          <span className="absolute bottom-2.5 left-2.5 bg-slate-900/90 text-emerald-400 text-[10px] font-black px-2 py-0.5 rounded-md backdrop-blur-xs border border-emerald-500/30 flex items-center gap-1 shadow-md">
            🔄 Exchange Avail.
          </span>
        )}


        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-sm ${
            inWishlist
              ? 'bg-red-50 text-red-500'
              : 'bg-white/90 text-gray-400 hover:text-red-500 hover:bg-white'
          }`}
          title={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <FiHeart className={`w-4 h-4 ${inWishlist ? 'fill-current' : ''}`} />
        </button>

        {/* Delivery Time Pill */}
        <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-xs text-white text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
          <FiClock className="w-3 h-3 text-amber-300" />
          <span>15 MINS</span>
        </div>
      </div>

      {/* Details Body */}
      <div className="p-3.5 flex flex-col flex-1 justify-between">
        <div>
          {/* Category & Unit */}
          <div className="flex items-center justify-between text-[11px] text-gray-500 mb-1">
            <span className="uppercase tracking-wider font-semibold text-emerald-700">
              {product.category_name || product.category}
            </span>
            <span className="font-medium text-gray-400">
              {product.unit || '1 unit'}
            </span>
          </div>

          {/* Title */}
          <h3
            className="font-bold text-gray-800 text-sm line-clamp-2 cursor-pointer hover:text-emerald-700 transition-colors leading-snug min-h-[2.5rem]"
            onClick={handleClick}
            title={product.name}
          >
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1.5 mt-1.5 mb-2">
            <div className="flex items-center bg-emerald-50 text-emerald-700 text-[11px] font-bold px-1.5 py-0.5 rounded">
              <span>{product.rating || 4.8}</span>
              <FiStar className="w-3 h-3 ml-0.5 fill-emerald-600" />
            </div>
            <span className="text-[11px] text-gray-400">({product.reviews || 24})</span>
          </div>
        </div>

        {/* Price and Cart Stepper */}
        <div className="pt-2 border-t border-gray-100 flex items-center justify-between gap-2 mt-1">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-extrabold text-gray-900">
                {formatPrice(product.price)}
              </span>
              {effectiveOriginalPrice > product.price && (
                <span className="text-xs text-gray-400 line-through">
                  {formatPrice(effectiveOriginalPrice)}
                </span>
              )}
            </div>
            <span className="text-[10px] text-emerald-600 font-semibold block">
              Save {formatPrice(effectiveOriginalPrice - product.price)}
            </span>
          </div>

          {/* Instant Stepper / Add Button */}
          <div>
            {cartQty > 0 ? (
              <div className="flex items-center bg-emerald-600 text-white rounded-xl overflow-hidden shadow-sm">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    updateCartQuantity(product.id, cartQty - 1);
                  }}
                  className="px-2.5 py-1.5 hover:bg-emerald-700 active:scale-95 transition-all font-bold text-xs"
                >
                  <FiMinus className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 font-black text-xs min-w-[20px] text-center">
                  {cartQty}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    addToCart(product);
                  }}
                  className="px-2.5 py-1.5 hover:bg-emerald-700 active:scale-95 transition-all font-bold text-xs"
                >
                  <FiPlus className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  addToCart(product);
                }}
                className="bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-700 border border-emerald-300 hover:border-emerald-600 font-bold px-4 py-1.5 rounded-xl text-xs transition-all flex items-center gap-1 shadow-2xs active:scale-95 cursor-pointer"
              >
                <span>ADD</span>
                <FiPlus className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

