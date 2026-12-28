import { useState } from 'react';
import { useStore } from '../store/useStore';
import { formatPrice } from '../utils/format';
import { RedeemCode } from '../types';
import { FiTrash2, FiMinus, FiPlus, FiShoppingBag, FiArrowLeft, FiTag, FiCheck, FiX } from 'react-icons/fi';
import { toast } from 'react-hot-toast';

interface CartPageProps {
  setPage: (page: string) => void;
}

export default function CartPage({ setPage }: CartPageProps) {
  const { cart, removeFromCart, updateCartQuantity, getCartTotal, currentUser, validateRedeemCode } = useStore();
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<RedeemCode | null>(null);
  const [couponDiscount, setCouponDiscount] = useState(0);

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-8xl mb-4">🛒</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Your cart is empty</h2>
          <p className="text-gray-500 mb-6">Looks like you haven't added anything to your cart yet.</p>
          <button
            onClick={() => setPage('shop')}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-8 py-3 rounded-lg transition-colors inline-flex items-center gap-2"
          >
            <FiShoppingBag /> Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  const subtotal = getCartTotal();
  const tax = subtotal * 0.05;
  const rawTotal = subtotal + tax;
  const total = Math.max(0, rawTotal - couponDiscount);

  const handleApplyCoupon = () => {
    if (!couponInput.trim()) {
      toast.error('Please enter a redeem code');
      return;
    }
    const res = validateRedeemCode(couponInput, subtotal);
    if (res.valid) {
      setAppliedCoupon(res.redeemCode || null);
      setCouponDiscount(res.discount);
      toast.success(res.message);
    } else {
      toast.error(res.message);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponDiscount(0);
    setCouponInput('');
    toast('Coupon removed', { icon: '🗑️' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <button
          onClick={() => setPage('shop')}
          className="flex items-center gap-1 text-gray-600 hover:text-emerald-600 mb-6 text-sm font-semibold"
        >
          <FiArrowLeft /> Continue Shopping
        </button>

        <h1 className="text-2xl font-bold text-gray-800 mb-6">
          Shopping Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)} items)
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map(item => (
              <div key={item.product.id} className="bg-white rounded-xl shadow-sm p-4 flex gap-4">
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="w-24 h-24 sm:w-32 sm:h-32 object-cover rounded-lg flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-gray-500 uppercase">{item.product.category}</p>
                      <h3 className="font-semibold text-gray-800 line-clamp-1">{item.product.name}</h3>
                      <p className="text-xs text-gray-500 mt-0.5">Sold by: {item.product.seller}</p>
                      {item.exchangeDetails && (
                        <div className="mt-1.5 inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 text-[11px] font-extrabold px-2.5 py-1 rounded-lg border border-emerald-200">
                          <span>🔄 Mobile Exchange: {item.exchangeDetails.brand} {item.exchangeDetails.model} (-{formatPrice(item.exchangeDetails.exchangeValue)})</span>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => removeFromCart(item.product.id)}
                      className="text-red-400 hover:text-red-600 p-1 transition-colors flex-shrink-0 cursor-pointer"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border rounded-lg">
                      <button
                        onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                        className="p-1.5 hover:bg-gray-100 cursor-pointer"
                      >
                        <FiMinus className="w-3 h-3" />
                      </button>
                      <span className="w-10 text-center text-sm font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                        className="p-1.5 hover:bg-gray-100 cursor-pointer"
                      >
                        <FiPlus className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900">{formatPrice(item.product.price * item.quantity)}</p>
                      {item.quantity > 1 && (
                        <p className="text-xs text-gray-500">{formatPrice(item.product.price)} each</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="space-y-4">
            {/* Coupon */}
            <div className="bg-white rounded-xl shadow-sm p-5 border border-emerald-100">
              <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                <FiTag className="text-emerald-600" /> Apply Store Redeem Code
              </h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="e.g. WELCOME100, TN200"
                  className="flex-1 border rounded-xl px-3 py-2 text-xs font-mono font-bold uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {appliedCoupon && (
                <div className="mt-3 p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs text-emerald-800 font-bold">
                  <span>🎟️ Code "{appliedCoupon.code}" (Save ₹{couponDiscount})</span>
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="text-emerald-950 underline text-[11px] font-bold"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            {/* Summary */}
            <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
              <h3 className="font-bold text-gray-900 mb-4">Cart Order Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax (5% GST)</span>
                  <span className="font-semibold">{formatPrice(tax)}</span>
                </div>
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-bold bg-emerald-50 p-2 rounded-lg border border-emerald-200">
                    <span>🎟️ Voucher Discount</span>
                    <span>-{formatPrice(couponDiscount)}</span>
                  </div>
                )}
                <hr />
                <div className="flex justify-between text-lg font-black text-gray-900">
                  <span>Total Amount</span>
                  <span className="text-emerald-600">{formatPrice(total)}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  if (!currentUser) {
                    setPage('login');
                  } else {
                    setPage('checkout');
                  }
                }}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl mt-5 transition-all shadow-lg shadow-emerald-600/20 text-base cursor-pointer"
              >
                Proceed to Checkout ({formatPrice(total)})
              </button>

              <p className="text-xs text-gray-500 text-center mt-3">
                🔒 Delivery fee selected on next step (Standard FREE)
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

