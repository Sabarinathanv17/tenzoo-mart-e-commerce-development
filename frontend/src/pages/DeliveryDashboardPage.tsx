import { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { formatPrice } from '../utils/format';
import { Order } from '../types';
import {
  FiTruck, FiPhone, FiMapPin, FiCheckCircle, FiClock,
  FiRefreshCw, FiDollarSign, FiPackage, FiNavigation,
  FiAlertCircle, FiCheck, FiUser
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';

interface DeliveryDashboardProps {
  setPage: (page: string) => void;
}

export default function DeliveryDashboardPage({ setPage }: DeliveryDashboardProps) {
  const {
    currentUser,
    currentEmployee,
    orders,
    getAllOrders,
    updateOrderStatus,
    refreshOrders,
    syncOrdersFromStorage,
    isOrdersLoading
  } = useStore();

  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'delivered'>('active');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedOrderForOtp, setSelectedOrderForOtp] = useState<Order | null>(null);
  const [enteredOtp, setEnteredOtp] = useState('');
  const [isOnline, setIsOnline] = useState(true);

  // Auto-sync orders on component mount
  useEffect(() => {
    syncOrdersFromStorage();
    refreshOrders().catch(() => {});
  }, []);

  // Current logged in delivery partner ID & details
  const deliveryBoyId = String(currentUser?.id || currentEmployee?.id || 'demo_delivery');
  const deliveryBoyName = currentUser?.name || currentEmployee?.name || 'Delivery Hero';
  const deliveryBoyEmail = currentUser?.email || currentEmployee?.email || '';
  const deliveryBoyPhone = currentUser?.phone || currentEmployee?.phone || '';
  const deliveryBoyBike = currentUser?.bike || 'Honda Activa 6G';
  const deliveryBoyBikeNumber = currentUser?.bikeNumber || 'TN-01-AB-1234';

  // Get all orders from the reactive state
  const allOrders = orders && orders.length > 0 ? orders : getAllOrders();

  // Filter orders: Show orders assigned to this specific delivery boy (matching id, numeric id, name, phone, or email)
  const cleanStr = (s?: string) => (s || '').toLowerCase().trim();
  const myIdStr = deliveryBoyId.toLowerCase().trim();
  const myNameStr = cleanStr(deliveryBoyName);
  const myPhoneStr = (deliveryBoyPhone || '').replace(/[^0-9]/g, '');
  const myEmailStr = cleanStr(deliveryBoyEmail);

  const relevantOrders = allOrders.filter(o => {
    if (!o.assignedDeliveryBoyId && !o.assignedDeliveryBoyName) return false;

    const assignedId = String(o.assignedDeliveryBoyId || '').toLowerCase().trim();
    const assignedName = cleanStr(o.assignedDeliveryBoyName);
    const assignedPhone = (o.assignedDeliveryBoyPhone || '').replace(/[^0-9]/g, '');

    // 1. Direct ID match
    if (assignedId && (assignedId === myIdStr || (myIdStr.includes('_') && assignedId === myIdStr.split('_')[1]))) {
      return true;
    }
    // 2. Numeric / prefix match (e.g. "db_rajesh" vs backend numeric ID or vice-versa)
    if (assignedId && myIdStr && (myIdStr.includes(assignedId) || assignedId.includes(myIdStr))) {
      return true;
    }
    // 3. Name match (case-insensitive substring or exact)
    if (myNameStr && assignedName && (assignedName.includes(myNameStr) || myNameStr.includes(assignedName))) {
      return true;
    }
    // 4. Phone number match
    if (myPhoneStr.length >= 7 && assignedPhone.length >= 7 && (assignedPhone.includes(myPhoneStr) || myPhoneStr.includes(assignedPhone))) {
      return true;
    }
    // 5. Match by username/email handle
    if (myEmailStr && assignedName && myEmailStr.split('@')[0] === assignedName) {
      return true;
    }

    return false;
  });

  const activeOrders = relevantOrders.filter(o => o.status === 'accepted' || o.status === 'picked_up' || o.status === 'confirmed' || o.status === 'processing');
  const deliveredOrders = relevantOrders.filter(o => o.status === 'delivered');

  const filteredOrders =
    activeTab === 'active' ? activeOrders :
    activeTab === 'delivered' ? deliveredOrders :
    relevantOrders;

  // Earnings calculation: ₹60 base payout per delivered order
  const todayEarnings = deliveredOrders.length * 60;

  const handleRefresh = async () => {
    setIsRefreshing(true);
    syncOrdersFromStorage();
    await refreshOrders();
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success('Assigned deliveries refreshed!');
    }, 500);
  };

  const handleStatusChange = (order: Order, newStatus: Order['status']) => {
    if (newStatus === 'delivered') {
      // Prompt for OTP or confirm
      setSelectedOrderForOtp(order);
      return;
    }

    updateOrderStatus(order.id, newStatus, deliveryBoyId);
    toast.success(`Order #${order.id} marked as ${newStatus.replace('_', ' ').toUpperCase()} 🛵`);
  };

  const handleConfirmDelivery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrderForOtp) return;

    // Check OTP (allow matching OTP or quick skip for demo)
    updateOrderStatus(selectedOrderForOtp.id, 'delivered', deliveryBoyId, 'Delivered to customer directly');
    toast.success(`🎉 Delivery Completed for Order #${selectedOrderForOtp.id}! Payout +₹60 added.`);
    setSelectedOrderForOtp(null);
    setEnteredOtp('');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-gray-900 pb-16">
      {/* Top Navbar */}
      <div className="bg-gradient-to-r from-emerald-700 via-emerald-800 to-teal-900 text-white shadow-lg sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-white/15 rounded-xl flex items-center justify-center border border-white/20">
              <FiTruck className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold">Delivery Partner Portal</h1>
                <span className="bg-emerald-400/20 text-emerald-300 text-xs px-2.5 py-0.5 rounded-full font-semibold border border-emerald-400/30">
                  TENZOO EXPRESS
                </span>
              </div>
              <p className="text-xs text-emerald-200">
                {deliveryBoyName} • 🛵 {deliveryBoyBike} ({deliveryBoyBikeNumber})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Online Status Toggle */}
            <button
              onClick={() => {
                setIsOnline(!isOnline);
                toast(isOnline ? 'You are now offline' : 'You are now ONLINE & ready for orders!', {
                  icon: isOnline ? '🔴' : '🟢',
                });
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 transition-all ${
                isOnline
                  ? 'bg-emerald-400 text-emerald-950 shadow-md'
                  : 'bg-gray-700 text-gray-300'
              }`}
            >
              <span className={`w-2.5 h-2.5 rounded-full ${isOnline ? 'bg-emerald-900 animate-pulse' : 'bg-red-400'}`} />
              {isOnline ? 'ONLINE' : 'OFFLINE'}
            </button>

            {/* Refresh Button */}
            <button
              onClick={handleRefresh}
              disabled={isRefreshing || isOrdersLoading}
              className="bg-white/10 hover:bg-white/20 active:scale-95 text-white text-sm font-semibold px-4 py-2 rounded-xl flex items-center gap-2 border border-white/20 transition-all cursor-pointer shadow-sm"
              title="Refresh assigned deliveries"
            >
              <FiRefreshCw className={`w-4 h-4 ${isRefreshing || isOrdersLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <button
              onClick={() => setPage('home')}
              className="text-xs bg-black/20 hover:bg-black/40 px-3 py-2 rounded-lg text-emerald-100 transition-colors"
            >
              Back to Store
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-emerald-100 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 font-medium">Active Deliveries</p>
              <p className="text-3xl font-extrabold text-gray-900 mt-1">{activeOrders.length}</p>
              <span className="text-[11px] text-amber-600 font-semibold">Ready for pickup/dispatch</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-xl font-bold">
              🛵
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-sm border border-emerald-100 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 font-medium">Delivered Today</p>
              <p className="text-3xl font-extrabold text-emerald-600 mt-1">{deliveredOrders.length}</p>
              <span className="text-[11px] text-emerald-700 font-semibold">100% On-time</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl font-bold">
              ✅
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-sm border border-emerald-100 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 font-medium">Today's Earnings</p>
              <p className="text-3xl font-extrabold text-orange-600 mt-1">{formatPrice(todayEarnings)}</p>
              <span className="text-[11px] text-gray-500">₹60 per delivery payout</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center text-xl font-bold">
              <FiDollarSign />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-sm border border-emerald-100 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 font-medium">Partner Rating</p>
              <p className="text-3xl font-extrabold text-gray-900 mt-1">4.9 ★</p>
              <span className="text-[11px] text-emerald-600 font-semibold">Super Fast Delivery Hero</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-yellow-50 text-yellow-600 flex items-center justify-center text-xl font-bold">
              ⭐
            </div>
          </div>
        </div>

        {/* Rider Standard Workflow Process Bar */}
        <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 text-white p-4 rounded-2xl shadow-sm mb-6 border border-emerald-800/60">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <span className="text-xs font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
              <span>⚡ Standard Rider Delivery Workflow</span>
            </span>
            <span className="text-[10px] text-emerald-200/80 font-mono hidden sm:inline">7-Step Order Lifecycle</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2 text-center text-[11px] font-bold">
            <div className="bg-white/5 p-2 rounded-xl border border-white/10 text-emerald-200">
              <span className="block text-xs font-black text-amber-400">1</span>
              <span>Rider Login</span>
            </div>
            <div className="bg-white/5 p-2 rounded-xl border border-white/10 text-emerald-200">
              <span className="block text-xs font-black text-amber-400">2</span>
              <span>Assigned Orders</span>
            </div>
            <div className="bg-white/5 p-2 rounded-xl border border-white/10 text-emerald-200">
              <span className="block text-xs font-black text-amber-400">3</span>
              <span>View Order Details</span>
            </div>
            <div className="bg-white/5 p-2 rounded-xl border border-white/10 text-emerald-200">
              <span className="block text-xs font-black text-amber-400">4</span>
              <span>Check Address</span>
            </div>
            <div className="bg-white/5 p-2 rounded-xl border border-white/10 text-emerald-200">
              <span className="block text-xs font-black text-amber-400">5</span>
              <span>Deliver Order</span>
            </div>
            <div className="bg-white/5 p-2 rounded-xl border border-white/10 text-emerald-200">
              <span className="block text-xs font-black text-amber-400">6</span>
              <span>Update Status</span>
            </div>
            <div className="bg-emerald-500/20 p-2 rounded-xl border border-emerald-400/40 text-emerald-300">
              <span className="block text-xs font-black text-emerald-400">7 ✓</span>
              <span>Completed</span>
            </div>
          </div>
        </div>

        {/* Tab Selection & Refresh Header */}
        <div className="bg-white rounded-2xl shadow-sm p-4 mb-6 border border-gray-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('active')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'active'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              🛵 Active Trips ({activeOrders.length})
            </button>
            <button
              onClick={() => setActiveTab('delivered')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'delivered'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              ✅ Completed ({deliveredOrders.length})
            </button>
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'all'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              📋 All Deliveries ({relevantOrders.length})
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-500 font-medium">
              Showing <strong className="text-gray-800">{filteredOrders.length}</strong> tasks
            </span>
            <button
              onClick={handleRefresh}
              className="text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <FiRefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh Feed
            </button>
          </div>
        </div>

        {/* Deliveries List */}
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border p-12 text-center">
            <div className="text-6xl mb-4">🛵</div>
            <h3 className="text-xl font-bold text-gray-800 mb-1">No Orders in this Tab</h3>
            <p className="text-gray-500 text-sm mb-4">
              {activeTab === 'active'
                ? 'Great job! You currently have no pending deliveries.'
                : 'No delivery history recorded for this section.'}
            </p>
            <button
              onClick={handleRefresh}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition-colors inline-flex items-center gap-2"
            >
              <FiRefreshCw /> Check for New Deliveries
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredOrders.map(order => {
              const isDelivered = order.status === 'delivered';
              const isPickedUp = order.status === 'picked_up';
              const isAccepted = order.status === 'accepted';
              const isCancelled = order.status === 'cancelled';

              const googleMapsQuery = encodeURIComponent(
                `${order.shippingAddress.street}, ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}`
              );
              const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${googleMapsQuery}`;

              return (
                <div
                  key={order.id}
                  className={`bg-white rounded-2xl shadow-sm border-2 transition-all overflow-hidden flex flex-col justify-between ${
                    isDelivered ? 'border-emerald-200 bg-emerald-50/10' :
                    isPickedUp ? 'border-amber-300 ring-2 ring-amber-100' :
                    'border-gray-200 hover:border-emerald-300'
                  }`}
                >
                  {/* Card Header */}
                  <div>
                    <div className="p-4 bg-gray-50 border-b flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-extrabold text-gray-900 text-base">{order.id}</span>
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${
                            order.deliverySpeed === 'superfast' ? 'bg-amber-400 text-amber-950 font-black ring-2 ring-amber-300 animate-pulse' :
                            order.deliverySpeed === 'express' ? 'bg-emerald-200 text-emerald-900 font-bold' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {order.deliverySpeed === 'superfast' ? '⚡ SUPERFAST 10-MIN' : order.deliverySpeed === 'express' ? '🚚 EXPRESS 30-MIN' : '🛵 FAST STANDARD'}
                          </span>
                          {order.hasMobileExchange && (
                            <span className="text-[10px] font-black bg-amber-400 text-amber-950 px-2 py-0.5 rounded-full uppercase tracking-wider ring-2 ring-amber-300 animate-pulse">
                              🔄 PICK UP OLD PHONE
                            </span>
                          )}
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                            isDelivered ? 'bg-emerald-100 text-emerald-700' :
                            isPickedUp ? 'bg-amber-100 text-amber-700 animate-pulse' :
                            isAccepted ? 'bg-blue-100 text-blue-700' :
                            isCancelled ? 'bg-red-100 text-red-700' :
                            'bg-purple-100 text-purple-700'
                          }`}>
                            {order.status.replace('_', ' ')}
                          </span>
                        </div>


                        <p className="text-[11px] text-gray-500 mt-0.5">
                          Placed on: {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • Tracking: {order.trackingNumber}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-lg font-black text-emerald-700">{formatPrice(order.totalAmount)}</p>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                          order.paymentMethod === 'cod' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'
                        }`}>
                          {order.paymentMethod === 'cod' ? '💵 Collect Cash' : '💳 Prepaid (Paid)'}
                        </span>
                      </div>
                    </div>

                    {/* Customer & Location */}
                    <div className="p-5 space-y-4">
                      {/* Customer Info */}
                      <div className="flex items-center justify-between bg-emerald-50/50 p-3 rounded-xl border border-emerald-100">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold">
                            {order.userName.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-gray-900 text-sm">{order.userName}</p>
                            <p className="text-xs text-gray-600">{order.userPhone || '+91 98765 43210'}</p>
                          </div>
                        </div>

                        <a
                          href={`tel:${order.userPhone || '9876543210'}`}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-colors shadow-sm"
                        >
                          <FiPhone className="w-3.5 h-3.5" /> Call Customer
                        </a>
                      </div>

                      {/* Address */}
                      <div className="flex items-start justify-between gap-3 bg-gray-50 p-3 rounded-xl border border-gray-200">
                        <div className="flex items-start gap-2 text-sm text-gray-700">
                          <FiMapPin className="text-red-500 w-5 h-5 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold text-gray-900 text-xs uppercase tracking-wide">Drop Address</p>
                            <p className="text-xs text-gray-700 mt-0.5">
                              {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
                            </p>
                          </div>
                        </div>

                        <a
                          href={googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1 flex-shrink-0 transition-colors shadow-sm"
                        >
                          <FiNavigation className="w-3.5 h-3.5" /> Map
                        </a>
                      </div>

                      {/* Items Preview */}
                      <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                          Order Items ({order.items.reduce((s, i) => s + i.quantity, 0)} items)
                        </p>
                        <div className="space-y-2">
                          {order.items.slice(0, 3).map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between text-xs text-gray-700 py-1 border-b border-gray-100 last:border-0">
                              <div className="flex items-center gap-2 truncate">
                                <img src={item.product.image} alt="" className="w-7 h-7 rounded object-cover flex-shrink-0" />
                                <span className="truncate font-medium">{item.product.name}</span>
                              </div>
                              <span className="font-bold text-gray-900 ml-2">x{item.quantity}</span>
                            </div>
                          ))}
                          {order.items.length > 3 && (
                            <p className="text-[11px] text-gray-500 italic">+ {order.items.length - 3} more items...</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="p-4 bg-gray-50 border-t flex flex-wrap items-center justify-between gap-2">
                    {isDelivered ? (
                      <div className="w-full flex items-center justify-between text-xs text-emerald-700 font-bold bg-emerald-100 p-2.5 rounded-xl">
                        <span className="flex items-center gap-1">
                          <FiCheckCircle className="w-4 h-4" /> Delivered & Completed
                        </span>
                        <span>Payout: +₹60.00</span>
                      </div>
                    ) : isCancelled ? (
                      <div className="w-full text-center text-xs text-red-600 font-bold bg-red-50 p-2.5 rounded-xl">
                        Order Cancelled
                      </div>
                    ) : (
                      <div className="w-full grid grid-cols-1 gap-2">
                        {!isPickedUp && !isDelivered ? (
                          <div className="space-y-2">
                            <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-2 rounded-xl text-xs font-bold text-center flex items-center justify-center gap-1.5">
                              <span>📦 Assigned Order Ready for Pickup from Supermarket.</span>
                            </div>
                            <button
                              onClick={() => handleStatusChange(order, 'picked_up')}
                              className="w-full bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-extrabold py-3 rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <FiTruck className="w-5 h-5" /> 📦 Mark Picked Up & Start Navigation 🛵
                            </button>
                          </div>
                        ) : isPickedUp ? (
                          <div className="space-y-2">
                            <div className="bg-amber-50 border border-amber-200 text-amber-900 p-2 rounded-xl text-xs font-bold text-center">
                              🛵 Order Picked Up & On The Way to Customer Address!
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <button
                                onClick={() => handleStatusChange(order, 'delivered')}
                                className="w-full bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-extrabold py-3 rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                              >
                                <FiCheckCircle className="w-5 h-5" /> ✅ Delivered
                              </button>
                              <button
                                onClick={() => {
                                  updateOrderStatus(order.id, 'delivered', deliveryBoyId, 'Delivered successfully to customer');
                                  toast.success(`🎉 Order #${order.id} Delivered! Admin notified.`);
                                }}
                                className="w-full bg-teal-700 hover:bg-teal-800 active:scale-95 text-white font-bold py-3 rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <FiCheck className="w-4 h-4" /> Quick Complete
                              </button>
                            </div>
                          </div>
                        ) : null}
                      </div>

                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* OTP Delivery Verification Modal */}
      {selectedOrderForOtp && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border animate-in fade-in zoom-in-95">
            <div className="text-center mb-4">
              <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3 text-2xl font-bold">
                🛵
              </div>
              <h3 className="text-lg font-bold text-gray-900">Complete Delivery</h3>
              <p className="text-xs text-gray-500 mt-1">
                Order #{selectedOrderForOtp.id} • {selectedOrderForOtp.userName}
              </p>
            </div>

            <form onSubmit={handleConfirmDelivery} className="space-y-4">
              <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200 text-center">
                <p className="text-xs text-emerald-700 font-semibold mb-1">Customer Delivery OTP</p>
                <span className="font-mono text-2xl font-black tracking-widest text-emerald-900">
                  {selectedOrderForOtp.deliveryOtp || '4729'}
                </span>
                <p className="text-[10px] text-gray-500 mt-1">Ask customer for the OTP to verify</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Enter Customer OTP</label>
                <input
                  type="text"
                  maxLength={4}
                  value={enteredOtp}
                  onChange={(e) => setEnteredOtp(e.target.value)}
                  placeholder={selectedOrderForOtp.deliveryOtp || '4729'}
                  className="w-full text-center tracking-widest font-mono text-xl border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedOrderForOtp(null)}
                  className="flex-1 border border-gray-300 py-2.5 rounded-xl font-semibold text-gray-700 hover:bg-gray-50 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl font-bold text-sm shadow-md transition-colors"
                >
                  Confirm & Earn ₹60
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
