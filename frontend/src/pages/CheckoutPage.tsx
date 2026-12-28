import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Address } from '../types';
import { formatPrice } from '../utils/format';
import { FiCreditCard, FiCheck, FiLock, FiTruck, FiShield, FiArrowRight } from 'react-icons/fi';
import TamilNaduAddressPicker from '../components/TamilNaduAddressPicker';
import { TAMIL_NADU_STATE, DEFAULT_COUNTRY } from '../data/tamilnaduLocations';

interface CheckoutPageProps {
  setPage: (page: string) => void;
}

export default function CheckoutPage({ setPage }: CheckoutPageProps) {
  const { cart, getCartTotal, currentUser, createOrder, validateRedeemCode, markRedeemCodeAsUsed } = useStore();
  const [step, setStep] = useState(1);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<RedeemCode | null>(null);
  const [couponDiscount, setCouponDiscount] = useState(0);

  const [address, setAddress] = useState<Address>(
    currentUser?.address || {
      street: '',
      city: 'Chennai',
      state: TAMIL_NADU_STATE,
      zipCode: '600001',
      country: DEFAULT_COUNTRY
    }
  );

  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [deliverySpeed, setDeliverySpeed] = useState<'superfast' | 'express' | 'standard'>('superfast');
  const [cardDetails, setCardDetails] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: ''
  });

  const subtotal = getCartTotal();
  const shippingFee = deliverySpeed === 'superfast'
    ? 500
    : deliverySpeed === 'express'
    ? 200
    : 0;
  const tax = subtotal * 0.05;
  const rawTotal = subtotal + shippingFee + tax;
  const total = Math.max(0, rawTotal - couponDiscount);

  const handlePlaceOrder = () => {
    const order = createOrder(address, paymentMethod, deliverySpeed, total);

    if (order) {
      if (appliedCoupon && currentUser) {
        markRedeemCodeAsUsed(appliedCoupon.id, currentUser.id);
      }
      setOrderId(order.id);
      setOrderPlaced(true);
    }
  };



  if (!currentUser) {
    setPage('login');
    return null;
  }

  if (cart.length === 0 && !orderPlaced) {
    setPage('cart');
    return null;
  }

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 max-w-lg w-full text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <FiCheck className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Order Placed Successfully!</h1>
          <p className="text-gray-500 mb-6">Thank you for shopping with Tenzoo Mart</p>
          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <p className="text-sm text-gray-500">Order ID</p>
            <p className="text-xl font-bold text-emerald-600">{orderId}</p>
          </div>
          <p className="text-sm text-gray-500 mb-6">
            A confirmation email has been sent to <strong>{currentUser.email}</strong>.
            You can track your order in the "My Orders" section.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setPage('orders')}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl transition-colors"
            >
              Track Order
            </button>
            <button
              onClick={() => setPage('home')}
              className="flex-1 border-2 border-gray-200 hover:border-gray-300 text-gray-700 font-semibold py-3 rounded-xl transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2">
            <span>Tenzoo Mart Checkout</span>
            <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-full">
              🌴 Tamil Nadu Direct
            </span>
          </h1>
          <button
            onClick={() => setPage('cart')}
            className="text-sm text-emerald-600 hover:text-emerald-700 font-semibold"
          >
            ← Return to Cart
          </button>
        </div>

        {/* Steps */}
        <div className="flex items-center justify-center mb-8 gap-2">
          {['Shipping', 'Payment', 'Review'].map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                step > i + 1 ? 'bg-emerald-600 text-white' :
                step === i + 1 ? 'bg-emerald-600 text-white ring-4 ring-emerald-100' : 'bg-gray-200 text-gray-500'
              }`}>
                {step > i + 1 ? <FiCheck /> : i + 1}
              </div>
              <span className={`text-sm font-semibold hidden sm:inline ${step === i + 1 ? 'text-emerald-700' : 'text-gray-500'}`}>{s}</span>
              {i < 2 && <div className={`w-12 sm:w-20 h-0.5 ${step > i + 1 ? 'bg-emerald-600' : 'bg-gray-200'}`} />}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {/* Step 1: Shipping */}
            {step === 1 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-4 pb-3 border-b">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                      <FiTruck className="text-emerald-600" /> Tamil Nadu Delivery Address
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Deliver to: <strong>{currentUser.name}</strong> ({currentUser.phone || '+91 Contact on Delivery'})
                    </p>
                  </div>
                  <span className="text-xs bg-emerald-50 text-emerald-700 font-bold px-2.5 py-1 rounded-lg border border-emerald-200">
                    ⚡ 10-Min Fast Lane
                  </span>
                </div>

                {/* Tamil Nadu Specialized Address Picker */}
                <TamilNaduAddressPicker
                  value={address}
                  onChange={(updated) => setAddress(updated)}
                  theme="emerald"
                />

                {/* Delivery Speed Selection */}
                <div className="mt-6 pt-6 border-t border-gray-100">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                      <span>🚀 Select Delivery Speed / Mode</span>
                      <span className="text-[10px] bg-amber-100 text-amber-800 font-extrabold px-2 py-0.5 rounded-full uppercase">
                        Live Dispatch
                      </span>
                    </label>
                    <span className="text-xs text-emerald-700 font-semibold">Priority Delivery Hub Active</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {/* Superfast 10-Min */}
                    <div
                      onClick={() => setDeliverySpeed('superfast')}
                      className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        deliverySpeed === 'superfast'
                          ? 'border-amber-500 bg-amber-50/60 ring-2 ring-amber-500/20 shadow-md'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-black text-amber-800 bg-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                          ⚡ 10-15 Mins
                        </span>
                        <span className="text-xs font-extrabold text-amber-900 bg-amber-100 px-2 py-0.5 rounded-md border border-amber-300">
                          ₹500
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-gray-900">⚡ Superfast Delivery</h4>
                      <p className="text-[11px] text-gray-500 mt-1 leading-tight">
                        Dedicated priority delivery boy assigned instantly. Ideal for urgent express deliveries.
                      </p>
                    </div>

                    {/* Express 30-Min */}
                    <div
                      onClick={() => setDeliverySpeed('express')}
                      className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        deliverySpeed === 'express'
                          ? 'border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-500/20 shadow-md'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-black text-emerald-800 bg-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                          🚚 30-45 Mins
                        </span>
                        <span className="text-xs font-extrabold text-emerald-900 bg-emerald-100 px-2 py-0.5 rounded-md border border-emerald-300">
                          ₹200
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-gray-900">🚚 Express Delivery</h4>
                      <p className="text-[11px] text-gray-500 mt-1 leading-tight">
                        Fast supermarket dispatch within 30-45 mins. Dedicated delivery slot.
                      </p>
                    </div>

                    {/* Standard Fast */}
                    <div
                      onClick={() => setDeliverySpeed('standard')}
                      className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        deliverySpeed === 'standard'
                          ? 'border-blue-500 bg-blue-50/60 ring-2 ring-blue-500/20 shadow-md'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-black text-blue-800 bg-blue-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                          🛵 60-90 Mins
                        </span>
                        <span className="text-xs font-extrabold text-blue-900 bg-blue-100 px-2 py-0.5 rounded-md border border-blue-300">
                          FREE
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-gray-900">🛵 Standard Fast</h4>
                      <p className="text-[11px] text-gray-500 mt-1 leading-tight">
                        Standard slot delivery within 1 to 1.5 hours. Zero extra fee.
                      </p>
                    </div>

                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (address.street.trim() && address.city && address.zipCode) {
                      setStep(2);
                    } else {
                      alert('Please fill in your Street Address / Door No.');
                    }
                  }}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl mt-6 transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2"
                >
                  <span>Proceed to Payment</span>
                  <FiArrowRight className="w-4 h-4" />
                </button>

              </div>
            )}


            {/* Step 2: Payment */}
            {step === 2 && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">💳 Payment Method</h2>
                <div className="space-y-3 mb-6">
                  {[
                    { value: 'credit_card', label: '💳 Credit / Debit Card' },
                    { value: 'paypal', label: '🅿️ PayPal' },
                    { value: 'apple_pay', label: '🍎 Apple Pay' },
                    { value: 'cod', label: '💵 Cash on Delivery' },
                  ].map(method => (
                    <label
                      key={method.value}
                      className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition-all ${
                        paymentMethod === method.value ? 'border-orange-500 bg-orange-50' : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={method.value}
                        checked={paymentMethod === method.value}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="text-orange-500 focus:ring-orange-500"
                      />
                      <span className="font-medium">{method.label}</span>
                    </label>
                  ))}
                </div>

                {paymentMethod === 'credit_card' && (
                  <div className="space-y-4 border-t pt-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Card Number</label>
                      <input
                        type="text" value={cardDetails.number}
                        onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value })}
                        placeholder="1234 5678 9012 3456"
                        maxLength={19}
                        className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Cardholder Name</label>
                      <input
                        type="text" value={cardDetails.name}
                        onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
                        placeholder="John Doe"
                        className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
                        <input
                          type="text" value={cardDetails.expiry}
                          onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                          placeholder="MM/YY"
                          maxLength={5}
                          className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">CVV</label>
                        <input
                          type="password" value={cardDetails.cvv}
                          onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                          placeholder="***"
                          maxLength={4}
                          className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => setStep(1)}
                    className="flex-1 border-2 border-gray-200 text-gray-700 font-semibold py-3 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    Back
                  </button>
                  <button
                    onClick={() => setStep(3)}
                    className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl transition-colors"
                  >
                    Review Order
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Review */}
            {step === 3 && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">📋 Review Your Order</h2>

                {/* Shipping Summary */}
                <div className="border rounded-lg p-4 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-gray-800">Shipping Address</h3>
                    <button onClick={() => setStep(1)} className="text-sm text-orange-500 hover:text-orange-600">Edit</button>
                  </div>
                  <p className="text-sm text-gray-600">{currentUser.name}</p>
                  <p className="text-sm text-gray-600">{address.street}</p>
                  <p className="text-sm text-gray-600">{address.city}, {address.state} {address.zipCode}</p>
                  <p className="text-sm text-gray-600">{address.country}</p>
                </div>

                {/* Payment Summary */}
                <div className="border rounded-lg p-4 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-gray-800">Payment Method</h3>
                    <button onClick={() => setStep(2)} className="text-sm text-orange-500 hover:text-orange-600">Edit</button>
                  </div>
                  <p className="text-sm text-gray-600">
                    {paymentMethod === 'credit_card' ? '💳 Credit Card' :
                     paymentMethod === 'paypal' ? '🅿️ PayPal' :
                     paymentMethod === 'apple_pay' ? '🍎 Apple Pay' : '💵 Cash on Delivery'}
                  </p>
                </div>

                {/* Items */}
                <div className="border rounded-lg p-4 mb-6">
                  <h3 className="font-medium text-gray-800 mb-3">Items ({cart.length})</h3>
                  <div className="space-y-3">
                    {cart.map(item => (
                      <div key={item.product.id} className="flex items-center gap-3">
                        <img src={item.product.image} alt="" className="w-12 h-12 object-cover rounded" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-800 truncate">{item.product.name}</p>
                          <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                          {item.exchangeDetails && (
                            <p className="text-[11px] font-bold text-emerald-700 mt-0.5">
                              🔄 Trade-in: {item.exchangeDetails.brand} {item.exchangeDetails.model} (-{formatPrice(item.exchangeDetails.exchangeValue)})
                            </p>
                          )}
                        </div>

                        <p className="font-medium text-sm">{formatPrice(item.product.price * item.quantity)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setStep(2)}
                    className="flex-1 border-2 border-gray-200 text-gray-700 font-semibold py-3 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    Back
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
                  >
                    <FiLock className="w-4 h-4" /> Place Order - {formatPrice(total)}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div>
            <div className="bg-white rounded-xl shadow-sm p-5 sticky top-24">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <FiCreditCard className="text-orange-500" /> Order Summary
              </h3>
              <div className="space-y-3 text-sm">
                {cart.map(item => (
                  <div key={item.product.id} className="flex justify-between">
                    <span className="text-gray-600 truncate mr-2">{item.product.name} x{item.quantity}</span>
                    <span className="font-medium flex-shrink-0">{formatPrice(item.product.price * item.quantity)}</span>
                  </div>
                ))}
                <hr />
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Delivery Fee</span>
                  <span className={shippingFee === 0 ? 'text-green-600 font-medium' : 'font-medium'}>
                    {shippingFee === 0 ? 'FREE' : formatPrice(shippingFee)}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-600">Tax (GST)</span>
                  <span className="font-medium">{formatPrice(tax)}</span>
                </div>

                {couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-bold bg-emerald-50 p-2 rounded-lg border border-emerald-200">
                    <span className="flex items-center gap-1">
                      <span>🎟️ Voucher Discount</span>
                    </span>
                    <span>-{formatPrice(couponDiscount)}</span>
                  </div>
                )}
                <hr />

                {/* Redeem Code Input Box */}
                <div className="pt-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <span>🎟️ Have a Redeem Code?</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="e.g. WELCOME100"
                      className="flex-1 bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-xs font-mono font-bold uppercase tracking-wider focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-hidden"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!couponInput.trim()) return;
                        const res = validateRedeemCode(couponInput, subtotal);
                        if (res.valid) {
                          setAppliedCoupon(res.redeemCode || null);
                          setCouponDiscount(res.discount);
                          toast.success(res.message);
                        } else {
                          toast.error(res.message);
                        }
                      }}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                  {appliedCoupon && (
                    <div className="mt-2 p-2 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-between text-xs text-emerald-800 font-bold">
                      <span>🎟️ Code "{appliedCoupon.code}" (Saved ₹{couponDiscount})</span>
                      <button
                        type="button"
                        onClick={() => {
                          setAppliedCoupon(null);
                          setCouponDiscount(0);
                          setCouponInput('');
                          toast('Code removed', { icon: '🗑️' });
                        }}
                        className="text-emerald-900 underline text-[10px]"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                <hr />
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-orange-600">{formatPrice(total)}</span>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
