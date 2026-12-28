import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Address } from '../types';
import { FiUser, FiMail, FiPhone, FiMapPin, FiSave, FiPackage, FiHeart, FiSettings, FiRefreshCw, FiShoppingCart } from 'react-icons/fi';
import { formatPrice } from '../utils/format';
import { toast } from 'react-hot-toast';
import TamilNaduAddressPicker from '../components/TamilNaduAddressPicker';


interface ProfilePageProps {
  setPage: (page: string) => void;
}

export default function ProfilePage({ setPage }: ProfilePageProps) {
  const {
    currentUser, updateUserProfile, getOrdersByUser, wishlist, products,
    refreshAllData, isSyncing, addToCart
  } = useStore();

  if (!currentUser) {
    setPage('login');
    return null;
  }

  const [name, setName] = useState(currentUser.name);
  const [phone, setPhone] = useState(currentUser.phone || '');
  const [address, setAddress] = useState<Address>(
    currentUser.address || {
      street: '',
      city: 'Chennai',
      state: 'Tamil Nadu',
      zipCode: '600001',
      country: 'India'
    }
  );
  const [saved, setSaved] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const orders = getOrdersByUser(currentUser.id);
  const wishlistProducts = products.filter(product => wishlist.includes(product.id));

  const handleSave = () => {
    updateUserProfile({
      name,
      phone,
      address: {
        street: address.street,
        city: address.city,
        state: 'Tamil Nadu',
        zipCode: address.zipCode,
        country: 'India'
      }
    });
    setSaved(true);
    toast.success('Tamil Nadu profile address updated successfully!');
    setTimeout(() => setSaved(false), 3000);
  };


  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshAllData();
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success('Profile & orders data refreshed!');
    }, 400);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-gray-900">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar */}
          <div className="space-y-4">
            <div className="bg-white rounded-3xl shadow-xs border border-gray-200 p-6 text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-4 text-white text-3xl font-black shadow-md">
                <span>{currentUser.name.charAt(0).toUpperCase()}</span>
              </div>
              <h2 className="text-xl font-black text-gray-900">{currentUser.name}</h2>
              <p className="text-xs text-gray-500">{currentUser.email}</p>
              <span className="inline-block mt-2 text-xs bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full font-bold uppercase">
                {currentUser.role}
              </span>
              <p className="text-[11px] text-gray-400 mt-2">
                Member since {new Date(currentUser.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}
              </p>

              {/* Refresh Profile Button */}
              <button
                onClick={handleRefresh}
                disabled={isRefreshing || isSyncing}
                className="w-full mt-4 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold px-3 py-2 rounded-xl text-xs flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer shadow-2xs"
              >
                <FiRefreshCw className={`w-3.5 h-3.5 ${isRefreshing || isSyncing ? 'animate-spin text-emerald-600' : ''}`} />
                <span>Refresh Account Data</span>
              </button>
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-3xl shadow-xs border border-gray-200 p-5 space-y-2">
              <button
                onClick={() => setPage('orders')}
                className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FiPackage className="w-5 h-5 text-emerald-600" />
                  <span className="text-xs font-bold text-gray-800">My Orders</span>
                </div>
                <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-2.5 py-1 rounded-full">{orders.length}</span>
              </button>
              <div className="w-full flex items-center justify-between p-3 rounded-2xl bg-gray-50/50">
                <div className="flex items-center gap-3">
                  <FiHeart className="w-5 h-5 text-red-500" />
                  <span className="text-xs font-bold text-gray-800">Wishlist</span>
                </div>
                <span className="bg-red-100 text-red-700 text-xs font-black px-2.5 py-1 rounded-full">{wishlist.length}</span>
              </div>
              {currentUser.role === 'admin' && (
                <button
                  onClick={() => setPage('admin')}
                  className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-purple-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <FiSettings className="w-5 h-5 text-purple-600" />
                    <span className="text-xs font-bold text-purple-800">Admin Dashboard</span>
                  </div>
                </button>
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {saved && (
              <div className="bg-green-50 text-green-700 p-4 rounded-xl border border-green-200 flex items-center gap-2">
                ✅ Profile updated successfully!
              </div>
            )}

            {/* Personal Info */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <FiUser className="text-orange-500" /> Personal Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                  <input
                    type="text" value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <div className="relative">
                    <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="email" value={currentUser.email} readOnly
                      className="w-full pl-10 border rounded-lg px-4 py-2.5 bg-gray-50 text-gray-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <div className="relative">
                    <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="tel" value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="w-full pl-10 border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Account Type</label>
                  <input
                    type="text" value={currentUser.role} readOnly
                    className="w-full border rounded-lg px-4 py-2.5 bg-gray-50 text-gray-500 capitalize"
                  />
                </div>
              </div>
            </div>

            {/* Tamil Nadu Address */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <FiMapPin className="text-emerald-600" /> Default Shipping Address (Tamil Nadu)
              </h3>
              
              <TamilNaduAddressPicker
                value={address}
                onChange={(updated) => setAddress(updated)}
                theme="emerald"
              />
            </div>

            <button
              onClick={handleSave}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
            >
              <FiSave className="w-5 h-5" /> Save Profile & Address
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
