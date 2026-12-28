interface ShippingPageProps {
  setPage: (page: string) => void;
}

export default function ShippingPage({ setPage }: ShippingPageProps) {
  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-4xl mx-auto px-4">

        <div className="bg-white rounded-2xl shadow-sm p-6 md:p-10">

          {/* Header */}
          <div className="text-center mb-10">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">🚚</span>
            </div>

            <h1 className="text-3xl font-bold text-gray-900">
              Shipping Information
            </h1>

            <p className="text-gray-500 mt-2">
              Everything you need to know about Tenzoo Mart delivery.
            </p>
          </div>

          {/* Shipping Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">

            <div className="border rounded-2xl p-5">
              <div className="text-2xl mb-3">📦</div>

              <h2 className="text-lg font-semibold text-gray-800">
                Standard Delivery
              </h2>

              <p className="text-gray-600 text-sm mt-2">
                Your order will be carefully packed and delivered to the
                address provided during checkout.
              </p>
            </div>

            <div className="border rounded-2xl p-5">
              <div className="text-2xl mb-3">⚡</div>

              <h2 className="text-lg font-semibold text-gray-800">
                Fast Delivery
              </h2>

              <p className="text-gray-600 text-sm mt-2">
                Selected products and locations may be eligible for faster
                delivery options.
              </p>
            </div>

          </div>

          {/* Delivery Process */}
          <section className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-5">
              Delivery Process
            </h2>

            <div className="space-y-4">

              <div className="flex gap-4 border rounded-xl p-4">
                <div className="w-9 h-9 flex-shrink-0 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center font-bold">
                  1
                </div>

                <div>
                  <h3 className="font-semibold text-gray-800">
                    Order Confirmed
                  </h3>

                  <p className="text-sm text-gray-500 mt-1">
                    Once your order is placed successfully, it will be
                    prepared for processing.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 border rounded-xl p-4">
                <div className="w-9 h-9 flex-shrink-0 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center font-bold">
                  2
                </div>

                <div>
                  <h3 className="font-semibold text-gray-800">
                    Order Packed
                  </h3>

                  <p className="text-sm text-gray-500 mt-1">
                    Your products are checked and securely packed for
                    delivery.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 border rounded-xl p-4">
                <div className="w-9 h-9 flex-shrink-0 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center font-bold">
                  3
                </div>

                <div>
                  <h3 className="font-semibold text-gray-800">
                    Out for Delivery
                  </h3>

                  <p className="text-sm text-gray-500 mt-1">
                    Your order is handed over for delivery to your address.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 border rounded-xl p-4">
                <div className="w-9 h-9 flex-shrink-0 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-bold">
                  ✓
                </div>

                <div>
                  <h3 className="font-semibold text-gray-800">
                    Delivered
                  </h3>

                  <p className="text-sm text-gray-500 mt-1">
                    Your order is successfully delivered.
                  </p>
                </div>
              </div>

            </div>
          </section>

          {/* Important Information */}
          <section className="bg-orange-50 border border-orange-100 rounded-2xl p-5 mb-8">
            <h2 className="text-lg font-bold text-gray-900 mb-3">
              Important Shipping Information
            </h2>

            <ul className="space-y-2 text-sm text-gray-600 list-disc pl-5">
              <li>
                Please make sure your delivery address and phone number are
                correct before placing an order.
              </li>

              <li>
                Delivery availability and timing may vary depending on the
                product and delivery location.
              </li>

              <li>
                Some products may have different delivery conditions.
              </li>

              <li>
                You can check your order status from the Orders section.
              </li>

              <li>
                If you need help with your delivery, contact our Customer
                Support team.
              </li>
            </ul>
          </section>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">

            <button
              onClick={() => setPage('orders')}
              className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl transition-colors"
            >
              Track My Orders
            </button>

            <button
              onClick={() => setPage('help')}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-xl transition-colors"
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