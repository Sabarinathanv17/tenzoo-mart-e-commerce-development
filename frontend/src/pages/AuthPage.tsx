import { useState } from 'react';
import { useStore } from '../store/useStore';
import { 
  FiMail, 
  FiLock, 
  FiUser, 
  FiEye, 
  FiEyeOff, 
  FiArrowLeft, 
  FiCheckCircle, 
  FiShield, 
  FiTruck, 
  FiShoppingBag,
  FiZap,
  FiAward
} from 'react-icons/fi';

interface AuthPageProps {
  setPage: (page: string) => void;
  defaultMode?: 'login' | 'register';
}

export default function AuthPage({ setPage, defaultMode = 'login' }: AuthPageProps) {
  const { login, register, users } = useStore();

  const [isLogin, setIsLogin] = useState(defaultMode === 'register' ? false : true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (isLogin) {
        const result = await login(email, password);
        if (result) {
          if (result.employee) {
            setPage('admin');
          } else if (result.user?.role === 'admin') {
            setPage('admin');
          } else if (result.user?.role === 'delivery_boy') {
            setPage('delivery-dashboard');
          } else {
            setPage('home');
          }
        } else {
          setError('Invalid email or password. Please check your credentials or try a Demo account.');
        }
      } else {
        if (!name.trim() || !email.trim() || !password) {
          setError('Please fill in all required fields.');
          return;
        }
        if (password.length < 6) {
          setError('Password must be at least 6 characters.');
          return;
        }
        const user = await register(name, email, password);
        if (user) {
          setPage('home');
        } else {
          setError('An account with this email already exists.');
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setIsLogin(true);
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center relative overflow-hidden font-sans selection:bg-emerald-500 selection:text-white">
      {/* Dynamic Background Glow Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-emerald-500/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-teal-500/20 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-[40%] right-[30%] w-[350px] h-[350px] bg-amber-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Top Navigation Bar */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-2 flex items-center justify-between">
        <button
          onClick={() => setPage('home')}
          className="group inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-emerald-400 bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800/80 px-4 py-2 rounded-xl backdrop-blur-md transition-all shadow-sm"
        >
          <FiArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          <span>Back to Store</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Live Supermarket Server
          </span>
        </div>
      </div>

      {/* Main Authentication Container */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 flex items-center justify-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 bg-slate-900/90 border border-slate-800/80 rounded-3xl shadow-2xl overflow-hidden backdrop-blur-xl">
          
          {/* LEFT SIDE: Brand Showcase & Market Experience (Hidden on small screens) */}
          <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-br from-emerald-900/90 via-slate-900 to-slate-950 p-10 flex-col justify-between border-r border-slate-800/80 relative overflow-hidden">
            {/* Background Decorative patterns */}
            <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px] opacity-15" />
            
            {/* Brand Logo & Tagline */}
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/30 text-white font-extrabold text-2xl tracking-wider">
                  T
                </div>
                <div>
                  <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-1.5">
                    TENZOO <span className="text-emerald-400">MART</span>
                  </h1>
                  <p className="text-xs uppercase tracking-widest text-emerald-300/80 font-semibold">
                    Supermarket & Express Mart
                  </p>
                </div>
              </div>

              <h2 className="text-3xl font-extrabold text-white leading-tight mb-4">
                Fresh Groceries & Daily Needs, <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300">Delivered in Minutes.</span>
              </h2>
              <p className="text-sm text-slate-300/90 leading-relaxed">
                Join thousands of happy families enjoying fresh farm veggies, daily dairy, snacks, and exclusive supermarket flash discounts.
              </p>
            </div>

            {/* Feature Highlights / Badges */}
            <div className="relative z-10 space-y-3.5 my-8">
              <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-slate-900/70 border border-emerald-500/20 backdrop-blur-md">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 flex-shrink-0">
                  <FiZap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">10-Minute Express Delivery</h3>
                  <p className="text-xs text-slate-400">Hyper-local riders straight to your doorstep</p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-slate-900/70 border border-emerald-500/20 backdrop-blur-md">
                <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400 flex-shrink-0">
                  <FiAward className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">100% Quality & Freshness Guarantee</h3>
                  <p className="text-xs text-slate-400">Strict quality audits & farm-fresh sourcing</p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-slate-900/70 border border-emerald-500/20 backdrop-blur-md">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 flex-shrink-0">
                  <FiShield className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">Secure Payments & Easy COD</h3>
                  <p className="text-xs text-slate-400">Encrypted checkout, UPI & Cash on Delivery</p>
                </div>
              </div>
            </div>

            {/* Bottom Proof Metric */}
            <div className="relative z-10 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <span className="flex -space-x-1.5">
                  <span className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center text-[10px] text-white font-bold border border-slate-900">4.9</span>
                  <span className="w-6 h-6 rounded-full bg-teal-500 flex items-center justify-center text-[10px] text-white font-bold border border-slate-900">★</span>
                </span>
                <span className="text-slate-300 font-medium">Over 25,000+ Verified Orders</span>
              </div>
              <span className="text-emerald-400 font-semibold">ISO 9001 Certified</span>
            </div>
          </div>

          {/* RIGHT SIDE: Auth Form */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
            
            {/* Mobile Header Logo (Visible only on mobile) */}
            <div className="lg:hidden flex items-center justify-center gap-2.5 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white font-bold text-xl shadow-md">
                T
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-white">TENZOO MART</h1>
                <p className="text-[10px] uppercase tracking-wider text-emerald-400 font-semibold">Supermarket</p>
              </div>
            </div>

            {/* Mode Switcher Tabs */}
            <div className="flex bg-slate-950/80 p-1.5 rounded-2xl border border-slate-800 mb-6">
              <button
                type="button"
                onClick={() => { setIsLogin(true); setError(''); }}
                className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all duration-200 flex items-center justify-center gap-2 ${
                  isLogin
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <FiLock className="w-4 h-4" />
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setIsLogin(false); setError(''); }}
                className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all duration-200 flex items-center justify-center gap-2 ${
                  !isLogin
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <FiUser className="w-4 h-4" />
                Create Account
              </button>
            </div>

            {/* Heading & Subtitle */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white tracking-tight">
                {isLogin ? 'Welcome Back!' : 'Join Tenzoo Mart Family'}
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                {isLogin 
                  ? 'Enter your login credentials to access your orders and discounts.' 
                  : 'Sign up in 30 seconds to enjoy free delivery on your first 3 orders.'}
              </p>
            </div>


            {/* Error Message Pill */}
            {error && (
              <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-start gap-3 animate-shake">
                <span className="mt-0.5 text-base">⚠️</span>
                <div>
                  <p className="font-semibold">Authentication Notice</p>
                  <p className="text-xs text-red-300/90 mt-0.5">{error}</p>
                </div>
              </div>
            )}

            {/* Main Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Full Name (Only for Registration) */}
              {!isLogin && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-400 transition-colors">
                      <FiUser className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Vignesh Waran"
                      className="w-full pl-10 pr-4 py-3 bg-slate-950/70 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                      required={!isLogin}
                    />
                  </div>
                </div>
              )}

              {/* Email Input */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Email Address
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-400 transition-colors">
                    <FiMail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-4 py-3 bg-slate-950/70 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                    required
                  />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Password
                  </label>
                  {isLogin && (
                    <button
                      type="button"
                      onClick={() => setError('Password reset instructions have been simulated. Try using quick demo accounts below.')}
                      className="text-xs text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-400 transition-colors">
                    <FiLock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isLogin ? '••••••••' : 'Minimum 6 characters'}
                    className="w-full pl-10 pr-11 py-3 bg-slate-950/70 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-200 transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me & Terms Checkbox */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-800 bg-slate-950 text-emerald-500 focus:ring-emerald-500/20 focus:ring-offset-0 transition-colors"
                  />
                  <span className="text-xs text-slate-300">Remember this device</span>
                </label>

                {!isLogin && (
                  <span className="text-[11px] text-slate-400">
                    By signing up you accept our <span className="text-emerald-400 underline">Terms</span>
                  </span>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 py-3.5 px-4 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all duration-200 flex items-center justify-center gap-2 text-sm tracking-wide active:scale-[0.99]"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    <span>{isLogin ? 'Authenticating Securely...' : 'Creating Supermarket Account...'}</span>
                  </>
                ) : (
                  <>
                    <span>{isLogin ? 'Sign In to Supermarket' : 'Complete Registration & Start Shopping'}</span>
                    <FiArrowLeft className="w-4 h-4 rotate-180" />
                  </>
                )}
              </button>
            </form>

            {/* Quick 1-Click Demo Accounts Section */}
            <div className="mt-8 pt-6 border-t border-slate-800/80">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <FiZap className="w-3.5 h-3.5 text-amber-400" />
                  Quick 1-Click Role Login
                </p>
                <span className="text-[10px] text-slate-500 font-mono">Instant Demo Access</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {/* Admin Master */}
                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin@tenzoo.com', 'admin123')}
                  className="p-3 rounded-xl bg-purple-950/40 hover:bg-purple-900/60 border border-purple-500/40 text-left transition-all group flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-xs">👑</span>
                      <p className="text-xs font-bold text-purple-200 group-hover:text-white">Admin Master</p>
                    </div>
                    <span className="text-[10px] bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-md font-semibold">Admin</span>
                  </div>
                  <div className="text-[11px] text-slate-300 font-mono bg-purple-950/60 p-1.5 rounded-lg border border-purple-500/20 space-y-0.5">
                    <p><span className="text-purple-400 font-bold">ID:</span> admin@tenzoo.com</p>
                    <p><span className="text-emerald-400 font-bold">🔑 Pass:</span> admin123</p>
                  </div>
                </button>

                {/* Kishore Admin */}
                <button
                  type="button"
                  onClick={() => handleQuickLogin('kishore47@gmail.com', 'kissa47')}
                  className="p-3 rounded-xl bg-blue-950/40 hover:bg-blue-900/60 border border-blue-500/40 text-left transition-all group flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-xs">⚡</span>
                      <p className="text-xs font-bold text-blue-200 group-hover:text-white">Kishore Admin</p>
                    </div>
                    <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-md font-semibold">Admin</span>
                  </div>
                  <div className="text-[11px] text-slate-300 font-mono bg-blue-950/60 p-1.5 rounded-lg border border-blue-500/20 space-y-0.5">
                    <p><span className="text-blue-400 font-bold">ID:</span> kishore47@gmail.com</p>
                    <p><span className="text-emerald-400 font-bold">🔑 Pass:</span> kissa47</p>
                  </div>
                </button>

                {/* Kishore Customer */}
                <button
                  type="button"
                  onClick={() => handleQuickLogin('john@example.com', 'user123')}
                  className="p-3 rounded-xl bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-500/40 text-left transition-all group flex flex-col justify-between sm:col-span-2"
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">🛒</span>
                      <p className="text-xs font-bold text-emerald-200 group-hover:text-white">Kishore Customer</p>
                    </div>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-md font-semibold">Customer</span>
                  </div>
                  <div className="text-[11px] text-slate-300 font-mono bg-emerald-950/60 p-1.5 rounded-lg border border-emerald-500/20 flex items-center justify-between">
                    <p><span className="text-emerald-400 font-bold">ID:</span> john@example.com</p>
                    <p><span className="text-emerald-400 font-bold">🔑 Pass:</span> user123</p>
                  </div>
                </button>

                {/* Employee / Staff Member */}
                <button
                  type="button"
                  onClick={() => handleQuickLogin('mike@tenzoo.com', 'emp123')}
                  className="p-3 rounded-xl bg-teal-950/40 hover:bg-teal-900/60 border border-teal-500/40 text-left transition-all group flex flex-col justify-between sm:col-span-2"
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold text-xs">👔</span>
                      <p className="text-xs font-bold text-teal-200 group-hover:text-white">Mike Wilson (Shipping Staff)</p>
                    </div>
                    <span className="text-[10px] bg-teal-500/20 text-teal-300 px-2 py-0.5 rounded-md font-semibold">Employee</span>
                  </div>
                  <div className="text-[11px] text-slate-300 font-mono bg-teal-950/60 p-1.5 rounded-lg border border-teal-500/20 flex items-center justify-between">
                    <p><span className="text-teal-400 font-bold">ID:</span> mike@tenzoo.com</p>
                    <p><span className="text-emerald-400 font-bold">🔑 Pass:</span> emp123</p>
                  </div>
                </button>
              </div>

              {/* Delivery Fleet Section - ALL Delivery Boys with ID & Password */}
              <div className="mt-4">
                <p className="text-[11px] font-black uppercase tracking-wider text-amber-400 mb-2 flex items-center gap-1.5">
                  <FiTruck className="w-3.5 h-3.5 text-amber-400" />
                  Select Delivery Boy Account ({users.filter(u => u.role === 'delivery_boy').length} Fleet Boys - Click to Login)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {users.filter(u => u.role === 'delivery_boy').map((boy) => (
                    <button
                      key={boy.id}
                      type="button"
                      onClick={() => handleQuickLogin(boy.email, boy.password || 'delivery123')}
                      className="p-3 rounded-xl bg-amber-950/40 hover:bg-amber-900/60 border border-amber-500/40 text-left transition-all group flex flex-col justify-between"
                    >
                      <div className="flex items-center justify-between w-full mb-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-xs flex-shrink-0">🛵</span>
                          <p className="text-xs font-bold text-amber-200 group-hover:text-white truncate">{boy.name}</p>
                        </div>
                        <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-md font-semibold flex-shrink-0">Rider</span>
                      </div>

                      <div className="text-[11px] text-slate-300 font-mono bg-amber-950/60 p-1.5 rounded-lg border border-amber-500/20 space-y-0.5">
                        <p className="truncate"><span className="text-amber-400 font-bold">ID:</span> {boy.email}</p>
                        <p><span className="text-emerald-400 font-bold">🔑 Pass:</span> {boy.password || 'delivery123'}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>


            </div>

            {/* Security Guarantee Footer */}
            <div className="mt-6 flex items-center justify-center gap-4 text-[11px] text-slate-400">
              <span className="flex items-center gap-1">
                <FiCheckCircle className="text-emerald-400 w-3.5 h-3.5" />
                256-Bit SSL Encrypted
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <FiShield className="text-emerald-400 w-3.5 h-3.5" />
                Anti-Fraud Protected
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <FiShoppingBag className="text-emerald-400 w-3.5 h-3.5" />
                Tenzoo Direct
              </span>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}

