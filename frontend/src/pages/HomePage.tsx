import { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import ProductCard from '../components/ProductCard';
import { Product } from '../types';
import { categories, categoryEmojis } from '../data/products';
import {
  FiTruck, FiShield, FiClock, FiHeadphones, FiArrowRight,
  FiChevronLeft, FiChevronRight, FiRefreshCw, FiZap,
  FiPercent, FiCheckCircle
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';

interface HomePageProps {
  setPage: (page: string) => void;
  setSelectedProduct: (product: Product) => void;
}

const bannerSlides = [
  {
    tag: '⚡ 15-MIN SUPERMARKET EXPRESS',
    title: 'Daily Fresh Grocery & Essentials',
    subtitle: 'Unbeatable Supermarket Prices at Your Doorstep',
    description: 'Fresh fruits, vegetables, dairy, farm eggs & daily pantry staples delivered in minutes.',
    bg: 'from-emerald-700 via-teal-700 to-emerald-900',
    btnText: 'Shop Groceries Now',
    category: 'All',
  },
  {
    tag: '🔥 MEGA FLASH SALE • UP TO 50% OFF',
    title: 'Top Electronics & Smart Gadgets',
    subtitle: 'iPhone 16 Pro, MacBooks & Gaming Laptops',
    description: 'Grab authentic flagship electronics with manufacturer warranty and 0% EMI.',
    bg: 'from-blue-700 via-indigo-800 to-slate-900',
    btnText: 'Explore Electronics',
    category: 'Phones',
  },
  {
    tag: '🏋️ HEALTH & SPORTS SUPERSTORE',
    title: 'Fitness Gear & Protein Supplements',
    subtitle: 'Fuel Your Active Lifestyle',
    description: '100% authentic gym equipment, whey protein, sports accessories and gear.',
    bg: 'from-amber-700 via-orange-600 to-red-800',
    btnText: 'Shop Fitness Deals',
    category: 'Sports',
  },
];

export default function HomePage({ setPage, setSelectedProduct }: HomePageProps) {
  const {
    products,
    setSelectedCategory,
    setProducts,
    refreshProducts,
    isProductsLoading,
    refreshAllData,
    isSyncing,
    deliveryLocation
  } = useStore();

  const [currentSlide, setCurrentSlide] = useState(0);
  const [timeLeft, setTimeLeft] = useState({ hours: 2, minutes: 45, seconds: 18 });

  // Banner autoplay
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % bannerSlides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  // Flash deal countdown timer
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 2, minutes: 45, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Initial load from backend if available
  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/products/")
      .then((response) => response.json())
      .then((data) => {
        const normalizeCategory = (value: any) => {
          if (!value) return 'Other';
          if (typeof value === 'string') return value;
          if (typeof value === 'object' && value?.name) return value.name;
          return String(value);
        };

        if (Array.isArray(data) && data.length > 0) {
          const normalized = data.map((product: any) => {
            const rawCategory = product.category_name || product.category;
            const category = normalizeCategory(rawCategory);
            return {
              ...product,
              id: String(product.id),
              category,
              category_name: normalizeCategory(product.category_name || product.category),
              price: Number(product.price) || 0,
              originalPrice: product.originalPrice !== undefined ? Number(product.originalPrice) : Math.round(Number(product.price) * 1.25) || 0,
              rating: Number(product.rating) || 4.8,
              reviews: Number(product.reviews) || 15,
              stock: Number(product.stock) || 50,
              inStock: Number(product.stock) > 0,
              seller: product.seller || 'Tenzoo Supermarket',
              unit: product.unit || '1 unit',
              features: Array.isArray(product.features)
                ? product.features
                : typeof product.features === 'string'
                  ? product.features.split(',').map((item: string) => item.trim()).filter(Boolean)
                  : [],
            };
          });
          setProducts(normalized);
        }
      })
      .catch(() => {
        // fallback to store
      });
  }, [setProducts]);

  const featuredProducts = products.slice(0, 8);
  const flashSaleProducts = products.slice(0, 4);

  const categoryCounts = categories.filter(c => c !== 'All').map(cat => ({
    name: cat,
    emoji: categoryEmojis[cat] || '📦',
    count: products.filter(p => (p.category || '').toLowerCase() === cat.toLowerCase()).length || 8
  }));

  const getProductsByCategory = (cat: string, limit = 4) =>
    products.filter(p => (p.category || '').toLowerCase() === cat.toLowerCase()).slice(0, limit);

  const handleManualRefresh = async () => {
    await refreshAllData();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-gray-900 pb-16">
      {/* Hero Supermarket Banner Carousel */}
      <section className="relative overflow-hidden bg-emerald-950">
        <div className={`bg-gradient-to-r ${bannerSlides[currentSlide].bg} transition-all duration-700`}>
          <div className="max-w-7xl mx-auto px-4 py-12 md:py-20">
            <div className="max-w-2xl text-white">
              <span className="inline-block bg-amber-400 text-emerald-950 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider mb-3 shadow-sm">
                {bannerSlides[currentSlide].tag}
              </span>
              <h1 className="text-3xl md:text-5xl lg:text-6xl font-black mb-3 leading-tight tracking-tight drop-shadow-sm">
                {bannerSlides[currentSlide].title}
              </h1>
              <p className="text-base md:text-xl font-bold text-amber-200 mb-2">
                {bannerSlides[currentSlide].subtitle}
              </p>
              <p className="text-sm md:text-base opacity-90 mb-6 max-w-xl leading-relaxed">
                {bannerSlides[currentSlide].description}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => {
                    setSelectedCategory(bannerSlides[currentSlide].category);
                    setPage('shop');
                  }}
                  className="bg-amber-400 hover:bg-amber-300 text-emerald-950 font-black px-8 py-3.5 rounded-2xl transition-all inline-flex items-center gap-2 shadow-lg hover:shadow-xl active:scale-95 cursor-pointer text-sm"
                >
                  {bannerSlides[currentSlide].btnText} <FiArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => setPage('deals')}
                  className="bg-white/15 hover:bg-white/25 text-white font-bold px-6 py-3.5 rounded-2xl transition-all border border-white/20 text-sm cursor-pointer"
                >
                  ⚡ Today's Flash Deals
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Carousel Arrows */}
        <button
          onClick={() => setCurrentSlide((prev) => (prev - 1 + bannerSlides.length) % bannerSlides.length)}
          className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/30 hover:bg-black/60 text-white p-2.5 rounded-full backdrop-blur-xs transition-colors cursor-pointer"
          title="Previous Slide"
        >
          <FiChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={() => setCurrentSlide((prev) => (prev + 1) % bannerSlides.length)}
          className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/30 hover:bg-black/60 text-white p-2.5 rounded-full backdrop-blur-xs transition-colors cursor-pointer"
          title="Next Slide"
        >
          <FiChevronRight className="w-5 h-5" />
        </button>

        {/* Slide Indicators */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
          {bannerSlides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentSlide(i)}
              className={`h-2 rounded-full transition-all ${i === currentSlide ? 'bg-amber-400 w-8' : 'bg-white/50 w-2'}`}
            />
          ))}
        </div>
      </section>

      {/* Express Delivery & Trust Strip */}
      <section className="bg-white border-b border-gray-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-3 p-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
                <FiClock className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-gray-900 text-xs sm:text-sm">15-Min Delivery</p>
                <p className="text-[11px] text-gray-500">Supermarket express speed</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-2">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center flex-shrink-0">
                <FiPercent className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-gray-900 text-xs sm:text-sm">Best Market Prices</p>
                <p className="text-[11px] text-gray-500">Direct from mandi & brands</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-2">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center flex-shrink-0">
                <FiCheckCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-gray-900 text-xs sm:text-sm">100% Fresh & Authentic</p>
                <p className="text-[11px] text-gray-500">No-questions return guarantee</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-2">
              <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center flex-shrink-0">
                <FiHeadphones className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-gray-900 text-xs sm:text-sm">24x7 Customer Care</p>
                <p className="text-[11px] text-gray-500">Live chat & phone support</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Supermarket Categories Section */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-gray-900">Explore Supermarket Aisles</h2>
            <p className="text-xs text-gray-500 mt-0.5">Top quality products handpicked for you</p>
          </div>
          <button
            onClick={() => { setSelectedCategory('All'); setPage('shop'); }}
            className="text-emerald-700 hover:text-emerald-800 font-bold text-xs flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-xl transition-colors"
          >
            See All Categories <FiArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-6 gap-3">
          {categoryCounts.map(cat => (
            <button
              key={cat.name}
              onClick={() => { setSelectedCategory(cat.name); setPage('shop'); }}
              className="bg-white rounded-2xl p-3.5 text-center hover:shadow-md hover:border-emerald-300 transition-all border border-gray-200 group flex flex-col items-center justify-center cursor-pointer"
            >
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center text-2xl mb-2 group-hover:scale-110 transition-transform">
                {cat.emoji}
              </div>
              <p className="text-xs font-bold text-gray-800 truncate w-full group-hover:text-emerald-700 transition-colors">
                {cat.name}
              </p>
              <span className="text-[10px] text-gray-400 mt-0.5">
                {cat.count} items
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Lightning Flash Deals with Live Countdown */}
      <section className="max-w-7xl mx-auto px-4 py-4">
        <div className="bg-gradient-to-r from-red-600 via-orange-600 to-amber-600 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 relative z-10">
            <div>
              <div className="inline-flex items-center gap-1.5 bg-black/30 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-2">
                <FiZap className="text-yellow-300 animate-bounce" /> Flash Supermarket Deal
              </div>
              <h2 className="text-2xl md:text-3xl font-black tracking-tight">Deal of the Hour!</h2>
              <p className="text-xs md:text-sm text-amber-100 mt-1">
                Grab exclusive discounts before time runs out.
              </p>
            </div>

            {/* Countdown Box */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-amber-200">ENDS IN:</span>
              <div className="flex items-center gap-1.5 font-mono font-black text-sm">
                <div className="bg-black/40 px-3 py-2 rounded-xl text-center min-w-[40px]">
                  <span className="text-base text-yellow-300">{String(timeLeft.hours).padStart(2, '0')}</span>
                  <span className="block text-[8px] uppercase text-gray-300 font-sans">Hrs</span>
                </div>
                <span>:</span>
                <div className="bg-black/40 px-3 py-2 rounded-xl text-center min-w-[40px]">
                  <span className="text-base text-yellow-300">{String(timeLeft.minutes).padStart(2, '0')}</span>
                  <span className="block text-[8px] uppercase text-gray-300 font-sans">Min</span>
                </div>
                <span>:</span>
                <div className="bg-black/40 px-3 py-2 rounded-xl text-center min-w-[40px]">
                  <span className="text-base text-yellow-300">{String(timeLeft.seconds).padStart(2, '0')}</span>
                  <span className="block text-[8px] uppercase text-gray-300 font-sans">Sec</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
            {flashSaleProducts.map(product => (
              <ProductCard key={product.id} product={product} setPage={setPage} setSelectedProduct={setSelectedProduct} />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products with Refresh Button */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black text-gray-900">🌟 Top Picks & Best Sellers</h2>
              <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-0.5 rounded-full">
                {products.length} Products
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">Most popular grocery, dairy, and tech items</p>
          </div>

          <div className="flex items-center gap-2">
            {/* Refresh Products Button */}
            <button
              onClick={handleManualRefresh}
              disabled={isProductsLoading || isSyncing}
              className="bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-2xs active:scale-95 cursor-pointer"
              title="Refresh Products Catalog"
            >
              <FiRefreshCw className={`w-3.5 h-3.5 ${isProductsLoading || isSyncing ? 'animate-spin text-emerald-600' : ''}`} />
              <span>Refresh Items</span>
            </button>

            <button
              onClick={() => { setSelectedCategory('All'); setPage('shop'); }}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1 transition-colors shadow-sm"
            >
              View Full Mart <FiArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {featuredProducts.map(product => (
            <ProductCard key={product.id} product={product} setPage={setPage} setSelectedProduct={setSelectedProduct} />
          ))}
        </div>
      </section>

      {/* Phones & Gadgets Section */}
      <MarketCategorySection
        title="📱 Smartphones & Mobile Accessories"
        subtitle="Latest iPhones, Samsung Galaxy & Fast Chargers"
        category="Phones"
        products={getProductsByCategory('Phones')}
        setPage={setPage}
        setSelectedCategory={setSelectedCategory}
        setSelectedProduct={setSelectedProduct}
      />

      {/* Electronics & Computers Section */}
      <MarketCategorySection
        title="💻 Computers, Gaming & Laptops"
        subtitle="Workstations, MacBooks, Accessories & Peripherals"
        category="Computers"
        products={getProductsByCategory('Computers')}
        setPage={setPage}
        setSelectedCategory={setSelectedCategory}
        setSelectedProduct={setSelectedProduct}
      />

      {/* Vehicle Accessories & Bikes */}
      <MarketCategorySection
        title="🚗 Auto Care & Vehicle Accessories"
        subtitle="Car perfumes, helmets, bike accessories & cleaning kits"
        category="Vehicle accessories"
        products={getProductsByCategory('Vehicle accessories')}
        setPage={setPage}
        setSelectedCategory={setSelectedCategory}
        setSelectedProduct={setSelectedProduct}
      />

      {/* Sports & Fitness */}
      <MarketCategorySection
        title="🏋️ Sports, Gym Equipment & Fitness"
        subtitle="Dumbbells, resistance bands, supplements & workout gear"
        category="Gym Equipment"
        products={[...getProductsByCategory('Gym Equipment', 2), ...getProductsByCategory('Sports', 2)]}
        setPage={setPage}
        setSelectedCategory={setSelectedCategory}
        setSelectedProduct={setSelectedProduct}
      />

      {/* Supermarket Value Banner */}
      <section className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-gradient-to-br from-emerald-900 to-teal-950 rounded-3xl p-8 md:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl border border-emerald-800">
          <div className="max-w-xl">
            <span className="bg-amber-400 text-emerald-950 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider">
              SUPERMARKET PROMISE
            </span>
            <h2 className="text-2xl md:text-3xl font-black mt-3 mb-2">
              Order Groceries & Essentials in 15 Minutes
            </h2>
            <p className="text-emerald-200 text-sm leading-relaxed">
              We deliver your favorite daily necessities, farm fresh veggies, dairy, electronics, and snacks with contactless delivery right to your door in Chennai ({deliveryLocation.pincode}).
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <button
              onClick={() => { setSelectedCategory('All'); setPage('shop'); }}
              className="bg-amber-400 hover:bg-amber-300 text-emerald-950 font-black px-6 py-3.5 rounded-2xl text-sm transition-all shadow-lg text-center"
            >
              Start Supermarket Order 🛒
            </button>
            <button
              onClick={() => setPage('deals')}
              className="bg-white/10 hover:bg-white/20 text-white font-bold px-6 py-3.5 rounded-2xl text-sm border border-white/20 transition-all text-center"
            >
              Check Deals 🔥
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

// Reusable Marketplace Category Section
function MarketCategorySection({
  title,
  subtitle,
  category,
  products,
  setPage,
  setSelectedCategory,
  setSelectedProduct,
}: {
  title: string;
  subtitle: string;
  category: string;
  products: Product[];
  setPage: (page: string) => void;
  setSelectedCategory: (cat: string) => void;
  setSelectedProduct: (product: Product) => void;
}) {
  if (products.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-black text-gray-900">{title}</h2>
          <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>
        </div>
        <button
          onClick={() => { setSelectedCategory(category); setPage('shop'); }}
          className="text-emerald-700 hover:text-emerald-800 font-bold text-xs flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-xl transition-colors"
        >
          See All <FiArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {products.map(product => (
          <ProductCard key={product.id} product={product} setPage={setPage} setSelectedProduct={setSelectedProduct} />
        ))}
      </div>
    </section>
  );
}

