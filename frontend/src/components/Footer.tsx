import { FiMail, FiPhone, FiMapPin } from 'react-icons/fi';

export default function Footer({ setPage }: { setPage: (page: string) => void }) {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 py-12">

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="bg-orange-500 rounded-lg p-1.5">
                <span className="text-white font-bold text-xl">T</span>
              </div>

              <div>
                <h3 className="text-white font-bold text-xl">
                  Tenzoo Mart
                </h3>
              </div>
            </div>

            <p className="text-sm text-gray-400 mb-4">
              Your one-stop online shop for electronics, fashion, home & kitchen.
              Quality products at amazing prices.
            </p>

            {/* Contact */}
            <div className="space-y-2 text-sm">

              {/* Email */}
              <a
                href="mailto:tenzoo435@gmail.com"
                className="flex items-center gap-2 hover:text-orange-400 transition-colors"
              >
                <FiMail className="w-4 h-4 text-orange-400" />
                tenzoo435@gmail.com
              </a>

              {/* Phone 1 */}
              <a
                href="tel:+916385855282"
                className="flex items-center gap-2 hover:text-orange-400 transition-colors"
              >
                <FiPhone className="w-4 h-4 text-orange-400" />
                +91 6385855282
              </a>

              {/* Phone 2 */}
              <a
                href="tel:+919384583682"
                className="flex items-center gap-2 hover:text-orange-400 transition-colors"
              >
                <FiPhone className="w-4 h-4 text-orange-400" />
                +91 9384583682
              </a>

              {/* Address */}
              <a
                href="https://www.google.com/maps/search/?api=1&query=Sector+12+Noida+Uttar+Pradesh"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-orange-400 transition-colors"
              >
                <FiMapPin className="w-4 h-4 text-orange-400" />
                Sector 12, Noida, Uttar Pradesh
              </a>

            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">
              Quick Links
            </h4>

            <ul className="space-y-2 text-sm">
              <li>
                <button
                  onClick={() => setPage('home')}
                  className="hover:text-orange-400 transition-colors"
                >
                  Home
                </button>
              </li>

              <li>
                <button
                  onClick={() => setPage('shop')}
                  className="hover:text-orange-400 transition-colors"
                >
                  Shop All
                </button>
              </li>

              <li>
                <button
                  onClick={() => setPage('deals')}
                  className="hover:text-orange-400 transition-colors"
                >
                  Today's Deals
                </button>
              </li>

              <li>
                <button
                  onClick={() => setPage('cart')}
                  className="hover:text-orange-400 transition-colors"
                >
                  My Cart
                </button>
              </li>

              <li>
                <button
                  onClick={() => setPage('orders')}
                  className="hover:text-orange-400 transition-colors"
                >
                  Track Orders
                </button>
              </li>
            </ul>
          </div>

          
          {/* Customer Service */}
          <div>
            <h4 className="text-white font-semibold mb-4">
              Customer Service
            </h4>

            <ul className="space-y-2 text-sm">
              <li>
                <button
                  onClick={() => setPage('help')}
                  className="hover:text-orange-400 transition-colors"
                >
                  Help Center
                </button>
              </li>

              <li>
                <button
                  onClick={() => setPage('returns')}
                  className="hover:text-orange-400 transition-colors"
                >
                  Returns & Refunds
                </button>
              </li>

              <li>
                <button
                  onClick={() => setPage('shipping')}
                  className="hover:text-orange-400 transition-colors"
                >
                  Shipping Info
                </button>
              </li>

              <li>
                <button
                  onClick={() => setPage('privacy')}
                  className="hover:text-orange-400 transition-colors"
                >
                  Privacy Policy
                </button>
              </li>

              <li>
                <button
                  onClick={() => setPage('terms')}
                  className="hover:text-orange-400 transition-colors"
                >
                  Terms of Service
                </button>
              </li>
            </ul>
          </div>

        </div>

        {/* Payment Methods */}
        <div className="border-t border-gray-800 mt-8 pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">

            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-400">
                We Accept:
              </span>

              <div className="flex items-center gap-2">
                {['💳 Visa', '💳 MasterCard', '💳 PayPal', '💳 Apple Pay'].map(
                  method => (
                    <span
                      key={method}
                      className="bg-gray-800 text-xs px-3 py-1.5 rounded-md"
                    >
                      {method}
                    </span>
                  )
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 text-sm text-gray-400">
              <span>🔒 Secure Shopping</span>
              <span>|</span>
              <span>📦 Free Returns</span>
              <span>|</span>
              <span>✅ Verified Sellers</span>
            </div>

          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-800 mt-6 pt-6 text-center text-sm text-gray-500">
          <p>
            © 2024 Tenzoo Mart. All rights reserved.
            Made with ❤️ for amazing shopping experiences.
          </p>
        </div>

      </div>
    </footer>
  );
}