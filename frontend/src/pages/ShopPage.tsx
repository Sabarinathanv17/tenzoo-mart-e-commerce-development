import { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import ProductCard from '../components/ProductCard';
import { Product } from '../types';
import { categories } from '../data/products';

// Utility to format price in Indian Rupees
const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(price);
};
import { FiFilter, FiGrid, FiList, FiX, FiRefreshCw, FiRotateCcw } from 'react-icons/fi';
import { toast } from 'react-hot-toast';

interface ShopPageProps {
  setPage: (page: string) => void;
  setSelectedProduct: (product: Product) => void;
}

type SortOption = 'featured' | 'price-low' | 'price-high' | 'rating' | 'reviews' | 'name';

export default function ShopPage({ setPage, setSelectedProduct }: ShopPageProps) {
  const {
    getFilteredProducts, selectedCategory, setSelectedCategory, searchQuery,
    refreshProducts, isProductsLoading
  } = useStore();
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500000]);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const priceRanges: Array<{ min: number; max: number; label: string }> = [
    { min: 0, max: 500000, label: 'All Prices' },
    { min: 0, max: 200, label: 'Under ₹200' },
    { min: 200, max: 500, label: '₹200 - ₹500' },
    { min: 500, max: 1000, label: '₹500 - ₹1000' },
    { min: 1000, max: 5000, label: '₹1000 - ₹5000' },
    { min: 5000, max: 500000, label: 'Over ₹5000' },
  ];

  let filtered = getFilteredProducts().filter(
    p => p.price >= priceRange[0] && p.price <= priceRange[1]
  );

  // Sort products
  const sortProducts = (products: Product[]): Product[] => {
    const sorted = [...products];
    switch (sortBy) {
      case 'price-low': return sorted.sort((a, b) => a.price - b.price);
      case 'price-high': return sorted.sort((a, b) => b.price - a.price);
      case 'rating': return sorted.sort((a, b) => b.rating - a.rating);
      case 'reviews': return sorted.sort((a, b) => b.reviews - a.reviews);
      case 'name': return sorted.sort((a, b) => a.name.localeCompare(b.name));
      default: return sorted;
    }
  };

  filtered = sortProducts(filtered);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshProducts();
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success('Product catalog refreshed!');
    }, 400);
  };

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setPriceRange([0, 500000]);
    setSortBy('featured');
    toast.success('Filters reset to default');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-gray-900">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Breadcrumb & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="text-xs text-gray-500 flex items-center gap-2">
            <button onClick={() => setPage('home')} className="hover:text-emerald-700 font-bold">Mart Home</button>
            <span>/</span>
            <span className="text-gray-900 font-bold">
              {selectedCategory === 'All' ? 'All Aisles & Items' : selectedCategory}
            </span>
            {searchQuery && (
              <>
                <span>/</span>
                <span className="text-emerald-700 font-bold">"{searchQuery}"</span>
              </>
            )}
          </div>

          {/* Refresh & Reset Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleRefresh}
              disabled={isRefreshing || isProductsLoading}
              className="bg-white hover:bg-emerald-50 border border-gray-300 text-gray-700 hover:text-emerald-800 font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition-all active:scale-95 cursor-pointer"
              title="Refresh Products"
            >
              <FiRefreshCw className={`w-3.5 h-3.5 ${isRefreshing || isProductsLoading ? 'animate-spin text-emerald-600' : ''}`} />
              <span>Refresh</span>
            </button>

            <button
              onClick={handleResetFilters}
              className="bg-white hover:bg-gray-100 border border-gray-300 text-gray-600 font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition-all active:scale-95 cursor-pointer"
              title="Reset Filters"
            >
              <FiRotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="flex gap-6">
          {/* Sidebar Filters */}
          <aside className={`${showFilters ? 'fixed inset-0 z-50 bg-black/50 lg:relative lg:bg-transparent' : 'hidden'} lg:block w-64 flex-shrink-0`}>
            <div className={`${showFilters ? 'absolute right-0 top-0 h-full w-80 bg-white p-6 overflow-y-auto lg:relative lg:w-auto' : ''} bg-white rounded-2xl shadow-xs border border-gray-200 p-5 space-y-6`}>
              <div className="flex items-center justify-between lg:hidden">
                <h3 className="font-bold text-lg">Filters</h3>
                <button onClick={() => setShowFilters(false)}>
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              {/* Categories */}
              <div>
                <h4 className="font-bold text-gray-900 text-xs uppercase tracking-wider mb-3">Supermarket Aisles</h4>
                <div className="space-y-1.5">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center justify-between ${
                        selectedCategory === cat ? 'bg-emerald-100 text-emerald-900 font-bold' : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <span>{cat}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div>
                <h4 className="font-bold text-gray-900 text-xs uppercase tracking-wider mb-3">Price Range</h4>
                <div className="space-y-2">
                  {priceRanges.map((range) => (
                    <label key={range.label} className="flex items-center gap-2 cursor-pointer text-xs font-medium text-gray-700">
                      <input
                        type="radio"
                        name="price"
                        checked={priceRange[0] === range.min && priceRange[1] === range.max}
                        onChange={() => setPriceRange([range.min, range.max])}
                        className="text-emerald-600 focus:ring-emerald-500"
                      />
                      <span>{range.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1">
            {/* Toolbar */}
            <div className="bg-white rounded-2xl shadow-xs border border-gray-200 p-4 mb-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowFilters(true)}
                  className="lg:hidden flex items-center gap-1 text-xs font-bold bg-gray-100 px-3 py-2 rounded-xl hover:bg-gray-200"
                >
                  <FiFilter className="w-4 h-4" /> Filters
                </button>
                <p className="text-xs text-gray-600">
                  Showing <span className="font-black text-gray-900">{filtered.length}</span> items
                </p>
              </div>
              <div className="flex items-center gap-3">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="text-xs font-semibold border rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                >
                  <option value="featured">Featured / Best Seller</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                  <option value="reviews">Most Popular</option>
                  <option value="name">Name A-Z</option>
                </select>
                <div className="hidden sm:flex items-center gap-1 bg-gray-100 rounded-xl p-1">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-1.5 rounded-lg ${viewMode === 'grid' ? 'bg-white shadow-xs text-emerald-800' : 'text-gray-500'}`}
                  >
                    <FiGrid className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-1.5 rounded-lg ${viewMode === 'list' ? 'bg-white shadow-xs text-emerald-800' : 'text-gray-500'}`}
                  >
                    <FiList className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Products */}
            {filtered.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-6xl mb-4">🔍</p>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">No products found</h3>
                <p className="text-gray-500">Try adjusting your search or filters</p>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map(product => (
                  <ProductCard key={product.id} product={product} setPage={setPage} setSelectedProduct={setSelectedProduct} />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {filtered.map(product => (
                  <div key={product.id} className="bg-white rounded-xl shadow-sm p-4 flex gap-4 hover:shadow-md transition-shadow">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-40 h-40 object-cover rounded-lg flex-shrink-0 cursor-pointer"
                      onClick={() => { setSelectedProduct(product); setPage('product'); }}
                    />
                    <div className="flex-1">
                      <p className="text-xs text-gray-500 uppercase">{product.category}</p>
                      <h3
                        className="font-semibold text-lg text-gray-800 hover:text-orange-600 cursor-pointer"
                        onClick={() => { setSelectedProduct(product); setPage('product'); }}
                      >
                        {product.name}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">{product.description}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-yellow-400">{'★'.repeat(Math.floor(product.rating))}</span>
                        <span className="text-sm text-gray-500">({product.reviews})</span>
                      </div>
                      <div className="flex items-center gap-3 mt-2">
                        <span className="text-2xl font-bold text-gray-900">{formatPrice(product.price)}</span>
                        {product.originalPrice > product.price && (
                          <span className="text-sm text-gray-400 line-through">{formatPrice(product.originalPrice)}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
