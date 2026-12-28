import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { categories } from '../data/products';
import {
  FiShoppingCart, FiUser, FiSearch, FiMenu, FiX,
  FiPackage, FiLogOut, FiSettings, FiChevronDown,
  FiBell, FiRefreshCw, FiMapPin, FiHeart, FiCheck,
  FiTrash2, FiTruck
} from 'react-icons/fi';
import { formatPrice } from '../utils/format';
import { TAMIL_NADU_DISTRICTS, getPopularTNHubs } from '../data/tamilnaduLocations';


interface HeaderProps {
  currentPage: string;
  setPage: (page: string) => void;
}

export default function Header({ currentPage, setPage }: HeaderProps) {
  const {
    currentUser, currentEmployee, getCartCount, getCartTotal, logout,
    searchQuery, setSearchQuery, selectedCategory, setSelectedCategory,
    isMobileMenuOpen, setMobileMenuOpen,
    notifications, markNotificationAsRead, markAllNotificationsAsRead,
    clearNotifications, getUnreadNotificationCount,
    deliveryLocation, setDeliveryLocation,
    refreshAllData, isSyncing, wishlist
  } = useStore();

  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [locationInput, setLocationInput] = useState(deliveryLocation.address);
  const [pincodeInput, setPincodeInput] = useState(deliveryLocation.pincode);
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [notificationFilter, setNotificationFilter] = useState<'all' | 'unread' | 'order'>('all');

  const isLoggedIn = currentUser || currentEmployee;
  const displayName = currentUser?.name || currentEmployee?.name || '';
  const displayEmail = currentUser?.email || currentEmployee?.email || '';
  const userRole = currentUser?.role || (currentEmployee ? 'employee' : '');
  const isDeliveryBoy = currentUser?.role === 'delivery_boy';
  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'super_admin';
  const isEmployee = !!currentEmployee;
  const unreadCount = getUnreadNotificationCount();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(localSearch);
    setPage('shop');
  };

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    setPage('home');
  };

  const handleSaveLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (locationInput.trim()) {
      setDeliveryLocation({
        address: locationInput.trim(),
        pincode: pincodeInput.trim() || '600040',
      });
      setShowLocationModal(false);
    }
  };

  const filteredNotifications = notifications.filter(n => {
    if (notificationFilter === 'unread') return !n.read;
    if (notificationFilter === 'order') return n.type === 'order' || n.type === 'delivery';
    return true;
  });

  return (
    <header className="sticky top-0 z-50 bg-emerald-950 text-white shadow-xl border-b border-emerald-800/60">
      {/* Top Banner Ticker */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-amber-500 text-white text-xs py-1.5 px-4 font-semibold tracking-wide flex items-center justify-between">
        <div className="flex items-center gap-2 max-w-7xl mx-auto w-full justify-between">
          <div className="flex items-center gap-2">
            <span className="bg-black/25 px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider">
              ⚡ Supermarket Express
            </span>
            <span className="truncate">
              Fresh Groceries & Mega Deals delivered in 15–20 minutes!
            </span>
          </div>

          <div className="hidden md:flex items-center gap-4 text-[11px]">
            <span className="bg-white/20 px-2 py-0.5 rounded font-mono">
              PROMO: TENZOO10
            </span>
            <button
              onClick={() => setPage('help')}
              className="hover:underline opacity-90"
            >
              24/7 Support
            </button>
          </div>
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16 gap-3 sm:gap-6">
          {/* Logo & Location */}
          <div className="flex items-center gap-3 lg:gap-6 flex-shrink-0">
            {/* Logo */}
            <div
              className="flex items-center gap-2.5 cursor-pointer group"
              onClick={() => { setPage('home'); setSearchQuery(''); setSelectedCategory('All'); }}
            >
              <div className="bg-gradient-to-br from-emerald-500 to-teal-400 rounded-xl p-2 shadow-md group-hover:scale-105 transition-transform flex items-center justify-center">
                <span className="text-emerald-950 font-black text-xl leading-none">T</span>
              </div>
              <div className="hidden sm:block">
                <div className="flex items-center gap-1">
                  <h1 className="text-white font-black text-xl tracking-tight leading-none">Tenzoo</h1>
                  <span className="bg-amber-400 text-emerald-950 text-[9px] font-black px-1.5 py-0.5 rounded tracking-wider">
                    MART
                  </span>
                </div>
                <p className="text-emerald-300 text-[10px] font-bold tracking-wider mt-0.5">
                  SUPERMARKET & STORE
                </p>
              </div>
            </div>

            {/* Location Selector */}
            <button
              onClick={() => setShowLocationModal(true)}
              className="hidden sm:flex items-center gap-2 bg-emerald-900/60 hover:bg-emerald-800/80 border border-emerald-700/50 px-3 py-1.5 rounded-xl transition-all text-left text-xs max-w-[180px] lg:max-w-[220px]"
            >
              <div className="p-1 rounded-lg bg-emerald-500/20 text-emerald-300 flex-shrink-0">
                <FiMapPin className="w-4 h-4" />
              </div>
              <div className="truncate">
                <p className="text-[10px] text-emerald-300 font-bold uppercase tracking-wider">Deliver To</p>
                <p className="text-white font-semibold truncate leading-tight">
                  {deliveryLocation.address} ({deliveryLocation.pincode})
                </p>
              </div>
              <FiChevronDown className="w-3.5 h-3.5 text-emerald-300 flex-shrink-0 ml-auto" />
            </button>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex-1 max-w-xl hidden md:flex items-center bg-white rounded-xl overflow-hidden shadow-inner border-2 border-emerald-400/30 focus-within:border-emerald-400 transition-all">
            <select
              value={selectedCategory}
              onChange={(e) => { setSelectedCategory(e.target.value); setPage('shop'); }}
              className="bg-gray-100 text-gray-700 text-xs px-3 py-2.5 border-r border-gray-200 focus:outline-none font-medium cursor-pointer"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search groceries, veggies, phones, essentials..."
              className="flex-1 px-3.5 py-2 text-sm focus:outline-none text-gray-800 bg-transparent placeholder-gray-400"
            />
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 transition-colors flex items-center justify-center"
              title="Search items"
            >
              <FiSearch className="w-4 h-4" />
            </button>
          </form>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Global Refresh Button */}
            <button
              onClick={refreshAllData}
              disabled={isSyncing}
              className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-emerald-900/80 hover:bg-emerald-800 text-emerald-200 hover:text-white border border-emerald-700/60 transition-all flex items-center gap-1.5 text-xs font-semibold shadow-xs active:scale-95 cursor-pointer"
              title="Sync & refresh live data"
            >
              <FiRefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-amber-400' : ''}`} />
              <span className="hidden xl:inline">Refresh</span>
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowUserMenu(false);
                }}
                className="p-2 sm:p-2.5 rounded-xl bg-emerald-900/60 hover:bg-emerald-800 text-emerald-100 hover:text-white transition-all relative border border-emerald-700/40 cursor-pointer"
                title="Notifications"
              >
                <FiBell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-amber-400 text-emerald-950 text-[10px] font-black rounded-full w-5 h-5 flex items-center justify-center shadow-md animate-bounce">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Drawer Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white text-gray-800 rounded-2xl shadow-2xl border border-gray-200 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
                  {/* Header */}
                  <div className="p-3.5 bg-gradient-to-r from-emerald-800 to-teal-900 text-white flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FiBell className="text-amber-400" />
                      <h3 className="font-bold text-sm">Notifications</h3>
                      {unreadCount > 0 && (
                        <span className="bg-amber-400 text-emerald-950 text-[10px] font-black px-1.5 py-0.5 rounded-full">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllNotificationsAsRead}
                          className="text-[11px] hover:underline text-emerald-200 flex items-center gap-1"
                        >
                          <FiCheck className="w-3 h-3" /> Mark read
                        </button>
                      )}
                      <button
                        onClick={clearNotifications}
                        className="text-[11px] hover:text-red-300 text-emerald-300 flex items-center gap-1"
                        title="Clear all"
                      >
                        <FiTrash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Filter Pills */}
                  <div className="flex border-b text-xs bg-gray-50 px-3 py-1.5 gap-2">
                    <button
                      onClick={() => setNotificationFilter('all')}
                      className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                        notificationFilter === 'all' ? 'bg-emerald-600 text-white' : 'text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      All ({notifications.length})
                    </button>
                    <button
                      onClick={() => setNotificationFilter('unread')}
                      className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                        notificationFilter === 'unread' ? 'bg-emerald-600 text-white' : 'text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      Unread ({unreadCount})
                    </button>
                    <button
                      onClick={() => setNotificationFilter('order')}
                      className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                        notificationFilter === 'order' ? 'bg-emerald-600 text-white' : 'text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      Orders 📦
                    </button>
                  </div>

                  {/* Notification Items List */}
                  <div className="max-h-80 overflow-y-auto divide-y divide-gray-100">
                    {filteredNotifications.length === 0 ? (
                      <div className="p-8 text-center text-gray-500">
                        <p className="text-3xl mb-1">🔔</p>
                        <p className="text-xs font-semibold">No notifications right now</p>
                      </div>
                    ) : (
                      filteredNotifications.map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => {
                            markNotificationAsRead(notif.id);
                            if (notif.link) {
                              setPage(notif.link);
                              setShowNotifications(false);
                            }
                          }}
                          className={`p-3.5 hover:bg-emerald-50/50 transition-colors cursor-pointer flex gap-3 items-start ${
                            !notif.read ? 'bg-emerald-50/80 font-medium' : 'bg-white'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm ${
                            notif.type === 'delivery' ? 'bg-blue-100 text-blue-600' :
                            notif.type === 'order' ? 'bg-emerald-100 text-emerald-600' :
                            notif.type === 'promo' ? 'bg-amber-100 text-amber-600' :
                            'bg-gray-100 text-gray-600'
                          }`}>
                            {notif.type === 'delivery' ? '🛵' :
                             notif.type === 'order' ? '📦' :
                             notif.type === 'promo' ? '🎉' : '🔔'}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="text-xs font-bold text-gray-900 truncate">{notif.title}</p>
                              {!notif.read && (
                                <span className="w-2 h-2 rounded-full bg-emerald-600 flex-shrink-0 ml-1" />
                              )}
                            </div>
                            <p className="text-xs text-gray-600 mt-0.5 line-clamp-2 leading-relaxed">
                              {notif.message}
                            </p>
                            <span className="text-[10px] text-gray-400 mt-1 block">
                              {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Footer */}
                  <div className="p-2.5 bg-gray-50 border-t text-center">
                    <button
                      onClick={() => {
                        setShowNotifications(false);
                        setPage('orders');
                      }}
                      className="text-xs font-bold text-emerald-700 hover:text-emerald-800"
                    >
                      View All Order Updates →
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Wishlist Button */}
            <button
              onClick={() => setPage('profile')}
              className="hidden lg:flex items-center gap-1 p-2 rounded-xl bg-emerald-900/60 hover:bg-emerald-800 text-emerald-100 hover:text-white transition-all relative border border-emerald-700/40"
              title="Wishlist"
            >
              <FiHeart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* User Profile / Auth */}
            {!isLoggedIn ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage('login')}
                  className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold px-4 py-2 rounded-xl text-xs transition-all shadow-sm cursor-pointer"
                >
                  Sign In
                </button>
              </div>
            ) : (
              <div className="relative">
                <button
                  onClick={() => {
                    setShowUserMenu(!showUserMenu);
                    setShowNotifications(false);
                  }}
                  className="flex items-center gap-2 bg-emerald-900/70 hover:bg-emerald-800/90 border border-emerald-700/50 p-1.5 pr-2.5 rounded-xl text-white transition-all cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-lg bg-emerald-400 text-emerald-950 font-black flex items-center justify-center text-xs">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden lg:block text-left">
                    <p className="text-xs font-bold truncate max-w-[80px]">{displayName.split(' ')[0]}</p>
                    <span className="text-[9px] text-emerald-300 capitalize font-medium block leading-none">{userRole}</span>
                  </div>
                  <FiChevronDown className="w-3 h-3 text-emerald-300 hidden sm:block" />
                </button>

                {/* User Dropdown Menu */}
                {showUserMenu && (
                  <div className="absolute right-0 top-full mt-2 w-60 bg-white rounded-2xl shadow-2xl border border-gray-200 py-2 z-50 text-gray-800 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-4 py-3 border-b">
                      <p className="font-bold text-gray-900 text-sm">{displayName}</p>
                      <p className="text-xs text-gray-500 truncate">{displayEmail}</p>
                      <div className="flex items-center gap-1.5 mt-2">
                        <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-bold uppercase">
                          {userRole}
                        </span>
                        {isDeliveryBoy && (
                          <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold">
                            🛵 Fleet Partner
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="py-1">
                      {/* Customer Links */}
                      <button
                        onClick={() => { setPage('profile'); setShowUserMenu(false); }}
                        className="w-full text-left px-4 py-2 hover:bg-emerald-50 flex items-center gap-2.5 text-xs font-semibold text-gray-700"
                      >
                        <FiUser className="w-4 h-4 text-emerald-600" /> My Profile
                      </button>

                      <button
                        onClick={() => { setPage('orders'); setShowUserMenu(false); }}
                        className="w-full text-left px-4 py-2 hover:bg-emerald-50 flex items-center gap-2.5 text-xs font-semibold text-gray-700"
                      >
                        <FiPackage className="w-4 h-4 text-emerald-600" /> My Orders & Tracking
                      </button>

                      {/* Delivery Boy Portal Link */}
                      {(isDeliveryBoy || isAdmin) && (
                        <button
                          onClick={() => { setPage('delivery-dashboard'); setShowUserMenu(false); }}
                          className="w-full text-left px-4 py-2 hover:bg-blue-50 flex items-center gap-2.5 text-xs font-bold text-blue-700 bg-blue-50/50"
                        >
                          <FiTruck className="w-4 h-4 text-blue-600" /> 🛵 Delivery Partner Portal
                        </button>
                      )}

                      {/* Admin Dashboard */}
                      {(isAdmin || isEmployee) && (
                        <button
                          onClick={() => { setPage('admin'); setShowUserMenu(false); }}
                          className="w-full text-left px-4 py-2 hover:bg-purple-50 flex items-center gap-2.5 text-xs font-bold text-purple-700"
                        >
                          <FiSettings className="w-4 h-4 text-purple-600" /> Store Admin Dashboard
                        </button>
                      )}

                      {isAdmin && (
                        <button
                          onClick={() => { setPage('deliveryboyregister'); setShowUserMenu(false); }}
                          className="w-full text-left px-4 py-2 hover:bg-emerald-50 flex items-center gap-2.5 text-xs font-semibold text-gray-700"
                        >
                          <FiTruck className="w-4 h-4 text-emerald-600" /> Manage Delivery Fleet
                        </button>
                      )}
                    </div>

                    <div className="border-t pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 hover:bg-red-50 flex items-center gap-2.5 text-xs font-bold text-red-600"
                      >
                        <FiLogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Cart Button */}
            <button
              onClick={() => setPage('cart')}
              className="bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-emerald-950 font-black px-3.5 py-2 rounded-xl transition-all flex items-center gap-2 shadow-md hover:shadow-lg active:scale-95 cursor-pointer"
            >
              <div className="relative">
                <FiShoppingCart className="w-5 h-5" />
                {getCartCount() > 0 && (
                  <span className="absolute -top-2 -right-2 bg-emerald-950 text-white text-[10px] font-extrabold rounded-full w-4 h-4 flex items-center justify-center shadow">
                    {getCartCount()}
                  </span>
                )}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-[10px] font-bold uppercase tracking-wider leading-none text-emerald-900">Cart</p>
                <p className="text-xs font-black leading-tight">
                  {getCartCount() > 0 ? formatPrice(getCartTotal()) : '₹0'}
                </p>
              </div>
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden text-white p-2"
            >
              {isMobileMenuOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <form onSubmit={handleSearch} className="md:hidden pb-3 flex">
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Search groceries & products..."
            className="flex-1 px-4 py-2 text-sm rounded-l-xl bg-white text-gray-800 focus:outline-none"
          />
          <button type="submit" className="bg-amber-400 text-emerald-950 font-bold px-4 py-2 rounded-r-xl">
            <FiSearch className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Supermarket Category Navigation Bar */}
      <div className="bg-emerald-900/90 border-t border-emerald-800/80 hidden md:block">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between py-2 text-xs font-semibold overflow-x-auto">
            <div className="flex items-center gap-4 lg:gap-6">
              <button
                onClick={() => { setPage('shop'); setSelectedCategory('All'); }}
                className={`hover:text-amber-300 transition-colors flex items-center gap-1.5 py-1 px-2 rounded-lg ${
                  currentPage === 'shop' && selectedCategory === 'All' ? 'bg-emerald-800 text-amber-300' : 'text-emerald-100'
                }`}
              >
                <FiMenu className="w-3.5 h-3.5" /> All Items
              </button>

              {categories.filter(c => c !== 'All').slice(0, 7).map(cat => (
                <button
                  key={cat}
                  onClick={() => { setSelectedCategory(cat); setPage('shop'); }}
                  className={`hover:text-amber-300 transition-colors py-1 px-2 rounded-lg whitespace-nowrap ${
                    selectedCategory === cat ? 'bg-emerald-800 text-amber-300' : 'text-emerald-100'
                  }`}
                >
                  {cat}
                </button>
              ))}

              <button
                onClick={() => setPage('deals')}
                className="bg-gradient-to-r from-red-500 to-amber-500 text-white px-3 py-1 rounded-full font-bold flex items-center gap-1 hover:opacity-90 shadow-xs"
              >
                🔥 Super Deals
              </button>
            </div>

            {/* Quick Delivery Tag */}
            <div className="hidden xl:flex items-center gap-2 text-emerald-300 text-[11px]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>Express Delivery Active in Chennai</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-emerald-900 border-t border-emerald-800 py-4 px-4 space-y-2 max-h-[80vh] overflow-y-auto">
          {/* Location picker trigger */}
          <button
            onClick={() => {
              setShowLocationModal(true);
              setMobileMenuOpen(false);
            }}
            className="w-full text-left bg-emerald-950 p-3 rounded-xl flex items-center gap-2 text-xs text-emerald-200 mb-3"
          >
            <FiMapPin className="text-amber-400" />
            <div className="truncate">
              <p className="text-[10px] text-gray-400">Deliver To:</p>
              <p className="font-bold text-white truncate">{deliveryLocation.address} ({deliveryLocation.pincode})</p>
            </div>
          </button>

          <p className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">Categories</p>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => { setSelectedCategory(cat); setPage('shop'); setMobileMenuOpen(false); }}
              className="block w-full text-left text-gray-200 hover:text-white py-2 px-3 rounded-lg hover:bg-emerald-800 transition-colors text-sm"
            >
              {cat}
            </button>
          ))}

          <hr className="border-emerald-800 my-2" />

          <button
            onClick={() => { setPage('deals'); setMobileMenuOpen(false); }}
            className="block w-full text-left text-amber-300 font-bold py-2 px-3 rounded-lg hover:bg-emerald-800"
          >
            🔥 Today's Mega Deals
          </button>

          {(isDeliveryBoy || isAdmin) && (
            <button
              onClick={() => { setPage('delivery-dashboard'); setMobileMenuOpen(false); }}
              className="block w-full text-left text-blue-300 font-bold py-2 px-3 rounded-lg hover:bg-emerald-800"
            >
              🛵 Delivery Partner Dashboard
            </button>
          )}

          {(isAdmin || isEmployee) && (
            <button
              onClick={() => { setPage('admin'); setMobileMenuOpen(false); }}
              className="block w-full text-left text-purple-300 font-bold py-2 px-3 rounded-lg hover:bg-emerald-800"
            >
              ⚙️ Admin Dashboard
            </button>
          )}
        </div>
      )}

      {/* Location Picker Modal */}
      {showLocationModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-gray-900 rounded-2xl shadow-2xl max-w-md w-full p-6 border animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between p-4 border-b">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
                  <FiMapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 flex items-center gap-1.5">
                    <span>Select Delivery Location</span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-extrabold px-1.5 py-0.5 rounded">
                      TN Only
                    </span>
                  </h3>
                  <p className="text-xs text-gray-500">Fast 10-Min Supermarket Delivery in Tamil Nadu</p>
                </div>
              </div>
              <button
                onClick={() => setShowLocationModal(false)}
                className="p-1 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>


            <form onSubmit={handleSaveLocation} className="space-y-4 p-4">
              {/* Quick Hubs across Tamil Nadu */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 mb-1.5 flex items-center gap-1">
                  <span>🌴 Popular Tamil Nadu Express Hubs:</span>
                </p>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                  {getPopularTNHubs().map(hub => (
                    <button
                      key={hub.area + hub.pincode}
                      type="button"
                      onClick={() => {
                        setLocationInput(`${hub.area}`);
                        setPincodeInput(hub.pincode);
                      }}
                      className="text-xs bg-gray-100 hover:bg-emerald-100 hover:text-emerald-900 border border-gray-200 hover:border-emerald-300 px-2.5 py-1 rounded-lg transition-colors font-medium text-gray-700"
                    >
                      {hub.area} ({hub.pincode})
                    </button>
                  ))}
                </div>
              </div>

              {/* Tamil Nadu District Dropdown */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Select Tamil Nadu District (38 Districts)
                </label>
                <select
                  onChange={(e) => {
                    const distName = e.target.value;
                    const d = TAMIL_NADU_DISTRICTS.find(item => item.name === distName);
                    if (d) {
                      setLocationInput(`${d.headquarters}, ${d.name}`);
                      setPincodeInput(d.defaultPincode);
                    }
                  }}
                  defaultValue="Chennai"
                  className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white font-medium text-gray-800"
                >
                  {TAMIL_NADU_DISTRICTS.map(d => (
                    <option key={d.name} value={d.name}>
                      {d.name} ({d.headquarters} - {d.defaultPincode})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Area / Neighborhood / Street Address
                </label>
                <input
                  type="text"
                  value={locationInput}
                  onChange={(e) => setLocationInput(e.target.value)}
                  placeholder="e.g. Anna Nagar West, Chennai"
                  required
                  className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center justify-between">
                  <span>Tamil Nadu Pincode (6 Digits)</span>
                  <span className="text-[10px] text-gray-400">e.g. 600001 - 643007</span>
                </label>
                <input
                  type="text"
                  value={pincodeInput}
                  onChange={(e) => setPincodeInput(e.target.value)}
                  placeholder="e.g. 600040"
                  maxLength={6}
                  required
                  className="w-full border rounded-xl px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLocationModal(false)}
                  className="flex-1 border border-gray-300 py-2.5 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl text-sm font-bold shadow-md transition-colors"
                >
                  Set Delivery Location
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {/* Backdrop for closing popup */}
      {(showUserMenu || showNotifications) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setShowUserMenu(false);
            setShowNotifications(false);
          }}
        />
      )}
    </header>
  );
}

