import { useState } from 'react';
import { useStore } from '../store/useStore';
import { formatPrice } from '../utils/format';
import { Order } from '../types';
import {
  FiPackage, FiTruck, FiCheck, FiClock, FiX,
  FiRefreshCw, FiPhone, FiMapPin, FiRepeat,
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';

interface OrdersPageProps {
  setPage: (page: string) => void;
}

const statusConfig: Record<string, { color: string; bg: string; icon: React.ComponentType<{className?: string}>; label: string }> = {
  pending: { color: 'text-amber-700', bg: 'bg-amber-100', icon: FiClock, label: 'Order Received' },
  confirmed: { color: 'text-blue-700', bg: 'bg-blue-100', icon: FiCheck, label: 'Order Confirmed' },
  processing: { color: 'text-purple-700', bg: 'bg-purple-100', icon: FiPackage, label: 'Packing in Mart' },
  accepted: { color: 'text-indigo-700', bg: 'bg-indigo-100', icon: FiTruck, label: 'Driver Assigned' },
  picked_up: { color: 'text-amber-800', bg: 'bg-amber-100', icon: FiTruck, label: 'Out for Delivery 🛵' },
  shipped: { color: 'text-purple-700', bg: 'bg-purple-100', icon: FiTruck, label: 'In Transit' },
  delivered: { color: 'text-emerald-700', bg: 'bg-emerald-100', icon: FiCheck, label: 'Delivered' },
  cancelled: { color: 'text-red-700', bg: 'bg-red-100', icon: FiX, label: 'Cancelled' },
};

export default function OrdersPage({ setPage }: OrdersPageProps) {
  const { currentUser, getOrdersByUser, refreshOrders, isOrdersLoading, addToCart } = useStore();
  const [isRefreshing, setIsRefreshing] = useState(false);

  if (!currentUser) {
    setPage('login');
    return null;
  }

  const orders = getOrdersByUser(currentUser.id).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshOrders();
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success('Live order status updated!');
    }, 500);
  };

  const handleReorder = (order: Order) => {
    order.items.forEach(item => {
      addToCart(item.product);
    });
    toast.success('All items added back to your cart!');
    setPage('cart');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 text-gray-900">
      <div className="max-w-5xl mx-auto">
        {/* Page Header with Refresh */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 bg-white p-5 rounded-2xl shadow-sm border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <FiPackage className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-gray-900">My Supermarket Orders</h1>
              <p className="text-xs text-gray-500">Live order status, express tracking & receipts</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleRefresh}
              disabled={isRefreshing || isOrdersLoading}
              className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 transition-all shadow-2xs active:scale-95 cursor-pointer"
              title="Refresh live order updates"
            >
              <FiRefreshCw className={`w-4 h-4 ${isRefreshing || isOrdersLoading ? 'animate-spin text-emerald-600' : ''}`} />
              <span>{isRefreshing || isOrdersLoading ? 'Checking...' : 'Refresh Status'}</span>
            </button>

            <button
              onClick={() => setPage('shop')}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition-colors shadow-sm"
            >
              + Order More
            </button>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-gray-200 p-8">
            <div className="w-24 h-24 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 text-5xl">
              🛒
            </div>
            <h2 className="text-2xl font-black text-gray-900 mb-2">No orders placed yet</h2>
            <p className="text-gray-500 text-sm mb-6 max-w-sm mx-auto">
              Your pantry is looking empty! Order fresh groceries, dairy, snacks, and gadgets in 15 minutes.
            </p>
            <button
              onClick={() => setPage('shop')}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-8 py-3.5 rounded-2xl transition-all shadow-md inline-flex items-center gap-2 cursor-pointer text-sm"
            >
              Explore Supermarket Aisles
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map(order => {
              const config = statusConfig[order.status] || statusConfig.confirmed;
              const StatusIcon = config.icon;
              const isOutForDelivery = order.status === 'picked_up';

              const steps = ['confirmed', 'processing', 'accepted', 'picked_up', 'delivered'];
              const currentStepIndex = steps.indexOf(order.status);

              return (
                <div
                  key={order.id}
                  className={`bg-white rounded-3xl shadow-sm border-2 overflow-hidden transition-all ${
                    isOutForDelivery ? 'border-amber-400 ring-4 ring-amber-50' : 'border-gray-200 hover:border-emerald-300'
                  }`}
                >
                  {/* Order Header */}
                  <div className="bg-gray-50/80 px-6 py-4 border-b flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-4 sm:gap-8 text-xs">
                      <div>
                        <p className="text-gray-400 uppercase tracking-wider font-bold text-[10px]">Order ID</p>
                        <p className="font-mono font-black text-gray-900 text-sm">{order.id}</p>
                      </div>
                      <div>
                        <p className="text-gray-400 uppercase tracking-wider font-bold text-[10px]">Date Placed</p>
                        <p className="font-semibold text-gray-800">
                          {new Date(order.createdAt).toLocaleDateString('en-US', {
                            month: 'short', day: 'numeric', year: 'numeric'
                          })} ({new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-400 uppercase tracking-wider font-bold text-[10px]">Total Bill</p>
                        <p className="font-black text-emerald-700 text-sm">{formatPrice(order.totalAmount)}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[11px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider ${
                        order.deliverySpeed === 'superfast'
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : order.deliverySpeed === 'express'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-blue-100 text-blue-800 border border-blue-300'
                      }`}>
                        {order.deliverySpeed === 'superfast' ? '⚡ Superfast 10-Min' : order.deliverySpeed === 'express' ? '🚚 Express 30-Min' : '🛵 Fast Standard'}
                      </span>

                      <div className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold ${config.bg} ${config.color}`}>
                        <StatusIcon className="w-4 h-4" />
                        <span>{config.label}</span>
                      </div>
                    </div>
                  </div>


                  {/* Body Content */}
                  <div className="p-6">
                    {/* Assigned Delivery Partner Card */}
                    {order.assignedDeliveryBoyName && order.status !== 'cancelled' && (
                      <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold text-xl shadow-xs">
                            🛵
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-emerald-800 font-bold uppercase tracking-wider">Your Delivery Partner</span>
                              <span className="bg-emerald-200 text-emerald-900 text-[10px] font-black px-2 py-0.5 rounded-full">
                                LIVE
                              </span>
                            </div>
                            <h4 className="font-black text-gray-900 text-sm mt-0.5">
                              {order.assignedDeliveryBoyName}
                            </h4>
                            <p className="text-xs text-gray-600">
                              🛵 {order.assignedDeliveryBoyBike || 'Honda Activa'} ({order.assignedDeliveryBoyBikeNumber || 'TN-01-AB-1234'})
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="bg-white px-3 py-1.5 rounded-xl border border-emerald-300 text-center shadow-xs">
                            <span className="text-[10px] text-gray-400 uppercase font-bold block">Delivery OTP</span>
                            <span className="font-mono font-black text-emerald-800 text-base">
                              {order.deliveryOtp || '4729'}
                            </span>
                          </div>

                          <a
                            href={`tel:${order.assignedDeliveryBoyPhone || '9840123456'}`}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-colors shadow-sm"
                          >
                            <FiPhone className="w-3.5 h-3.5" /> Call Driver
                          </a>
                        </div>
                      </div>
                    )}

                    {order.hasMobileExchange && (
                      <div className="mb-6 p-3.5 bg-amber-50 border border-amber-300 rounded-2xl flex items-center gap-2 text-xs text-amber-950 font-extrabold">
                        <span className="text-base">🔄</span>
                        <span>Mobile Exchange Order: Please keep your old phone <strong>({order.exchangeSummary})</strong> ready for inspection & pickup by the delivery partner.</span>
                      </div>
                    )}


                    {order.status === 'delivered' && (
                      <div className="mb-6 p-4 rounded-2xl bg-emerald-100/80 border-2 border-emerald-400 text-emerald-950 flex items-center justify-between gap-3 shadow-sm">
                        <div className="flex items-center gap-3">
                          <span className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center text-xl font-bold">
                            🎉
                          </span>
                          <div>
                            <p className="font-extrabold text-sm text-emerald-900">Order Delivered Successfully!</p>
                            <p className="text-xs text-emerald-800">
                              Delivered by {order.assignedDeliveryBoyName || 'Delivery Partner'} • OTP Verified & Handed Over
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-black bg-emerald-600 text-white px-3 py-1.5 rounded-xl">
                          DELIVERED ✅
                        </span>
                      </div>
                    )}

                    {/* Step Timeline */}
                    {order.status !== 'cancelled' && (
                      <div className="mb-6 bg-slate-50 p-4 rounded-2xl border border-gray-200">
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Live Delivery Status</p>
                        <div className="flex items-center justify-between gap-1">
                          {[
                            { key: 'confirmed', label: 'Confirmed' },
                            { key: 'processing', label: 'Packing' },
                            { key: 'accepted', label: 'Assigned' },
                            { key: 'picked_up', label: 'On The Way' },
                            { key: 'delivered', label: 'Delivered' },
                          ].map((step, i) => {
                            const isCompleted = currentStepIndex >= i;
                            const isCurrent = currentStepIndex === i;
                            return (
                              <div key={step.key} className="flex-1 flex flex-col items-center relative">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all ${
                                  isCompleted
                                    ? 'bg-emerald-600 text-white shadow-sm'
                                    : 'bg-gray-200 text-gray-500'
                                } ${isCurrent ? 'ring-4 ring-emerald-100 scale-110' : ''}`}>
                                  {isCompleted ? '✓' : i + 1}
                                </div>
                                <span className={`text-[10px] font-bold mt-1 text-center truncate max-w-[65px] ${
                                  isCompleted ? 'text-emerald-800' : 'text-gray-400'
                                }`}>
                                  {step.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Order Items */}
                    <div className="space-y-3">
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                        Ordered Products ({order.items.reduce((s, i) => s + i.quantity, 0)} items)
                      </p>
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between gap-4 p-3 bg-gray-50/70 rounded-2xl border border-gray-100">
                          <div className="flex items-center gap-3">
                            <img src={item.product.image} alt={item.product.name} className="w-14 h-14 object-cover rounded-xl bg-white border" />
                            <div>
                              <p className="font-bold text-gray-900 text-sm">{item.product.name}</p>
                              <p className="text-xs text-gray-500">
                                {formatPrice(item.product.price)} × {item.quantity} {item.product.unit || 'unit'}
                              </p>
                            </div>
                          </div>
                          <span className="font-black text-gray-900 text-sm">
                            {formatPrice(item.product.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Footer Address & Actions */}
                    <div className="mt-6 pt-4 border-t flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2 text-gray-600">
                        <FiMapPin className="text-red-500 w-4 h-4 flex-shrink-0" />
                        <span>
                          <strong>Delivering to:</strong> {order.shippingAddress.street}, {order.shippingAddress.city} ({order.shippingAddress.zipCode})
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleReorder(order)}
                          className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 transition-colors"
                        >
                          <FiRepeat className="w-3.5 h-3.5" /> Re-Order Items
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
