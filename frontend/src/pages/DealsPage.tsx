import { useStore } from '../store/useStore';
import ProductCard from '../components/ProductCard';
import { Product } from '../types';
import { FiClock, FiRefreshCw } from 'react-icons/fi';
import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';

interface DealsPageProps {
  setPage: (page: string) => void;
  setSelectedProduct: (product: Product) => void;
}

export default function DealsPage({ setPage, setSelectedProduct }: DealsPageProps) {
  const { products, refreshProducts, isProductsLoading } = useStore();
  const [timeLeft, setTimeLeft] = useState({ hours: 23, minutes: 45, seconds: 30 });
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        let { hours, minutes, seconds } = prev;
        seconds--;
        if (seconds < 0) { seconds = 59; minutes--; }
        if (minutes < 0) { minutes = 59; hours--; }
        if (hours < 0) { hours = 23; minutes = 59; seconds = 59; }
        return { hours, minutes, seconds };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshProducts();
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success('Live flash deals refreshed!');
    }, 400);
  };

  // Products with discounts
  const deals = products.filter(p => p.originalPrice > p.price)
    .sort((a, b) => {
      const discA = (1 - a.price / a.originalPrice);
      const discB = (1 - b.price / b.originalPrice);
      return discB - discA;
    });

  return (
    <div className="min-h-screen bg-slate-50 text-gray-900">
      {/* Hero */}
      <div className="bg-gradient-to-r from-red-600 via-orange-600 to-amber-600 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-white">
          <p className="text-sm font-black uppercase tracking-wider text-yellow-200 mb-2">⚡ LIMITED TIME SUPERMARKET OFFERS</p>
          <h1 className="text-3xl md:text-5xl font-black mb-3">Today's Flash Deals</h1>
          <p className="text-white/90 mb-6 text-sm md:text-base max-w-xl mx-auto">
            Massive supermarket discounts on farm groceries, pantry essentials, and flagship electronics!
          </p>

          {/* Countdown */}
          <div className="flex items-center justify-center gap-4">
            <FiClock className="w-6 h-6 text-yellow-300" />
            <div className="flex items-center gap-2">
              {[
                { value: timeLeft.hours, label: 'Hours' },
                { value: timeLeft.minutes, label: 'Mins' },
                { value: timeLeft.seconds, label: 'Secs' },
              ].map((t, i) => (
                <div key={t.label} className="flex items-center gap-2">
                  <div className="bg-black/30 backdrop-blur-sm rounded-xl px-4 py-2 min-w-[70px] border border-white/20">
                    <p className="text-2xl font-black font-mono text-yellow-300">{t.value.toString().padStart(2, '0')}</p>
                    <p className="text-[10px] uppercase font-bold text-gray-200">{t.label}</p>
                  </div>
                  {i < 2 && <span className="text-2xl font-bold">:</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Deals Grid */}
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-black text-gray-900">🔥 {deals.length} Super Deals Available</h2>
          <button
            onClick={handleRefresh}
            disabled={isRefreshing || isProductsLoading}
            className="bg-white hover:bg-emerald-50 border border-gray-300 text-gray-700 hover:text-emerald-800 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-2 shadow-2xs transition-all active:scale-95 cursor-pointer"
            title="Refresh Deals"
          >
            <FiRefreshCw className={`w-3.5 h-3.5 ${isRefreshing || isProductsLoading ? 'animate-spin text-emerald-600' : ''}`} />
            <span>Refresh Deals</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {deals.map(product => (
            <ProductCard key={product.id} product={product} setPage={setPage} setSelectedProduct={setSelectedProduct} />
          ))}
        </div>

        {deals.length === 0 && (
          <div className="text-center py-20 bg-white rounded-3xl border">
            <p className="text-6xl mb-4">🏷️</p>
            <h3 className="text-xl font-black text-gray-800 mb-2">No deals right now</h3>
            <p className="text-gray-500 text-sm">Check back soon for amazing supermarket discounts!</p>
          </div>
        )}
      </div>
    </div>
  );
}

