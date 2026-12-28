interface TermsPageProps {
  setPage: (page: string) => void;
}

export default function TermsPage({ setPage }: TermsPageProps) {
  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-sm p-6 md:p-10">

          {/* Header */}
          <div className="text-center mb-10">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">📜</span>
            </div>

            <h1 className="text-3xl font-bold text-gray-900">
              Terms & Conditions
            </h1>

            <p className="text-gray-500 mt-2">
              Please read these terms before using Tenzoo Mart.
            </p>
          </div>

          {/* 1 */}
          <section className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              1. Acceptance of Terms
            </h2>

            <p className="text-gray-600 leading-7">
              By accessing or using Tenzoo Mart, you agree to follow these
              Terms & Conditions. If you do not agree with these terms,
              please do not use the website or its services.
            </p>
          </section>

          {/* 2 */}
          <section className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              2. Account Responsibility
            </h2>

            <p className="text-gray-600 leading-7">
              Customers are responsible for providing accurate information
              when creating an account and placing an order. Please keep
              your account credentials secure and do not share them with
              others.
            </p>
          </section>

          {/* 3 */}
          <section className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              3. Products and Prices
            </h2>

            <p className="text-gray-600 leading-7">
              Product availability, descriptions, prices, offers, and
              discounts may change from time to time. Tenzoo Mart may
              correct pricing or product information errors when necessary.
            </p>
          </section>

          {/* 4 */}
          <section className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              4. Orders
            </h2>

            <p className="text-gray-600 leading-7">
              Orders are subject to product availability and successful
              payment or confirmation. Tenzoo Mart may cancel or modify an
              order when necessary due to availability, pricing, or other
              operational reasons.
            </p>
          </section>

          {/* 5 */}
          <section className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              5. Delivery
            </h2>

            <p className="text-gray-600 leading-7">
              Delivery times may vary depending on product availability,
              delivery location, and other circumstances. Customers should
              provide a complete and accurate delivery address and contact
              information.
            </p>
          </section>

          {/* 6 */}
          <section className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              6. Returns & Refunds
            </h2>

            <p className="text-gray-600 leading-7">
              Returns and refunds are subject to the applicable Tenzoo Mart
              return policy. Customers should review the Returns & Refunds
              page for the applicable process and conditions.
            </p>
          </section>

          {/* 7 */}
          <section className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              7. Acceptable Use
            </h2>

            <p className="text-gray-600 leading-7">
              Customers must not misuse the website, attempt unauthorized
              access, interfere with the service, or use the platform for
              unlawful activities.
            </p>
          </section>

          {/* 8 */}
          <section className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              8. Privacy
            </h2>

            <p className="text-gray-600 leading-7">
              Your use of Tenzoo Mart is also subject to our Privacy Policy,
              which explains how information may be collected and used.
            </p>
          </section>

          {/* 9 */}
          <section className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              9. Changes to These Terms
            </h2>

            <p className="text-gray-600 leading-7">
              Tenzoo Mart may update these Terms & Conditions when required.
              Updated terms will be displayed on this page.
            </p>
          </section>

          {/* Important Notice */}
          <section className="bg-orange-50 border border-orange-100 rounded-2xl p-5 mb-8">
            <h2 className="text-lg font-bold text-gray-900 mb-2">
              Need Help?
            </h2>

            <p className="text-gray-600 text-sm leading-6">
              If you have questions about these Terms & Conditions, please
              contact Tenzoo Mart Customer Support.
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