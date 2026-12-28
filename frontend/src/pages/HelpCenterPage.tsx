import { FiMail, FiPhone, FiMessageCircle, FiHelpCircle } from 'react-icons/fi';

interface HelpCenterPageProps {
  setPage: (page: string) => void;
}

export default function HelpCenterPage({ setPage }: HelpCenterPageProps) {
  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-5xl mx-auto px-4">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiHelpCircle className="w-8 h-8 text-orange-500" />
          </div>

          <h1 className="text-3xl font-bold text-gray-900">
            Help Center
          </h1>

          <p className="text-gray-500 mt-2">
            Need help with your Tenzoo Mart order? We are here to help.
          </p>
        </div>

        {/* Contact Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">

          <a
            href="tel:+916385855282"
            className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow"
          >
            <FiPhone className="w-7 h-7 text-orange-500 mb-4" />

            <h2 className="font-semibold text-lg text-gray-900">
              Call Support
            </h2>

            <p className="text-gray-500 text-sm mt-2">
              +91 6385855282
            </p>
          </a>

          <a
            href="mailto:tenzoo435@gmail.com"
            className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow"
          >
            <FiMail className="w-7 h-7 text-orange-500 mb-4" />

            <h2 className="font-semibold text-lg text-gray-900">
              Email Support
            </h2>

            <p className="text-gray-500 text-sm mt-2">
              tenzoo435@gmail.com
            </p>
          </a>

          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <FiMessageCircle className="w-7 h-7 text-orange-500 mb-4" />

            <h2 className="font-semibold text-lg text-gray-900">
              Customer Support
            </h2>

            <p className="text-gray-500 text-sm mt-2">
              Available for order and shopping assistance.
            </p>
          </div>

        </div>

        {/* Common Questions */}
        <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">
            How can we help?
          </h2>

          <div className="space-y-4">

            <div className="border rounded-xl p-4">
              <h3 className="font-semibold text-gray-800">
                Where is my order?
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Open your Orders section to check your order status and
                tracking information.
              </p>
            </div>

            <div className="border rounded-xl p-4">
              <h3 className="font-semibold text-gray-800">
                I received a damaged product.
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Contact our support team with your order details so we can
                assist you with the return or replacement process.
              </p>
            </div>

            <div className="border rounded-xl p-4">
              <h3 className="font-semibold text-gray-800">
                How can I return a product?
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Check our Returns & Refunds section for the applicable
                return information.
              </p>
            </div>

          </div>
        </div>

        {/* Back Button */}
        <div className="text-center mt-8">
          <button
            onClick={() => setPage('home')}
            className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
          >
            Back to Home
          </button>
        </div>

      </div>
    </div>
  );
}