interface PrivacyPageProps {
  setPage: (page: string) => void;
}

export default function PrivacyPage({ setPage }: PrivacyPageProps) {
  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-sm p-6 md:p-10">

          {/* Header */}
          <div className="text-center mb-10">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">🔒</span>
            </div>

            <h1 className="text-3xl font-bold text-gray-900">
              Privacy Policy
            </h1>

            <p className="text-gray-500 mt-2">
              Your privacy and security are important to us.
            </p>
          </div>

          {/* Information We Collect */}
          <section className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              1. Information We Collect
            </h2>

            <p className="text-gray-600 leading-7">
              When you use Tenzoo Mart, we may collect information that you
              provide while creating an account, placing an order, or
              contacting customer support.
            </p>

            <ul className="list-disc pl-5 mt-3 space-y-2 text-gray-600">
              <li>Name and contact information</li>
              <li>Delivery address</li>
              <li>Phone number and email address</li>
              <li>Order and transaction information</li>
              <li>Information you provide to customer support</li>
            </ul>
          </section>

          {/* How We Use Information */}
          <section className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              2. How We Use Your Information
            </h2>

            <p className="text-gray-600 leading-7">
              We use collected information to provide and improve our
              services, process orders, arrange deliveries, communicate
              with customers, and provide customer support.
            </p>
          </section>

          {/* Account Security */}
          <section className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              3. Account Security
            </h2>

            <p className="text-gray-600 leading-7">
              Please keep your account credentials private and use a strong
              password. If you believe your account has been accessed without
              permission, contact customer support.
            </p>
          </section>

          {/* Payments */}
          <section className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              4. Payment Information
            </h2>

            <p className="text-gray-600 leading-7">
              Payment information is handled through the payment process
              provided during checkout. We use appropriate security measures
              to help protect transaction-related information.
            </p>
          </section>

          {/* Cookies */}
          <section className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              5. Cookies and Website Usage
            </h2>

            <p className="text-gray-600 leading-7">
              Tenzoo Mart may use browser storage or similar technologies to
              remember preferences, maintain sessions, and improve the
              shopping experience.
            </p>
          </section>

          {/* Third Parties */}
          <section className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              6. Sharing Information
            </h2>

            <p className="text-gray-600 leading-7">
              Information may be shared with service providers when necessary
              to complete orders, process payments, deliver products, or
              provide requested services.
            </p>
          </section>

          {/* Updates */}
          <section className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              7. Policy Updates
            </h2>

            <p className="text-gray-600 leading-7">
              This Privacy Policy may be updated when our services or
              practices change. Updated information will be made available
              on this page.
            </p>
          </section>

          {/* Contact */}
          <section className="bg-orange-50 border border-orange-100 rounded-2xl p-5 mb-8">
            <h2 className="text-lg font-bold text-gray-900 mb-2">
              Questions About Privacy?
            </h2>

            <p className="text-gray-600 text-sm leading-6">
              If you have questions about this Privacy Policy or how your
              information is handled, please contact Tenzoo Mart Customer
              Support.
            </p>
          </section>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => setPage('help')}
              className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl transition-colors"
            >
              Contact Support
            </button>

            <button
              onClick={() => setPage('home')}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-xl transition-colors"
            >
              Back to Home
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}