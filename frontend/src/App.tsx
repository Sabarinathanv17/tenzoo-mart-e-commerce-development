import { useState, useEffect } from 'react';
import { useStore } from './store/useStore';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import AuthPage from './pages/AuthPage';
import OrdersPage from './pages/OrdersPage';
import ProfilePage from './pages/ProfilePage';
import AdminPage from './pages/AdminPage';
import DealsPage from './pages/DealsPage';
import DeliveryDashboardPage from './pages/DeliveryDashboardPage';
import DeliveryBoyRegisterPage from './pages/deliveryboyregister';
import HelpCenterPage from './pages/HelpCenterPage';
import ReturnsPage from './pages/ReturnsPage';
import ShippingPage from './pages/ShippingPage';
import PrivacyPage from './pages/PrivacyPage';
import TermsPage from './pages/TermsPage';
import { Product } from './types';
import { Toaster } from 'react-hot-toast';

export default function App() {
  const { currentUser, currentEmployee } = useStore();
  const initialPage = currentUser
    ? currentUser.role === 'admin' ? 'admin' :
      currentUser.role === 'delivery_boy' ? 'delivery-dashboard' : 'home'
    : currentEmployee ? 'admin' : 'home';
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Scroll to top on page change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  const setPage = (page: string) => {
    setCurrentPage(page);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage setPage={setPage} setSelectedProduct={setSelectedProduct} />;
      case 'shop':
        return <ShopPage setPage={setPage} setSelectedProduct={setSelectedProduct} />;
      case 'product':
        return selectedProduct ?
          <ProductPage product={selectedProduct} setPage={setPage} setSelectedProduct={setSelectedProduct} /> :
          <HomePage setPage={setPage} setSelectedProduct={setSelectedProduct} />;
      case 'cart':
        return <CartPage setPage={setPage} />;
      case 'checkout':
        return <CheckoutPage setPage={setPage} />;
      case 'login':
        return <AuthPage setPage={setPage} defaultMode="login" />;
      case 'register':
        return <AuthPage setPage={setPage} defaultMode="register" />;
      case 'orders':
        return <OrdersPage setPage={setPage} />;
      case 'profile':
        return <ProfilePage setPage={setPage} />;
      case 'admin':
        return <AdminPage setPage={setPage} />;
      case 'deals':
        return <DealsPage setPage={setPage} setSelectedProduct={setSelectedProduct} />;
      case 'delivery-dashboard':
        return <DeliveryDashboardPage setPage={setPage} />;
      case 'deliveryboyregister':
        return <DeliveryBoyRegisterPage setPage={setPage} />;
      case 'help':
        return <HelpCenterPage setPage={setPage} />;
      case 'returns':
        return <ReturnsPage setPage={setPage} />;
      case 'shipping':
        return <ShippingPage setPage={setPage} />;
      case 'privacy':
        return <PrivacyPage setPage={setPage} />;
      case 'terms':
        return <TermsPage setPage={setPage} />;
      default:
        return <HomePage setPage={setPage} setSelectedProduct={setSelectedProduct} />;
    }
  };

  const showHeaderFooter = !['login'].includes(currentPage);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Toaster position="top-right" reverseOrder={false} toastOptions={{ duration: 3500 }} />
      {showHeaderFooter && <Header currentPage={currentPage} setPage={setPage} />}
      <main className="flex-1">
        {renderPage()}
      </main>
      {showHeaderFooter && <Footer setPage={setPage} />}
    </div>
  );
}

