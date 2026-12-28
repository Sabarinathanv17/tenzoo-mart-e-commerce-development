import { useState } from 'react';
import { useStore } from '../store/useStore';
import { RedeemCode } from '../types';
import { formatPrice } from '../utils/format';
import { FiGift, FiPlus, FiTrash2, FiCheck, FiX, FiCopy, FiZap } from 'react-icons/fi';
import { toast } from 'react-hot-toast';

export default function RedeemCodeManager() {
  const { currentUser, redeemCodes, addRedeemCode, toggleRedeemCodeStatus, deleteRedeemCode } = useStore();

  const isAuthorized = currentUser?.role === 'admin' || currentUser?.role === 'employee';

  const [codeName, setCodeName] = useState('');
  const [discountAmount, setDiscountAmount] = useState<number>(100);
  const [minOrderValue, setMinOrderValue] = useState<number>(299);
  const [maxUses, setMaxUses] = useState<number>(100);
  const [expiryDays, setExpiryDays] = useState<number>(30);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isAuthorized) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl text-center">
        <h3 className="font-bold text-lg mb-1">Access Restricted 🔒</h3>
        <p className="text-sm">Only Administrators and Authorized Employees can generate and manage redeem codes.</p>
      </div>
    );
  }

  const PRESET_PRICES = [50, 100, 200, 500, 1000];

  const generateRandomCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let result = 'TZ-';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCodeName(result);
  };

  const handleCreateCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!codeName.trim()) {
      toast.error('Please enter a Redeem Code string or click Auto-Generate');
      return;
    }
    if (discountAmount <= 0) {
      toast.error('Please select or enter a valid discount amount');
      return;
    }

    setIsSubmitting(true);

    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + expiryDays);

    const newCode: RedeemCode = {
      id: 'RC-' + Date.now().toString(36).toUpperCase(),
      code: codeName.trim().toUpperCase(),
      discountAmount,
      minOrderValue: minOrderValue || 0,
      maxUses: maxUses || 100,
      usedCount: 0,
      expiryDate: expiryDate.toISOString().split('T')[0],
      createdRole: currentUser.role === 'admin' ? 'admin' : 'employee',
      createdByName: currentUser.name || 'Store Staff',
      createdAt: new Date().toISOString(),
      isActive: true,
      usedByUsers: [],
    };

    addRedeemCode(newCode);
    setCodeName('');
    setIsSubmitting(false);
  };

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success(`Code "${code}" copied to clipboard! 📋`);
  };

  return (
    <div className="space-y-6">
      {/* Creation Box */}
      <div className="bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 text-white rounded-3xl p-6 shadow-xl border border-emerald-800/40">
        <div className="flex items-center justify-between mb-4 border-b border-emerald-800/40 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center text-xl">
              <FiGift />
            </div>
            <div>
              <h3 className="font-extrabold text-lg flex items-center gap-2">
                <span>Redeem Code Generator</span>
                <span className="text-[10px] bg-emerald-500/30 text-emerald-300 font-extrabold px-2 py-0.5 rounded-full uppercase border border-emerald-400/30">
                  {currentUser.role.toUpperCase()} EXCLUSIVE
                </span>
              </h3>
              <p className="text-xs text-emerald-200/70">
                Only Admin & Employees can generate redeem codes & select discount values
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleCreateCode} className="space-y-5">
          {/* Price Selector */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-emerald-300 mb-2">
              1. Select Voucher Discount Price (Amount) 💰
            </label>
            <div className="flex flex-wrap gap-2.5 mb-3">
              {PRESET_PRICES.map((price) => (
                <button
                  key={price}
                  type="button"
                  onClick={() => setDiscountAmount(price)}
                  className={`px-4 py-2.5 rounded-xl font-black text-sm transition-all border ${
                    discountAmount === price
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400 ring-4 ring-emerald-500/30 shadow-lg scale-105'
                      : 'bg-white/10 text-white border-white/10 hover:bg-white/20'
                  }`}
                >
                  ₹{price}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-emerald-200">Or Custom Amount:</span>
              <div className="relative max-w-[140px]">
                <span className="absolute left-3 top-2.5 text-gray-400 text-xs font-bold">₹</span>
                <input
                  type="number"
                  min="1"
                  value={discountAmount}
                  onChange={(e) => setDiscountAmount(Number(e.target.value))}
                  className="w-full bg-slate-800 text-white border border-slate-700 rounded-xl pl-7 pr-3 py-2 text-xs font-bold focus:border-emerald-400 outline-hidden"
                  placeholder="Custom ₹"
                />
              </div>
            </div>
          </div>

          {/* Code String */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-emerald-300 mb-1">
                2. Redeem Code Name / String 🎟️
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={codeName}
                  onChange={(e) => setCodeName(e.target.value.toUpperCase())}
                  placeholder="e.g. FESTIVE200"
                  className="flex-1 bg-slate-800 text-white font-mono uppercase tracking-wider border border-slate-700 rounded-xl px-3 py-2 text-sm font-bold focus:border-emerald-400 outline-hidden"
                />
                <button
                  type="button"
                  onClick={generateRandomCode}
                  className="bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-bold px-3 py-2 rounded-xl border border-emerald-500/30 flex items-center gap-1 transition-colors"
                >
                  <FiZap /> Auto-Generate
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-emerald-300 mb-1">
                3. Min Order Cart Value (₹)
              </label>
              <input
                type="number"
                value={minOrderValue}
                onChange={(e) => setMinOrderValue(Number(e.target.value))}
                placeholder="0 for no minimum"
                className="w-full bg-slate-800 text-white border border-slate-700 rounded-xl px-3 py-2 text-sm font-bold focus:border-emerald-400 outline-hidden"
              />
            </div>
          </div>

          {/* Rules */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-emerald-300 mb-1">
                Max Redeem Limit (Usage Count)
              </label>
              <input
                type="number"
                value={maxUses}
                onChange={(e) => setMaxUses(Number(e.target.value))}
                className="w-full bg-slate-800 text-white border border-slate-700 rounded-xl px-3 py-2 text-sm font-bold focus:border-emerald-400 outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-emerald-300 mb-1">
                Validity Period (Days)
              </label>
              <select
                value={expiryDays}
                onChange={(e) => setExpiryDays(Number(e.target.value))}
                className="w-full bg-slate-800 text-white border border-slate-700 rounded-xl px-3 py-2 text-sm font-bold focus:border-emerald-400 outline-hidden"
              >
                <option value={7}>7 Days (1 Week)</option>
                <option value={15}>15 Days</option>
                <option value={30}>30 Days (1 Month)</option>
                <option value={90}>90 Days (3 Months)</option>
                <option value={365}>365 Days (1 Year)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-3.5 rounded-2xl transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 text-sm cursor-pointer"
          >
            <FiPlus className="w-5 h-5" />
            <span>Generate & Publish Redeem Code (₹{discountAmount})</span>
          </button>
        </form>
      </div>

      {/* Active Codes List */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center justify-between mb-4 pb-3 border-b">
          <h4 className="font-extrabold text-gray-900 flex items-center gap-2">
            <span>🎟️ Store Redeem Codes</span>
            <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full">
              {redeemCodes.length} Active Codes
            </span>
          </h4>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-gray-50 text-gray-500 uppercase tracking-wider font-extrabold border-b">
                <th className="p-3">Code String</th>
                <th className="p-3">Discount Value</th>
                <th className="p-3">Min Order</th>
                <th className="p-3">Usage</th>
                <th className="p-3">Created By</th>
                <th className="p-3">Expiry</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {redeemCodes.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50/80 transition-colors">
                  <td className="p-3 font-mono font-black text-emerald-700 text-sm">
                    <div className="flex items-center gap-1.5">
                      <span>{c.code}</span>
                      <button
                        onClick={() => copyToClipboard(c.code)}
                        className="text-gray-400 hover:text-emerald-600 p-1"
                        title="Copy code"
                      >
                        <FiCopy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="p-3 font-black text-gray-900 text-sm">
                    {formatPrice(c.discountAmount)}
                  </td>
                  <td className="p-3 text-gray-600 font-semibold">
                    {c.minOrderValue ? `₹${c.minOrderValue}` : 'None'}
                  </td>
                  <td className="p-3 font-semibold text-gray-700">
                    {c.usedCount} / {c.maxUses}
                  </td>
                  <td className="p-3">
                    <span className="font-bold text-gray-900 block">{c.createdByName}</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded uppercase ${
                      c.createdRole === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {c.createdRole}
                    </span>
                  </td>
                  <td className="p-3 text-gray-600 font-medium">{c.expiryDate}</td>
                  <td className="p-3">
                    <button
                      onClick={() => toggleRedeemCodeStatus(c.id)}
                      className={`px-2.5 py-1 rounded-full font-bold text-[11px] flex items-center gap-1 cursor-pointer ${
                        c.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {c.isActive ? <FiCheck className="w-3 h-3" /> : <FiX className="w-3 h-3" />}
                      <span>{c.isActive ? 'Active' : 'Disabled'}</span>
                    </button>
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => deleteRedeemCode(c.id)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      title="Delete code"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
