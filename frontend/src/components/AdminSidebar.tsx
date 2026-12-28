import { FiBarChart2, FiPackage, FiBox, FiHeart, FiGift, FiUsers, FiUserPlus, FiBriefcase } from 'react-icons/fi';
import React from 'react';

interface AdminSidebarProps {
  activeTab: string;
  setPage: (page: string) => void;
}

export default function AdminSidebar({ activeTab, setPage }: AdminSidebarProps) {
  const tabs = [
    { id: 'overview', label: 'Dashboard', icon: FiBarChart2 },
    { id: 'orders', label: 'Orders', icon: FiPackage },
    { id: 'products', label: 'Menu Items', icon: FiBox },
    { id: 'feedback', label: 'Feedback', icon: FiHeart },
    { id: 'notifications', label: 'Notifications', icon: FiGift },
    { id: 'users', label: 'Users', icon: FiUsers },
  ];

  return (
    <nav className="w-64 h-screen bg-white border-r border-gray-200 p-4 hidden md:block">
      <h2 className="text-xl font-bold mb-6 text-gray-800">Admin Panel</h2>
      <ul className="space-y-2">
        {tabs.map(tab => (
          <li key={tab.id}>
            <button
              onClick={() => setPage(tab.id)}
              className={`flex items-center w-full px-3 py-2 rounded-lg transition-colors text-sm ${
                activeTab === tab.id ? 'bg-emerald-500 text-white' : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <tab.icon className="w-4 h-4 mr-2" />
              {tab.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
