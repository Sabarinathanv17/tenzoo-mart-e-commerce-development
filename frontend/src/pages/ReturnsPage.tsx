interface ReturnsPageProps {
  setPage: (page: string) => void;
}

export default function ReturnsPage({ setPage }: ReturnsPageProps) {
  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-4xl mx-auto px-4">

        <div className="bg-white rounded-2xl shadow-sm p-6 md:p-10">

          <h1 className="text-3xl font-bold text-gray-900">
            Returns & Refunds
          </h1>

          <p className="text-gray-500 mt-2 mb-8">
            Tenzoo Mart returns and refund information
          </p>

          <div className="space-y-6">

            <section>
              <h2 className="text-xl font-semibold text-gray-800">
                Return Eligibility
              </h2>
              <p className="text-gray-600 mt-2">
                Products can be returned when they are eligible according
                to the product and order return conditions.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-800">
                Damaged or Wrong Product
              </h2>
              <p className="text-gray-600 mt-2">
                If you receive a damaged, defective, or incorrect product,
                please contact Tenzoo Mart customer support with your order
                details.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-800">
                Refunds
              </h2>
              <p className="text-gray-600 mt-2">
                Once an eligible return is approved and processed, the
                applicable refund will be initiated according to the
                payment method and order conditions.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-800">
                Return Process
              </h2>

              <div className="mt-3 space-y-3">
                <div className="border rounded-xl p-4">
                  <b>1. Contact Support</b>
                  <p className="text-sm text-gray-500 mt-1">
                    Provide your order details and reason for return.
                  </p>
                </div>

                <div className="border rounded-xl p-4">
                  <b>2. Return Review</b>
                  <p className="text-sm text-gray-500 mt-1">
                    Our team will review the return request.
                  </p>
                </div>

                <div className="border rounded-xl p-4">
                  <b>3. Product Collection</b>
                  <p className="text-sm text-gray-500 mt-1">
                    If approved, the applicable return process will be
                    arranged.
                  </p>
                </div>

                <div className="border rounded-xl p-4">
                  <b>4. Refund</b>
                  <p className="text-sm text-gray-500 mt-1">
                    The eligible refund will be processed after the return
                    is completed.
                  </p>
                </div>
              </div>
            </section>

          </div>

          <div className="mt-8 flex gap-3">
            <button
              onClick={() => setPage('help')}
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-5 py-3 rounded-xl"
            >
              Contact Support
            </button>

            <button
              onClick={() => setPage('home')}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold px-5 py-3 rounded-xl"
            >
              Back to Home
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}