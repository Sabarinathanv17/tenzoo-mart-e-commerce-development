import { useState } from 'react';
import { Product, MobileExchangeDetails } from '../types';
import { formatPrice } from '../utils/format';
import { FiX, FiCheck, FiRefreshCw, FiSmartphone, FiShield, FiAlertCircle, FiTag, FiCpu, FiHardDrive } from 'react-icons/fi';
import { toast } from 'react-hot-toast';

interface MobileExchangeModalProps {
  product: Product;
  onClose: () => void;
  onApplyExchange: (exchangeDetails: MobileExchangeDetails) => void;
}

const EXCHANGE_MODELS_DATA: Record<string, { model: string; baseValue: number; ram: string; storage: string }[]> = {
  Apple: [
    { model: 'iPhone 14 Pro Max', baseValue: 38000, ram: '6GB RAM', storage: '256GB' },
    { model: 'iPhone 14', baseValue: 28000, ram: '6GB RAM', storage: '128GB' },
    { model: 'iPhone 13 Pro', baseValue: 26000, ram: '6GB RAM', storage: '128GB' },
    { model: 'iPhone 13', baseValue: 21000, ram: '4GB RAM', storage: '128GB' },
    { model: 'iPhone 12 Pro', baseValue: 18500, ram: '6GB RAM', storage: '128GB' },
    { model: 'iPhone 12', baseValue: 14500, ram: '4GB RAM', storage: '64GB' },
    { model: 'iPhone 11', baseValue: 11000, ram: '4GB RAM', storage: '64GB' },
    { model: 'iPhone XR / SE (2nd Gen)', baseValue: 7500, ram: '3GB RAM', storage: '64GB' },
  ],
  Samsung: [
    { model: 'Galaxy S23 Ultra', baseValue: 34000, ram: '12GB RAM', storage: '256GB' },
    { model: 'Galaxy S23', baseValue: 24000, ram: '8GB RAM', storage: '128GB' },
    { model: 'Galaxy S22 Ultra', baseValue: 22000, ram: '12GB RAM', storage: '256GB' },
    { model: 'Galaxy S22 / S21 FE', baseValue: 16000, ram: '8GB RAM', storage: '128GB' },
    { model: 'Galaxy A54 / A53 5G', baseValue: 10500, ram: '8GB RAM', storage: '128GB' },
    { model: 'Galaxy M34 / M33 5G', baseValue: 7500, ram: '6GB RAM', storage: '128GB' },
  ],
  OnePlus: [
    { model: 'OnePlus 11 5G', baseValue: 24000, ram: '16GB RAM', storage: '256GB' },
    { model: 'OnePlus 10 Pro', baseValue: 17500, ram: '12GB RAM', storage: '256GB' },
    { model: 'OnePlus 10R / 9 Pro', baseValue: 14000, ram: '8GB RAM', storage: '128GB' },
    { model: 'OnePlus Nord 3 / Nord CE 3', baseValue: 10000, ram: '8GB RAM', storage: '128GB' },
    { model: 'OnePlus Nord CE 2', baseValue: 7500, ram: '6GB RAM', storage: '128GB' },
  ],
  Xiaomi: [
    { model: 'Xiaomi 13 Pro', baseValue: 25000, ram: '12GB RAM', storage: '256GB' },
    { model: 'Xiaomi 12 Pro', baseValue: 16000, ram: '8GB RAM', storage: '256GB' },
    { model: 'Redmi Note 13 Pro+', baseValue: 12000, ram: '8GB RAM', storage: '256GB' },
    { model: 'Redmi Note 12 Pro 5G', baseValue: 8500, ram: '6GB RAM', storage: '128GB' },
    { model: 'POCO X5 Pro / F4', baseValue: 8000, ram: '6GB RAM', storage: '128GB' },
  ],
  Realme: [
    { model: 'Realme 11 Pro+ 5G', baseValue: 11500, ram: '12GB RAM', storage: '256GB' },
    { model: 'Realme GT 2 Pro', baseValue: 13500, ram: '8GB RAM', storage: '128GB' },
    { model: 'Realme 10 Pro+ 5G', baseValue: 9000, ram: '8GB RAM', storage: '128GB' },
    { model: 'Realme Narzo 60 5G', baseValue: 7000, ram: '6GB RAM', storage: '128GB' },
  ],
  Google: [
    { model: 'Pixel 7 Pro', baseValue: 22000, ram: '12GB RAM', storage: '128GB' },
    { model: 'Pixel 7 / 7a', baseValue: 15500, ram: '8GB RAM', storage: '128GB' },
    { model: 'Pixel 6a / 6 Pro', baseValue: 11000, ram: '6GB RAM', storage: '128GB' },
  ]
};

export default function MobileExchangeModal({ product, onClose, onApplyExchange }: MobileExchangeModalProps) {
  const [selectedBrand, setSelectedBrand] = useState('Apple');
  const [selectedModelIndex, setSelectedModelIndex] = useState(0);
  const [condition, setCondition] = useState<'flawless' | 'good' | 'average'>('flawless');
  const [imei, setImei] = useState('');

  const brandModels = EXCHANGE_MODELS_DATA[selectedBrand] || EXCHANGE_MODELS_DATA['Apple'];
  const currentModel = brandModels[selectedModelIndex] || brandModels[0];

  // Condition Deduction Percent: Flawless = 0%, Good = 10%, Average = 25%
  const conditionDeductionPercent = condition === 'flawless' ? 0 : condition === 'good' ? 10 : 25;
  const conditionDeductionAmount = Math.round(currentModel.baseValue * (conditionDeductionPercent / 100));
  
  // Net Base Trade-in Rate
  const calculatedExchangeValue = Math.max(0, currentModel.baseValue - conditionDeductionAmount);

  // Maximum allowed discount cap (up to 85% of new phone price)
  const maxExchangeAllowed = Math.round(product.price * 0.85);
  const finalExchangeBonus = Math.min(calculatedExchangeValue, maxExchangeAllowed);

  const effectiveNewPhonePrice = Math.max(0, product.price - finalExchangeBonus);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (imei.trim() && imei.trim().length < 15) {
      toast.error('IMEI number should be 15 digits');
      return;
    }

    const exchangeData: MobileExchangeDetails = {
      brand: selectedBrand,
      model: currentModel.model,
      ram: currentModel.ram,
      storage: currentModel.storage,
      condition,
      conditionDeductionPercent,
      baseExchangeRate: currentModel.baseValue,
      exchangeValue: finalExchangeBonus,
      imei: imei.trim() || 'VERIFIED-TRADEIN',
    };

    onApplyExchange(exchangeData);
    toast.success(`🎉 Mobile Exchange Applied! You save ${formatPrice(finalExchangeBonus)}!`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full max-h-[92vh] overflow-y-auto border border-gray-100">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white p-6 rounded-t-3xl relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-gray-300 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
          >
            <FiX className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-xl text-emerald-400 shadow-md">
              <FiRefreshCw className="animate-spin-slow" />
            </div>
            <div>
              <span className="text-[10px] bg-emerald-400/20 text-emerald-300 font-black px-2 py-0.5 rounded-full uppercase tracking-wider border border-emerald-400/30">
                Official Trade-In Calculator
              </span>
              <h3 className="text-xl font-black text-white">Mobile Exchange Rate & Discount Calculator</h3>
            </div>
          </div>
          <p className="text-xs text-emerald-100/80">
            Calculate your old phone's exact RAM, Storage, and Condition rate discount on your new <strong>{product.name}</strong>!
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Step 1: Select Brand */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-gray-700 mb-2.5 flex items-center gap-1.5">
              <span>1. Select Phone Brand</span>
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {Object.keys(EXCHANGE_MODELS_DATA).map((brand) => (
                <button
                  key={brand}
                  type="button"
                  onClick={() => {
                    setSelectedBrand(brand);
                    setSelectedModelIndex(0);
                  }}
                  className={`py-2.5 px-2 rounded-xl text-xs font-extrabold border-2 transition-all cursor-pointer ${
                    selectedBrand === brand
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900 shadow-sm ring-2 ring-emerald-600/20'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {brand}
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Select Model & RAM / GB Storage */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-gray-700 mb-2 flex items-center justify-between">
              <span>2. Select Phone Model & Storage / RAM (GB)</span>
              <span className="text-[11px] text-emerald-700 font-bold">{brandModels.length} Models Listed</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-48 overflow-y-auto p-1 border rounded-2xl bg-gray-50/50">
              {brandModels.map((item, idx) => (
                <div
                  key={item.model}
                  onClick={() => setSelectedModelIndex(idx)}
                  className={`p-3 rounded-xl border-2 cursor-pointer transition-all flex items-center justify-between ${
                    selectedModelIndex === idx
                      ? 'border-emerald-600 bg-white text-emerald-950 shadow-md ring-2 ring-emerald-600/20'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div>
                    <h4 className="font-bold text-xs text-gray-900">{item.model}</h4>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-[10px] bg-blue-50 text-blue-800 font-bold px-1.5 py-0.5 rounded-md border border-blue-200">
                        {item.ram}
                      </span>
                      <span className="text-[10px] bg-purple-50 text-purple-800 font-bold px-1.5 py-0.5 rounded-md border border-purple-200">
                        {item.storage}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-200">
                    {formatPrice(item.baseValue)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Step 3: Device Physical Condition & Discount Percentage */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-gray-700 mb-2">
              3. Device Physical Condition (Deduction Rate)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'flawless', label: '✨ Flawless / Like New', rate: '0% Deduction', desc: 'No scratches, 100% full exchange value' },
                { id: 'good', label: '📱 Good Condition', rate: '-10% Deduction', desc: 'Minor scratches, 90% exchange value' },
                { id: 'average', label: '⚠️ Average Condition', rate: '-25% Deduction', desc: 'Body dents/scratches, 75% exchange value' },
              ].map((c) => (
                <div
                  key={c.id}
                  onClick={() => setCondition(c.id as 'flawless' | 'good' | 'average')}
                  className={`p-3 rounded-2xl border-2 cursor-pointer transition-all ${
                    condition === c.id
                      ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-600/20 shadow-sm'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-extrabold text-xs text-gray-900">{c.label}</h4>
                  </div>
                  <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${
                    c.id === 'flawless' ? 'bg-emerald-100 text-emerald-800' :
                    c.id === 'good' ? 'bg-amber-100 text-amber-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {c.rate}
                  </span>
                  <p className="text-[10px] text-gray-500 leading-tight mt-1.5">{c.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Step 4: IMEI Number (Optional) */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-gray-700 mb-1 flex items-center justify-between">
              <span>4. IMEI Number (Optional Verification)</span>
              <span className="text-[10px] text-gray-400 font-normal">Dial *#06# to check IMEI</span>
            </label>
            <div className="relative">
              <input
                type="text"
                maxLength={15}
                value={imei}
                onChange={(e) => setImei(e.target.value.replace(/\D/g, ''))}
                placeholder="15-digit IMEI Number"
                className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs font-mono font-bold focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-hidden"
              />
              {imei.length === 15 && (
                <span className="absolute right-3 top-2.5 text-emerald-600 font-extrabold text-xs flex items-center gap-1">
                  <FiCheck /> Verified
                </span>
              )}
            </div>
          </div>

          {/* Detailed Itemized Valuation & Financial Table */}
          <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 space-y-3.5 shadow-xl">
            <h4 className="text-xs font-black uppercase tracking-widest text-emerald-400 flex items-center gap-1.5 border-b border-slate-800 pb-2">
              <FiTag /> Itemized Exchange & Discount Calculation
            </h4>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-gray-300">
                <span>Selected Phone Model:</span>
                <span className="font-bold text-white">{selectedBrand} {currentModel.model}</span>
              </div>
              <div className="flex items-center justify-between text-gray-300">
                <span>RAM & Storage Configuration:</span>
                <span className="font-bold text-emerald-300">{currentModel.ram} • {currentModel.storage}</span>
              </div>
              <div className="flex items-center justify-between text-gray-300">
                <span>Base Exchange Value (Max Rate):</span>
                <span className="font-bold text-white">{formatPrice(currentModel.baseValue)}</span>
              </div>
              <div className="flex items-center justify-between text-amber-300 font-bold">
                <span>Condition Adjustment ({condition.toUpperCase()} - {conditionDeductionPercent}%):</span>
                <span>-{formatPrice(conditionDeductionAmount)}</span>
              </div>

              <div className="flex items-center justify-between text-emerald-400 font-black text-sm pt-2 border-t border-slate-800">
                <span>Total Trade-In Discount (Less Money):</span>
                <span>-{formatPrice(finalExchangeBonus)}</span>
              </div>
            </div>

            <hr className="border-slate-800" />

            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] text-gray-400 uppercase font-extrabold tracking-wider">New Phone Original Price</p>
                <p className="text-sm font-bold text-gray-300 line-through">{formatPrice(product.price)}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-emerald-400 uppercase font-black tracking-wider">Final Cash to Pay</p>
                <p className="text-2xl font-black text-white">{formatPrice(effectiveNewPhonePrice)}</p>
              </div>
            </div>
          </div>

          {/* Guarantee Notice */}
          <div className="flex items-start gap-2 bg-blue-50/70 p-3 rounded-xl border border-blue-100 text-blue-900 text-[11px]">
            <FiShield className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
            <p>
              <strong>Doorstep Inspection Guarantee:</strong> Our delivery executive will verify your old phone RAM, storage, and screen condition at your doorstep before accepting your trade-in.
            </p>
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border-2 border-gray-200 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-50 transition-colors text-sm cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black py-3 rounded-xl transition-all shadow-lg shadow-emerald-600/20 text-sm cursor-pointer flex items-center justify-center gap-2"
            >
              <FiCheck className="w-4 h-4" />
              <span>Confirm & Apply Exchange</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
