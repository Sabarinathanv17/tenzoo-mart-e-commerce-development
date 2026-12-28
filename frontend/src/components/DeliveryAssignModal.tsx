import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Order, User, Employee } from '../types';
import { FiTruck, FiX, FiCheck, FiPhone, FiUser, FiMapPin, FiPackage } from 'react-icons/fi';
import { formatPrice } from '../utils/format';

interface DeliveryAssignModalProps {
  order: Order;
  isOpen: boolean;
  onClose: () => void;
}

export default function DeliveryAssignModal({ order, isOpen, onClose }: DeliveryAssignModalProps) {
  const { users, employees, assignOrderToDeliveryBoy, getAllOrders } = useStore();
  const [selectedBoyId, setSelectedBoyId] = useState<string>(order.assignedDeliveryBoyId || '');
  const [isAssigning, setIsAssigning] = useState(false);

  if (!isOpen) return null;

  // Gather all delivery partners (users with role delivery_boy or employees in delivery department)
  const deliveryUsers = users.filter(u => u.role === 'delivery_boy');
  const deliveryEmployees = employees.filter(e => e.department === 'delivery');

  // Unified list
  const deliveryPartners: Array<{
    id: string;
    name: string;
    phone: string;
    email: string;
    bike: string;
    bikeNumber: string;
    type: 'user' | 'employee';
    activeOrdersCount: number;
  }> = [
    ...deliveryUsers.map(u => ({
      id: u.id,
      name: u.name,
      phone: u.phone || '+91 98401 23456',
      email: u.email,
      bike: u.bike || 'Honda Activa 6G',
      bikeNumber: u.bikeNumber || 'TN-01-AB-1234',
      type: 'user' as const,
      activeOrdersCount: getAllOrders().filter(o => o.assignedDeliveryBoyId === u.id && o.status !== 'delivered' && o.status !== 'cancelled').length,
    })),
    ...deliveryEmployees.map(e => ({
      id: e.id,
      name: e.name,
      phone: e.phone || '+91 98401 23456',
      email: e.email,
      bike: 'Delivery Van #4',
      bikeNumber: 'TN-02-XY-9876',
      type: 'employee' as const,
      activeOrdersCount: getAllOrders().filter(o => o.assignedDeliveryBoyId === e.id && o.status !== 'delivered' && o.status !== 'cancelled').length,
    })),
  ];

  // Fallback default delivery boys if none exist yet
  if (deliveryPartners.length === 0) {
    deliveryPartners.push(
      {
        id: 'db_rajesh',
        name: 'Rajesh Kumar (Express Delivery)',
        phone: '+91 98401 23456',
        email: 'rajesh@tenzoo.com',
        bike: 'Honda Activa 6G',
        bikeNumber: 'TN-01-AB-1234',
        type: 'user',
        activeOrdersCount: 1,
      },
      {
        id: 'db_suresh',
        name: 'Suresh Raina (Fast Fleet)',
        phone: '+91 98402 34567',
        email: 'suresh@tenzoo.com',
        bike: 'Hero Splendor Plus',
        bikeNumber: 'TN-09-CD-5678',
        type: 'user',
        activeOrdersCount: 0,
      },
      {
        id: 'db_karthik',
        name: 'Karthik V (Supermarket Hero)',
        phone: '+91 98403 45678',
        email: 'karthik@tenzoo.com',
        bike: 'TVS Jupiter EV',
        bikeNumber: 'TN-14-EV-9012',
        type: 'user',
        activeOrdersCount: 2,
      }
    );
  }

  const handleAssign = (partner: typeof deliveryPartners[0]) => {
    setIsAssigning(true);
    setSelectedBoyId(partner.id);
    assignOrderToDeliveryBoy(
      order.id,
      partner.id,
      partner.name,
      partner.phone,
      partner.bike,
      partner.bikeNumber
    );
    setTimeout(() => {
      setIsAssigning(false);
      onClose();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-gray-100 flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-amber-600 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-xl">
              <FiTruck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Assign Delivery Partner</h2>
              <p className="text-xs text-orange-100">Supermarket Fast Fleet Dispatch</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-full transition-colors"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Order Preview Banner */}
        <div className="bg-emerald-50/70 p-4 border-b border-emerald-100 flex flex-wrap items-center justify-between gap-3 text-sm">
          <div className="flex items-center gap-2">
            <FiPackage className="text-emerald-600 w-5 h-5" />
            <div>
              <span className="font-mono font-black text-gray-900">{order.id}</span>
              <span className="text-gray-500 text-xs ml-2">({order.items.length} items • {formatPrice(order.totalAmount)})</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className={`text-xs font-black px-3 py-1 rounded-full ${
              order.deliverySpeed === 'superfast' ? 'bg-amber-400 text-amber-950 ring-2 ring-amber-300 animate-pulse' :
              order.deliverySpeed === 'express' ? 'bg-emerald-200 text-emerald-900 font-bold' :
              'bg-blue-100 text-blue-900 font-bold'
            }`}>
              {order.deliverySpeed === 'superfast' ? '⚡ SUPERFAST 10-MIN (₹500)' :
               order.deliverySpeed === 'express' ? '🚚 EXPRESS 30-MIN (₹200)' :
               '🛵 STANDARD FAST (FREE)'}
            </span>
          </div>
        </div>


        {/* Delivery Partner List */}
        <div className="p-6 overflow-y-auto flex-1 space-y-3">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
            Available Delivery Heroes ({deliveryPartners.length})
          </p>

          <div className="grid gap-3">
            {deliveryPartners.map((partner) => {
              const isAssigned = order.assignedDeliveryBoyId === partner.id || selectedBoyId === partner.id;
              return (
                <div
                  key={partner.id}
                  className={`p-4 rounded-xl border-2 transition-all flex items-center justify-between gap-4 ${
                    isAssigned
                      ? 'border-green-500 bg-green-50/50 shadow-sm'
                      : 'border-gray-200 hover:border-orange-300 hover:bg-orange-50/30'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg ${
                      isAssigned ? 'bg-green-600 text-white' : 'bg-orange-100 text-orange-600'
                    }`}>
                      {partner.name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-gray-900">{partner.name}</h4>
                        {isAssigned && (
                          <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                            <FiCheck /> Assigned
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mt-1">
                        <span className="flex items-center gap-1">
                          <FiPhone className="w-3 h-3 text-gray-400" /> {partner.phone}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1 font-medium text-gray-700">
                          🛵 {partner.bike} ({partner.bikeNumber})
                        </span>
                        <span>•</span>
                        <span className={`font-semibold ${partner.activeOrdersCount > 2 ? 'text-amber-600' : 'text-green-600'}`}>
                          {partner.activeOrdersCount} active {partner.activeOrdersCount === 1 ? 'order' : 'orders'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <button
                      onClick={() => handleAssign(partner)}
                      disabled={isAssigning}
                      className={`px-4 py-2 rounded-xl font-semibold text-sm transition-all flex items-center gap-2 ${
                        isAssigned
                          ? 'bg-green-600 text-white hover:bg-green-700'
                          : 'bg-orange-500 text-white hover:bg-orange-600 shadow-sm'
                      }`}
                    >
                      {isAssigned ? (
                        <>
                          <FiCheck className="w-4 h-4" /> Selected
                        </>
                      ) : (
                        <>
                          <FiTruck className="w-4 h-4" /> Assign
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 border-t flex items-center justify-between">
          <p className="text-xs text-gray-500">
            Assigning will immediately alert the delivery boy and notify the customer.
          </p>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg text-sm font-semibold text-gray-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
