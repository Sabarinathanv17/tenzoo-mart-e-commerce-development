import { useEffect, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import { useStore } from '../store/useStore';
import { formatPrice } from '../utils/format';
import { Product, Order, Employee, User } from '../types';
import DeliveryAssignModal from '../components/DeliveryAssignModal';
import {
  FiPackage, FiUsers, FiDollarSign, FiClock,
  FiPlus, FiEdit2, FiTrash2, FiTruck, FiCheck, FiX,
  FiBarChart2, FiBox, FiUserPlus, FiBriefcase,
  FiRefreshCw, FiHeart, FiGift, FiShoppingCart
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { TAMIL_NADU_DISTRICTS, TAMIL_NADU_STATE } from '../data/tamilnaduLocations';
import RedeemCodeManager from '../components/RedeemCodeManager';


const DELIVERY_BOY_API_BASE = 'http://127.0.0.1:8000/api/auth';


interface AdminPageProps {
  setPage: (page: string) => void;
}

export default function AdminPage({ setPage }: AdminPageProps) {
  const {
    currentUser, currentEmployee, products, users, employees,
    addProduct, updateProduct, deleteProduct,
    addEmployee, updateEmployee, deleteEmployee,
    addUser, updateUser, deleteUser,
    createTestOrder,
    updateOrderStatus, getAllOrders, getEmployeeById,
    assignOrderToDeliveryBoy, getDeliveryBoys,
    toggleWishlist, getWishlistProducts, getActiveCustomerCarts,
    refreshOrders, refreshProducts, refreshAllData,
    isOrdersLoading, isProductsLoading, isSyncing
  } = useStore();


  const [activeTab, setActiveTab] = useState('overview');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [acceptedBannerVisible, setAcceptedBannerVisible] = useState(false);
  const [latestAcceptedOrder, setLatestAcceptedOrder] = useState<Order | null>(null);
  const [testOrderCustomerId, setTestOrderCustomerId] = useState('');
  const [testOrderProductId, setTestOrderProductId] = useState('');
  const [testOrderMessage, setTestOrderMessage] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deliveryBoys, setDeliveryBoys] = useState<User[]>([]);
  const [showAddDeliveryBoy, setShowAddDeliveryBoy] = useState(false);
  const [deliveryBoyForm, setDeliveryBoyForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [editingDeliveryBoy, setEditingDeliveryBoy] = useState<User | null>(null);
  const [deliveryBoyLoading, setDeliveryBoyLoading] = useState(false);
  const [deliveryBoyError, setDeliveryBoyError] = useState('');
  const [testOrderDeliveryBoyId, setTestOrderDeliveryBoyId] = useState('');
  const [selectedOrderForAssignment, setSelectedOrderForAssignment] = useState<Order | null>(null);
  const [isTabRefreshing, setIsTabRefreshing] = useState(false);

  const isAdmin = currentUser?.role === 'admin';
  const isEmployee = !!currentEmployee;
  const employeePermissions = currentEmployee?.permissions;

  // Redirect if no access
  if (!isAdmin && !isEmployee) {
    setPage('home');
    return null;
  }

  // Product form
  const [productForm, setProductForm] = useState({
    name: '', description: '', price: '', originalPrice: '', stock: '100',
    category: 'Electronics', image: '', galleryImages: '', features: '',
    highlights: '', specifications: ''
  });


  // Employee form
  const [employeeForm, setEmployeeForm] = useState({
    name: '', email: '', password: 'emp123', phone: '',
    department: 'warehouse' as Employee['department'],
    position: '',
    canAddProducts: true, canEditProducts: true, canDeleteProducts: false,
    canManageOrders: true, canShipOrders: true
  });

  const [customerForm, setCustomerForm] = useState({
    name: '', email: '', password: 'user123', phone: '',
    street: '', city: '', state: '', zipCode: '', country: 'India'
  });




  

  const allOrders = getAllOrders();
  const totalRevenue = allOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const acceptedOrders = allOrders.filter(o => o.status === 'accepted');
  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);

  useEffect(() => {
    if (acceptedOrders.length > 0) {
      setLatestAcceptedOrder(acceptedOrders[acceptedOrders.length - 1]);
      setAcceptedBannerVisible(true);
    }
  }, [acceptedOrders.length]);

  // Reset product form
  const resetProductForm = () => {
    setProductForm({
      name: '', description: '', price: '', originalPrice: '', stock: '100',
      category: 'Electronics', image: '', galleryImages: '', features: '',
      highlights: '', specifications: ''
    });
    setShowAddProduct(false);
    setEditingProduct(null);
  };


  // Reset employee form
  const resetEmployeeForm = () => {
    setEmployeeForm({
      name: '', email: '', password: 'emp123', phone: '',
      department: 'warehouse', position: '',
      canAddProducts: true, canEditProducts: true, canDeleteProducts: false,
      canManageOrders: true, canShipOrders: true
    });
    setShowAddEmployee(false);
    setEditingEmployee(null);
  };

  const resetCustomerForm = () => {
    setCustomerForm({
      name: '', email: '', password: 'user123', phone: '',
      street: '', city: '', state: '', zipCode: '', country: 'India'
    });
    setShowAddCustomer(false);
    setEditingUser(null);
  };

  const getDeliveryBoyHeaders = () => {
    const token = localStorage.getItem('access') || localStorage.getItem('tenzoo_api_token');
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const fetchWithAuthRetry = async (url: string, options: RequestInit = {}) => {
    const buildHeaders = () => {
      const token = localStorage.getItem('access') || localStorage.getItem('tenzoo_api_token');
      return {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      };
    };

    let response = await fetch(url, { ...options, headers: buildHeaders() });

    if (response.status === 401 || response.status === 403) {
      const refreshToken = localStorage.getItem('refresh') || localStorage.getItem('tenzoo_refresh_token');
      if (refreshToken) {
        const refreshResponse = await fetch('http://127.0.0.1:8000/api/auth/refresh/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh: refreshToken }),
        });

        if (refreshResponse.ok) {
          const refreshData = await refreshResponse.json();
          if (refreshData.access) {
            localStorage.setItem('access', refreshData.access);
            localStorage.setItem('tenzoo_api_token', refreshData.access);
            response = await fetch(url, {
              ...options,
              headers: {
                ...buildHeaders(),
                Authorization: `Bearer ${refreshData.access}`,
              },
            });
          }
        }
      }
    }

    if (response.status === 401 || response.status === 403) {
      localStorage.removeItem('access');
      localStorage.removeItem('tenzoo_api_token');
      localStorage.removeItem('refresh');
      localStorage.removeItem('tenzoo_refresh_token');
      throw new Error('Your session expired. Please login again.');
    }

    return response;
  };

  const normalizeDeliveryBoy = (raw: any): User => ({
    id: String(raw?.id ?? raw?.user_id ?? `db_${Date.now()}`),
    name: raw?.username || raw?.name || raw?.user_name || 'Delivery Boy',
    email: raw?.email || '',
    password: raw?.password || '',
    role: 'delivery_boy',
    phone: raw?.phone || '',
    createdAt: raw?.created_at || raw?.createdAt || new Date().toISOString(),
    aadhar: raw?.aadhar || '',
    licence: raw?.licence || '',
    bike: raw?.bike || '',
    bikeNumber: raw?.bike_number || raw?.bikeNumber || '',
  });

  const loadDeliveryBoys = async () => {
    setDeliveryBoyLoading(true);
    setDeliveryBoyError('');
    try {
      const response = await fetchWithAuthRetry(`${DELIVERY_BOY_API_BASE}/delivery-boys/`, {
        method: 'GET',
        headers: getDeliveryBoyHeaders(),
      });
      if (!response.ok) throw new Error('Unable to load delivery boys.');
      const data = await response.json();
      setDeliveryBoys(Array.isArray(data) ? data.map(normalizeDeliveryBoy) : []);
    } catch (err) {
      setDeliveryBoyError(err instanceof Error ? err.message : 'Unable to load delivery boys.');
    } finally {
      setDeliveryBoyLoading(false);
    }
  };

  useEffect(() => {
    void loadDeliveryBoys();
  }, []);

  const resetDeliveryBoyForm = () => {
    setDeliveryBoyForm({ name: '', email: '', password: '', phone: '' });
    setShowAddDeliveryBoy(false);
    setEditingDeliveryBoy(null);
  };

  const handleSaveCustomer = () => {
    if (!customerForm.name || !customerForm.email || !customerForm.password) return;

    const customerData: User = {
      id: editingUser?.id || 'user_' + Date.now(),
      name: customerForm.name,
      email: customerForm.email,
      password: customerForm.password,
      role: 'customer',
      phone: customerForm.phone,
      createdAt: editingUser?.createdAt || new Date().toISOString(),
      address: {
        street: customerForm.street,
        city: customerForm.city,
        state: customerForm.state,
        zipCode: customerForm.zipCode,
        country: customerForm.country
      }
    };

    if (editingUser) {
      updateUser(customerData);
    } else {
      addUser(customerData);
    }
    resetCustomerForm();
  };

  const handleEditCustomer = (user: User) => {
    setEditingUser(user);
    setCustomerForm({
      name: user.name,
      email: user.email,
      password: user.password,
      phone: user.phone || '',
      street: user.address?.street || '',
      city: user.address?.city || '',
      state: user.address?.state || '',
      zipCode: user.address?.zipCode || '',
      country: user.address?.country || 'India'
    });
    setShowAddCustomer(true);
  };

  const handleSaveDeliveryBoy = async () => {
    if (!deliveryBoyForm.name || !deliveryBoyForm.email || !deliveryBoyForm.password) return;

    setDeliveryBoyError('');
    try {
      const payload = {
        username: deliveryBoyForm.name,
        email: deliveryBoyForm.email,
        password: deliveryBoyForm.password,
        phone: deliveryBoyForm.phone,
        address: '',
        aadhar: '',
        licence: '',
        bike: '',
        bike_number: '',
      };

      const url = editingDeliveryBoy
        ? `${DELIVERY_BOY_API_BASE}/delivery-boys/${editingDeliveryBoy.id}/`
        : `${DELIVERY_BOY_API_BASE}/delivery-boys/`;
      const method = editingDeliveryBoy ? 'PATCH' : 'POST';
      const response = await fetch(url, {
        method,
        headers: getDeliveryBoyHeaders(),
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const serverError = await response.text();
        throw new Error(serverError || 'Unable to save delivery boy.');
      }

      const saved = await response.json();
      if (editingDeliveryBoy) {
        setDeliveryBoys(prev => prev.map(boy => boy.id === editingDeliveryBoy.id ? normalizeDeliveryBoy(saved) : boy));
      } else {
        setDeliveryBoys(prev => [normalizeDeliveryBoy(saved), ...prev]);
      }
      resetDeliveryBoyForm();
      await loadDeliveryBoys();
    } catch (err) {
      setDeliveryBoyError(err instanceof Error ? err.message : 'Unable to save delivery boy.');
    }
  };

  const handleEditDeliveryBoy = (user: User) => {
    setEditingDeliveryBoy(user);
    setDeliveryBoyForm({
      name: user.name,
      email: user.email,
      password: '',
      phone: user.phone || ''
    });
    setShowAddDeliveryBoy(true);
  };

  const handleDeleteDeliveryBoy = async (id: string) => {
    try {
      const response = await fetch(`${DELIVERY_BOY_API_BASE}/delivery-boys/${id}/`, {
        method: 'DELETE',
        headers: getDeliveryBoyHeaders()
      });
      if (!response.ok) throw new Error('Unable to delete delivery boy.');
      setDeliveryBoys(prev => prev.filter(boy => boy.id !== id));
      if (editingDeliveryBoy?.id === id) resetDeliveryBoyForm();
    } catch (err) {
      setDeliveryBoyError(err instanceof Error ? err.message : 'Unable to delete delivery boy.');
    }
  };

  // Save product
  const handleSaveProduct = () => {
    if (!productForm.name || !productForm.price) return;

    const employeeId = currentEmployee?.employeeId || 'ADMIN';
    const mainImg = productForm.image || 'https://images.pexels.com/photos/3568521/pexels-photo-3568521.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940';
    const galleryArr = productForm.galleryImages
      ? productForm.galleryImages.split(/[\n,]/).map(s => s.trim()).filter(Boolean)
      : [];
    const imagesList = galleryArr.length ? [mainImg, ...galleryArr.filter(i => i !== mainImg)] : [mainImg];

    const highlightsArr = productForm.highlights
      ? productForm.highlights.split(/[\n,]/).map(s => s.trim()).filter(Boolean)
      : productForm.features.split(',').map(f => f.trim()).filter(Boolean);

    const specsMap: Record<string, string> = {};
    if (productForm.specifications) {
      productForm.specifications.split('\n').forEach(line => {
        const parts = line.split(':');
        if (parts.length >= 2) {
          const key = parts[0].trim();
          const val = parts.slice(1).join(':').trim();
          if (key && val) specsMap[key] = val;
        }
      });
    }

    const productData: Product = {
      id: editingProduct?.id || 'prod_' + Date.now(),
      name: productForm.name,
      description: productForm.description,
      price: parseFloat(productForm.price),
      originalPrice: parseFloat(productForm.originalPrice) || parseFloat(productForm.price),
      category: productForm.category,
      image: mainImg,
      images: imagesList,
      rating: editingProduct?.rating || 4.5,
      reviews: editingProduct?.reviews || 0,
      inStock: parseInt(productForm.stock) > 0,
      stock: parseInt(productForm.stock) || 0,
      seller: 'Tenzoo Mart',
      features: productForm.features.split(',').map(f => f.trim()).filter(Boolean),
      highlights: highlightsArr,
      specifications: Object.keys(specsMap).length ? specsMap : {
        "Brand": "Tenzoo Select",
        "Category": productForm.category,
        "Stock": `${productForm.stock} units`,
        "Quality": "100% Certified Organic",
        "Origin": "Tamil Nadu, India"
      },
      addedBy: editingProduct?.addedBy || employeeId,
      addedAt: editingProduct?.addedAt || new Date().toISOString()
    };

    if (editingProduct) {
      updateProduct(productData);
    } else {
      addProduct(productData);
    }
    resetProductForm();
  };

  // Edit product
  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    const specsString = product.specifications
      ? Object.entries(product.specifications).map(([k, v]) => `${k}: ${v}`).join('\n')
      : '';

    setProductForm({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      originalPrice: String(product.originalPrice ?? product.price),
      stock: product.stock.toString(),
      category: product.category,
      image: product.image,
      galleryImages: product.images ? product.images.filter(i => i !== product.image).join(', ') : '',
      features: product.features.join(', '),
      highlights: product.highlights ? product.highlights.join('\n') : product.features.join('\n'),
      specifications: specsString
    });
    setShowAddProduct(true);
  };


  // Generate employee ID
  const generateEmployeeId = () => {
    const maxId = employees.reduce((max, e) => {
      const num = parseInt(e.employeeId.replace('EMP', ''));
      return num > max ? num : max;
    }, 0);
    return `EMP${String(maxId + 1).padStart(3, '0')}`;
  };

  // Save employee
  const handleSaveEmployee = () => {
    if (!employeeForm.name || !employeeForm.email) return;

    const employeeData: Employee = {
      id: editingEmployee?.id || 'emp_' + Date.now(),
      employeeId: editingEmployee?.employeeId || generateEmployeeId(),
      name: employeeForm.name,
      email: employeeForm.email,
      password: employeeForm.password,
      phone: employeeForm.phone,
      department: employeeForm.department,
      position: employeeForm.position,
      status: 'active',
      hireDate: editingEmployee?.hireDate || new Date().toISOString().split('T')[0],
      createdAt: editingEmployee?.createdAt || new Date().toISOString(),
      permissions: {
        canAddProducts: employeeForm.canAddProducts,
        canEditProducts: employeeForm.canEditProducts,
        canDeleteProducts: employeeForm.canDeleteProducts,
        canManageOrders: employeeForm.canManageOrders,
        canShipOrders: employeeForm.canShipOrders
      }
    };

    if (editingEmployee) {
      updateEmployee(employeeData);
    } else {
      addEmployee(employeeData);
    }
    resetEmployeeForm();
  };

  // Edit employee
  const handleEditEmployee = (employee: Employee) => {
    setEditingEmployee(employee);
    setEmployeeForm({
      name: employee.name,
      email: employee.email,
      password: employee.password,
      phone: employee.phone,
      department: employee.department,
      position: employee.position,
      canAddProducts: employee.permissions.canAddProducts,
      canEditProducts: employee.permissions.canEditProducts,
      canDeleteProducts: employee.permissions.canDeleteProducts,
      canManageOrders: employee.permissions.canManageOrders,
      canShipOrders: employee.permissions.canShipOrders
    });
    setShowAddEmployee(true);
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-700',
      confirmed: 'bg-blue-100 text-blue-700',
      accepted: 'bg-teal-100 text-teal-700',
      processing: 'bg-indigo-100 text-indigo-700',
      shipped: 'bg-purple-100 text-purple-700',
      delivered: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700'
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  const canManageDeliveryBoys = isAdmin || !!employeePermissions?.canManageOrders || !!employeePermissions?.canShipOrders;

  const customers = users.filter(u => u.role === 'customer');
 const availableDeliveryBoys = deliveryBoys;

  const handleCreateTestOrder = () => {
    if (!testOrderCustomerId || !testOrderProductId) {
      setTestOrderMessage('Please select a customer and product.');
      return;
    }

    const order = createTestOrder(testOrderCustomerId, testOrderProductId, testOrderDeliveryBoyId || undefined);
    if (!order) {
      setTestOrderMessage('Unable to create test order. Check data and try again.');
      return;
    }
    setTestOrderMessage(`Created test order ${order.id} for ${order.userName}. Assign it to a delivery boy and have them accept it to see the admin notification.`);
    setLatestAcceptedOrder(order);
    setAcceptedBannerVisible(true);
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: FiBarChart2 },
    ...(isAdmin || employeePermissions?.canAddProducts ? [{ id: 'products', label: 'Products', icon: FiBox }] : []),
    ...(isAdmin || employeePermissions?.canManageOrders ? [{ id: 'orders', label: 'Orders', icon: FiPackage }] : []),
    { id: 'redeemcodes', label: 'Redeem Codes', icon: FiGift },
    ...(canManageDeliveryBoys ? [{ id: 'deliveryboys', label: 'Delivery Boys', icon: FiTruck }] : []),
    ...(isAdmin ? [{ id: 'employees', label: 'Employees', icon: FiBriefcase }] : []),
    ...(isAdmin ? [{ id: 'customers', label: 'Customers', icon: FiUsers }] : []),
    ...(isAdmin || employeePermissions?.canManageOrders ? [{ id: 'customercarts', label: 'Active Carts', icon: FiShoppingCart }] : []),
    ...(isAdmin ? [{ id: 'favorites', label: 'Favorites', icon: FiHeart }] : [])
  ];



  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 bg-white p-5 rounded-2xl shadow-xs border border-gray-200">
          <div>
            <h1 className="text-2xl font-black text-gray-900">
              {isAdmin ? '👑 Admin Supermarket Command Center' : '👷 Employee Operations Portal'}
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {isAdmin ? `Welcome back, ${currentUser?.name}` : `Welcome back, ${currentEmployee?.name} (${currentEmployee?.employeeId})`}
            </p>
            {currentEmployee && (
              <p className="text-xs text-emerald-600 font-semibold mt-1">
                Department: {currentEmployee.department} | Position: {currentEmployee.position}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={async () => {
                setIsTabRefreshing(true);
                await refreshAllData();
                setIsTabRefreshing(false);
                toast.success('Live database synced successfully!');
              }}
              disabled={isTabRefreshing || isSyncing}
              className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-900 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-2xs transition-all active:scale-95 cursor-pointer"
              title="Sync all orders, products, fleet and stats"
            >
              <FiRefreshCw className={`w-4 h-4 text-emerald-700 ${isTabRefreshing || isSyncing ? 'animate-spin' : ''}`} />
              <span>{isTabRefreshing || isSyncing ? 'Syncing Mart...' : 'Sync Live Mart Data'}</span>
            </button>
          </div>

          {acceptedBannerVisible && latestAcceptedOrder && (
            <div className="w-full mt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-xl bg-teal-100 px-4 py-2.5 text-sm font-semibold text-teal-800">
              <div className="flex items-center gap-2">
                <FiCheck className="w-4 h-4" />
                <span>
                  Order <span className="font-bold">{latestAcceptedOrder.id}</span> was accepted by delivery partner{' '}
                  <span className="font-bold">{latestAcceptedOrder.assignedDeliveryBoyName || 'assigned'}</span>.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setAcceptedBannerVisible(false)}
                  className="text-teal-900 underline underline-offset-2 text-xs"
                >
                  Dismiss
                </button>
                <button
                  onClick={() => setActiveTab('orders')}
                  className="rounded-lg bg-white px-3 py-1 text-teal-800 text-xs font-bold shadow-xs hover:bg-teal-50"
                >
                  View Orders
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-orange-500 text-white shadow-lg shadow-orange-200'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div>
            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Total Revenue', value: formatPrice(totalRevenue), icon: FiDollarSign, color: 'from-green-500 to-emerald-600' },
                { label: 'Total Orders', value: allOrders.length, icon: FiPackage, color: 'from-blue-500 to-indigo-600' },
                { label: 'Accepted Orders', value: acceptedOrders.length, icon: FiCheck, color: 'from-teal-500 to-cyan-600' },
                { label: 'Total Stock', value: totalStock, icon: FiBox, color: 'from-purple-500 to-violet-600' },
              ].map((stat, i) => (
                <div key={i} className={`bg-gradient-to-br ${stat.color} rounded-xl p-5 text-white`}>
                  <div className="flex items-center justify-between mb-3">
                    <stat.icon className="w-8 h-8 opacity-80" />
                  </div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-sm opacity-80">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Quick Info */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Recent Orders */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="font-semibold text-gray-800 mb-4">Recent Orders</h3>
                <div className="space-y-3">
                  {allOrders.slice(0, 5).map(order => (
                    <div key={order.id} className="flex items-center justify-between text-sm border-b pb-2">
                      <div>
                        <p className="font-mono font-semibold">{order.id}</p>
                        <p className="text-xs text-gray-500">{order.userName}</p>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                        <p className="text-xs text-gray-500 mt-1">{formatPrice(order.totalAmount)}</p>
                      </div>
                    </div>
                  ))}
                  {allOrders.length === 0 && <p className="text-gray-500 text-center py-4">No orders yet</p>}
                </div>
              </div>

              {/* Low Stock Alert */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="font-semibold text-gray-800 mb-4">⚠️ Low Stock Alert</h3>
                <div className="space-y-3">
                  {products.filter(p => p.stock < 20).slice(0, 5).map(product => (
                    <div key={product.id} className="flex items-center justify-between text-sm border-b pb-2">
                      <div className="flex items-center gap-3">
                        <img src={product.image} alt="" className="w-10 h-10 object-cover rounded" />
                        <p className="font-medium truncate max-w-[200px]">{product.name}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        product.stock < 10 ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {product.stock} left
                      </span>
                    </div>
                  ))}
                  {products.filter(p => p.stock < 20).length === 0 && (
                    <p className="text-gray-500 text-center py-4">All products well stocked ✓</p>
                  )}
                </div>
              </div>

              {/* Liked Products */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="font-semibold text-gray-800 mb-4">❤️ Liked Products</h3>
                <div className="space-y-3">
                  {getWishlistProducts().slice(0, 5).map(product => (
                    <div key={product.id} className="flex items-center justify-between text-sm border-b pb-2">
                      <div className="flex items-center gap-3">
                        <img src={product.image} alt="" className="w-10 h-10 object-cover rounded" />
                        <p className="font-medium truncate max-w-[200px]">{product.name}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <p className="text-xs text-gray-500">{formatPrice(product.price)}</p>
                        <button onClick={() => toggleWishlist(product.id)} className="text-red-500 text-sm p-1">
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                  {getWishlistProducts().length === 0 && (
                    <p className="text-gray-500 text-center py-4">No liked products yet</p>
                  )}
                </div>
              </div>

              {/* Test Order Demo */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-gray-800">Create Demo Order</h3>
                    <p className="text-sm text-gray-500">Generate a test order for a customer and assign a delivery boy.</p>
                  </div>
                </div>
                <div className="grid gap-3">
                  <select
                    value={testOrderCustomerId}
                    onChange={(e) => setTestOrderCustomerId(e.target.value)}
                    className="w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="">Select customer</option>
                    {customers.map(customer => (
                      <option key={customer.id} value={customer.id}>{customer.name} ({customer.email})</option>
                    ))}
                  </select>
                  <select
                    value={testOrderProductId}
                    onChange={(e) => setTestOrderProductId(e.target.value)}
                    className="w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="">Select product</option>
                    {products.map(product => (
                      <option key={product.id} value={product.id}>{product.name} - {formatPrice(product.price)}</option>
                    ))}
                  </select>
                  <select
                    value={testOrderDeliveryBoyId}
                    onChange={(e) => setTestOrderDeliveryBoyId(e.target.value)}
                    className="w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="">No delivery boy assigned</option>
                    {availableDeliveryBoys.map(boy => (
                      <option key={boy.id} value={boy.id}>{boy.name}</option>
                    ))}
                  </select>
                  <button
                    onClick={handleCreateTestOrder}
                    className="w-full rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white hover:bg-orange-600"
                  >
                    Create Test Order
                  </button>
                  {testOrderMessage && (
                    <p className="text-sm text-gray-600">{testOrderMessage}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Products Tab */}
        {activeTab === 'products' && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <h3 className="font-bold text-gray-800 text-lg">All Mart Inventory ({products.length})</h3>
                <button
                  onClick={async () => {
                    setIsTabRefreshing(true);
                    await refreshProducts();
                    setIsTabRefreshing(false);
                    toast.success('Inventory catalog refreshed!');
                  }}
                  disabled={isTabRefreshing || isProductsLoading}
                  className="text-xs bg-white hover:bg-gray-100 border border-gray-300 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 shadow-2xs transition-all active:scale-95 cursor-pointer text-gray-700"
                  title="Refresh Inventory"
                >
                  <FiRefreshCw className={`w-3.5 h-3.5 ${isTabRefreshing || isProductsLoading ? 'animate-spin text-emerald-600' : ''}`} />
                  Refresh
                </button>
              </div>

              {(isAdmin || employeePermissions?.canAddProducts) && (
                <button
                  onClick={() => { resetProductForm(); setShowAddProduct(true); }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl transition-colors flex items-center gap-2 text-xs shadow-sm"
                >
                  <FiPlus className="w-4 h-4" /> Add New Item
                </button>
              )}
            </div>

            {/* Add/Edit Product Modal */}
            {showAddProduct && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
                <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-gray-800">
                      {editingProduct ? 'Edit Product' : 'Add New Product'}
                    </h3>
                    <button onClick={resetProductForm} className="text-gray-400 hover:text-gray-600">
                      <FiX className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
                      <input
                        type="text" value={productForm.name}
                        onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                        placeholder="Product name"
                        className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                      <textarea
                        value={productForm.description}
                        onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                        placeholder="Product description"
                        rows={3}
                        className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Price *</label>
                      <input
                        type="number" value={productForm.price}
                        onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                        placeholder="99.99"
                        className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Original Price</label>
                      <input
                        type="number" value={productForm.originalPrice}
                        onChange={(e) => setProductForm({ ...productForm, originalPrice: e.target.value })}
                        placeholder="149.99"
                        className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Stock Quantity *</label>
                      <input
                        type="number" value={productForm.stock}
                        onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                        placeholder="100"
                        className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                      <select
                        value={productForm.category}
                        onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                        className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      >
                        <option>Phones</option>
                        <option>Computers</option>
                        <option>Keyboards</option>
                        <option>Mouse</option>
                        <option>Cars</option>
                        <option>Bikes</option>
                        <option>Fashion</option>
                        <option>Innerwear</option>
                        <option>Gym Equipment</option>
                        <option>Sports</option>
                        <option>Snacks</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Primary Main Image URL *</label>
                      <input
                        type="text" value={productForm.image}
                        onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                        placeholder="https://example.com/main-image.jpg"
                        className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        🖼️ Additional Gallery Image URLs (comma or newline separated)
                      </label>
                      <textarea
                        rows={2}
                        value={productForm.galleryImages}
                        onChange={(e) => setProductForm({ ...productForm, galleryImages: e.target.value })}
                        placeholder="https://example.com/angle1.jpg, https://example.com/angle2.jpg"
                        className="w-full border rounded-lg px-4 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        ⚡ Product Highlights (Bullet points, one per line)
                      </label>
                      <textarea
                        rows={3}
                        value={productForm.highlights}
                        onChange={(e) => setProductForm({ ...productForm, highlights: e.target.value })}
                        placeholder="100% Pure Organic Milk&#10;Farm Fresh Daily Delivery&#10;No Added Preservatives"
                        className="w-full border rounded-lg px-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        📋 Product Specifications Table (Key: Value format, one per line)
                      </label>
                      <textarea
                        rows={4}
                        value={productForm.specifications}
                        onChange={(e) => setProductForm({ ...productForm, specifications: e.target.value })}
                        placeholder="Brand: Aavin Premium&#10;Net Weight: 500 ml&#10;Shelf Life: 3 Days&#10;Storage Instructions: Keep Refrigerated below 4°C&#10;FSSAI Lic No: 12415008000123"
                        className="w-full border rounded-lg px-4 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                  </div>
                  <div className="flex gap-3 mt-6">
                    <button onClick={resetProductForm} className="flex-1 border-2 border-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl">
                      Cancel
                    </button>
                    <button onClick={handleSaveProduct} className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 rounded-xl">
                      {editingProduct ? 'Update Product' : 'Add Product'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Products Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map(product => (
                <div key={product.id} className="bg-white rounded-xl shadow-sm p-4">
                  <img src={product.image} alt={product.name} className="w-full h-40 object-cover rounded-lg mb-3" />
                  <h4 className="font-semibold text-gray-800 truncate">{product.name}</h4>
                  <p className="text-sm text-gray-500">{product.category}</p>
                  <div className="flex items-center justify-between mt-2">
                    <div>
                      <span className="text-lg font-bold text-orange-600">{formatPrice(product.price)}</span>
                      <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${
                        product.stock < 10 ? 'bg-red-100 text-red-700' : 
                        product.stock < 20 ? 'bg-yellow-100 text-yellow-700' : 
                        'bg-green-100 text-green-700'
                      }`}>
                        {product.stock} in stock
                      </span>
                    </div>
                    <div className="flex gap-2">
                      {(isAdmin || employeePermissions?.canEditProducts) && (
                        <button onClick={() => handleEditProduct(product)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg">
                          <FiEdit2 className="w-4 h-4" />
                        </button>
                      )}
                      {(isAdmin || employeePermissions?.canDeleteProducts) && (
                        <button onClick={() => deleteProduct(product.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  {product.addedBy && (
                    <p className="text-xs text-gray-400 mt-2">Added by: {product.addedBy}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <h3 className="font-bold text-gray-800 text-lg">All Store Orders ({allOrders.length})</h3>
                <button
                  onClick={async () => {
                    setIsTabRefreshing(true);
                    await refreshOrders();
                    setIsTabRefreshing(false);
                    toast.success('Live order stream refreshed!');
                  }}
                  disabled={isTabRefreshing || isOrdersLoading}
                  className="text-xs bg-white hover:bg-gray-100 border border-gray-300 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 shadow-2xs transition-all active:scale-95 cursor-pointer text-gray-700"
                  title="Refresh Orders"
                >
                  <FiRefreshCw className={`w-3.5 h-3.5 ${isTabRefreshing || isOrdersLoading ? 'animate-spin text-emerald-600' : ''}`} />
                  Refresh Orders
                </button>
              </div>
            </div>

            {allOrders.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-xl">
                <p className="text-6xl mb-4">📋</p>
                <p className="text-gray-500">No orders received yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {allOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(order => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    updateOrderStatus={updateOrderStatus}
                    assignOrderToDeliveryBoy={assignOrderToDeliveryBoy}
                    getStatusColor={getStatusColor}
                    getEmployeeById={getEmployeeById}
                    getDeliveryBoys={getDeliveryBoys}
                    currentEmployeeId={currentEmployee?.employeeId}
                    canShip={isAdmin || !!employeePermissions?.canShipOrders}
                    onOpenAssignModal={(o) => setSelectedOrderForAssignment(o)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Delivery Boys Tab */}
        {activeTab === 'deliveryboys' && canManageDeliveryBoys && (
          <div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
              <div>
                <h3 className="font-semibold text-gray-800">Delivery Boys ({deliveryBoys.length})</h3>
                {deliveryBoyError && (
                  <p className="text-sm text-red-600 mt-2">{deliveryBoyError}</p>
                )}
              </div>
              <button
                onClick={() => { resetDeliveryBoyForm(); setShowAddDeliveryBoy(true); }}
                className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-4 py-2 rounded-lg transition-colors flex items-center gap-2 text-sm"
              >
                <FiUserPlus /> Add Delivery Boy
              </button>
            </div>

            {showAddDeliveryBoy && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
                <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-gray-800">{editingDeliveryBoy ? 'Edit Delivery Boy' : 'Add Delivery Boy'}</h3>
                    <button onClick={resetDeliveryBoyForm} className="text-gray-400 hover:text-gray-600">
                      <FiX className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                      <input
                        type="text" value={deliveryBoyForm.name}
                        onChange={(e) => setDeliveryBoyForm({ ...deliveryBoyForm, name: e.target.value })}
                        className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                      <input
                        type="tel" value={deliveryBoyForm.phone}
                        onChange={(e) => setDeliveryBoyForm({ ...deliveryBoyForm, phone: e.target.value })}
                        className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                      <input
                        type="email" value={deliveryBoyForm.email}
                        onChange={(e) => setDeliveryBoyForm({ ...deliveryBoyForm, email: e.target.value })}
                        className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
                      <input
                        type="text" value={deliveryBoyForm.password}
                        onChange={(e) => setDeliveryBoyForm({ ...deliveryBoyForm, password: e.target.value })}
                        className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button onClick={resetDeliveryBoyForm} className="flex-1 border-2 border-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl">
                      Cancel
                    </button>
                    <button onClick={() => void handleSaveDeliveryBoy()} className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 rounded-xl">
                      {editingDeliveryBoy ? 'Update Delivery Boy' : 'Add Delivery Boy'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b">
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Delivery Boy</th>
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">ID</th>
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Phone</th>
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Status</th>
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {deliveryBoyLoading ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-gray-500">Loading delivery boys...</td>
                    </tr>
                  ) : deliveryBoys.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-gray-500">No delivery boys found.</td>
                    </tr>
                  ) : deliveryBoys.map(user => (
                    <tr key={user.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center text-white font-bold text-xs">
                            {user.name.charAt(0)}
                          </div>
                          <div>
                            <span className="font-medium text-gray-800">{user.name}</span>
                            <p className="text-xs text-gray-500">Delivery Boy</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-blue-600">{user.id}</td>
                      <td className="py-3 px-4 text-gray-600">{user.phone || '-'}</td>
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                          Active
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <button onClick={() => handleEditDeliveryBoy(user)} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded">
                            <FiEdit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => void handleDeleteDeliveryBoy(user.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded">
                            <FiTrash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Employees Tab (Admin Only) */}
        {activeTab === 'employees' && isAdmin && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800">Employees ({employees.length})</h3>
              <button
                onClick={() => { resetEmployeeForm(); setShowAddEmployee(true); }}
                className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-4 py-2 rounded-lg transition-colors flex items-center gap-2 text-sm"
              >
                <FiUserPlus /> Add Employee
              </button>
            </div>

            {/* Add/Edit Employee Modal */}
            {showAddEmployee && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
                <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-gray-800">
                      {editingEmployee ? `Edit Employee (${editingEmployee.employeeId})` : 'Add New Employee'}
                    </h3>
                    <button onClick={resetEmployeeForm} className="text-gray-400 hover:text-gray-600">
                      <FiX className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                      <input
                        type="text" value={employeeForm.name}
                        onChange={(e) => setEmployeeForm({ ...employeeForm, name: e.target.value })}
                        placeholder="John Doe"
                        className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                      <input
                        type="email" value={employeeForm.email}
                        onChange={(e) => setEmployeeForm({ ...employeeForm, email: e.target.value })}
                        placeholder="employee@tenzoo.com"
                        className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                      <input
                        type="text" value={employeeForm.password}
                        onChange={(e) => setEmployeeForm({ ...employeeForm, password: e.target.value })}
                        placeholder="emp123"
                        className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                      <input
                        type="tel" value={employeeForm.phone}
                        onChange={(e) => setEmployeeForm({ ...employeeForm, phone: e.target.value })}
                        placeholder="+1-555-0000"
                        className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                      <select
                        value={employeeForm.department}
                        onChange={(e) => setEmployeeForm({ ...employeeForm, department: e.target.value as Employee['department'] })}
                        className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      >
                        <option value="warehouse">Warehouse</option>
                        <option value="inventory">Inventory</option>
                        <option value="shipping">Shipping</option>
                        <option value="customer_service">Customer Service</option>
                        <option value="delivery">Delivery</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Position</label>
                      <input
                        type="text" value={employeeForm.position}
                        onChange={(e) => setEmployeeForm({ ...employeeForm, position: e.target.value })}
                        placeholder="e.g., Warehouse Associate"
                        className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Permissions</label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {[
                          { key: 'canAddProducts', label: 'Add Products' },
                          { key: 'canEditProducts', label: 'Edit Products' },
                          { key: 'canDeleteProducts', label: 'Delete Products' },
                          { key: 'canManageOrders', label: 'Manage Orders' },
                          { key: 'canShipOrders', label: 'Ship Orders' },
                        ].map(perm => (
                          <label key={perm.key} className="flex items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              checked={employeeForm[perm.key as keyof typeof employeeForm] as boolean}
                              onChange={(e) => setEmployeeForm({ ...employeeForm, [perm.key]: e.target.checked })}
                              className="rounded text-orange-500 focus:ring-orange-500"
                            />
                            {perm.label}
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button onClick={resetEmployeeForm} className="flex-1 border-2 border-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl">
                      Cancel
                    </button>
                    <button onClick={handleSaveEmployee} className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 rounded-xl">
                      {editingEmployee ? 'Update Employee' : 'Add Employee'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Employees List */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b">
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Employee</th>
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">ID</th>
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Department</th>
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Status</th>
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map(emp => (
                    <tr key={emp.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xs">
                            {emp.name.charAt(0)}
                          </div>
                          <div>
                            <span className="font-medium text-gray-800">{emp.name}</span>
                            <p className="text-xs text-gray-500">{emp.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-blue-600">{emp.employeeId}</td>
                      <td className="py-3 px-4">
                        <span className="capitalize">{emp.department.replace('_', ' ')}</span>
                        <p className="text-xs text-gray-500">{emp.position}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          emp.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {emp.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <button onClick={() => handleEditEmployee(emp)} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded">
                            <FiEdit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => deleteEmployee(emp.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded">
                            <FiTrash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Customers Tab (Admin Only) */}
        {activeTab === 'customers' && isAdmin && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800">All Customers ({users.filter(u => u.role === 'customer').length})</h3>
              <button
                onClick={() => { resetCustomerForm(); setShowAddCustomer(true); }}
                className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-4 py-2 rounded-lg transition-colors flex items-center gap-2 text-sm"
              >
                <FiUserPlus /> Add Customer
              </button>
            </div>

            {showAddCustomer && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
                <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-gray-800">
                      {editingUser ? `Edit Customer (${editingUser.name})` : 'Add New Customer'}
                    </h3>
                    <button onClick={resetCustomerForm} className="text-gray-400 hover:text-gray-600">
                      <FiX className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                      <input
                        type="text" value={customerForm.name}
                        onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })}
                        placeholder="Jane Doe"
                        className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                      <input
                        type="email" value={customerForm.email}
                        onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })}
                        placeholder="jane@example.com"
                        className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
                      <input
                        type="text" value={customerForm.password}
                        onChange={(e) => setCustomerForm({ ...customerForm, password: e.target.value })}
                        placeholder="user123"
                        className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                      <input
                        type="tel" value={customerForm.phone}
                        onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })}
                        placeholder="+91 98765 43210"
                        className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1 flex items-center justify-between">
                        <span>Tamil Nadu Delivery Address</span>
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">
                          TN Only
                        </span>
                      </label>
                      
                      {/* District Dropdown */}
                      <select
                        value={customerForm.city || 'Chennai'}
                        onChange={(e) => {
                          const dist = TAMIL_NADU_DISTRICTS.find(d => d.name === e.target.value);
                          setCustomerForm({
                            ...customerForm,
                            city: e.target.value,
                            state: TAMIL_NADU_STATE,
                            country: 'India',
                            zipCode: dist ? dist.defaultPincode : customerForm.zipCode
                          });
                        }}
                        className="w-full border rounded-lg px-4 py-2.5 mb-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white font-medium text-gray-800 text-sm"
                      >
                        {TAMIL_NADU_DISTRICTS.map(d => (
                          <option key={d.name} value={d.name}>
                            {d.name} ({d.headquarters}) - {d.defaultPincode}
                          </option>
                        ))}
                      </select>

                      <input
                        type="text" value={customerForm.street}
                        onChange={(e) => setCustomerForm({ ...customerForm, street: e.target.value })}
                        placeholder="Street Address, Door No, Flat No"
                        className="w-full border rounded-lg px-4 py-2.5 mb-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text" value={customerForm.city || 'Chennai'}
                          onChange={(e) => setCustomerForm({ ...customerForm, city: e.target.value })}
                          placeholder="City / District"
                          className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                        />
                        <input
                          type="text" value={TAMIL_NADU_STATE}
                          readOnly
                          className="w-full border border-emerald-200 bg-emerald-50 text-emerald-900 font-semibold rounded-lg px-4 py-2.5 text-sm cursor-not-allowed"
                        />
                        <input
                          type="text" value={customerForm.zipCode || '600001'}
                          onChange={(e) => setCustomerForm({ ...customerForm, zipCode: e.target.value })}
                          placeholder="Tamil Nadu Pincode"
                          maxLength={6}
                          className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-mono"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button onClick={resetCustomerForm} className="flex-1 border-2 border-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl">
                      Cancel
                    </button>
                    <button onClick={handleSaveCustomer} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl transition-colors">
                      {editingUser ? 'Update Customer' : 'Add Customer'}
                    </button>
                  </div>

                </div>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b">
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Customer</th>
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Email</th>
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Phone</th>
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Joined</th>
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.filter(u => u.role === 'customer').map(user => (
                    <tr key={user.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center text-white font-bold text-xs">
                            {user.name.charAt(0)}
                          </div>
                          <span className="font-medium text-gray-800">{user.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-600">{user.email}</td>
                      <td className="py-3 px-4 text-gray-600">{user.phone || '-'}</td>
                      <td className="py-3 px-4 text-gray-500">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <button onClick={() => handleEditCustomer(user)} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded">
                            <FiEdit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => deleteUser(user.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded">
                            <FiTrash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Favorites Tab (Admin Only) */}
        {activeTab === 'favorites' && isAdmin && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <h3 className="font-bold text-gray-800 text-lg">Favorite Products ({getWishlistProducts().length})</h3>
                <button
                  onClick={async () => {
                    await refreshAllData();
                    toast.success('Favorites refreshed!');
                  }}
                  className="text-xs bg-white hover:bg-gray-100 border border-gray-300 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 shadow-2xs transition-all active:scale-95 cursor-pointer text-gray-700"
                >
                  <FiRefreshCw className="w-3.5 h-3.5 text-emerald-600" />
                  Refresh
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border p-6">
              <div className="space-y-3">
                {getWishlistProducts().map(product => (
                  <div key={product.id} className="flex items-center justify-between text-sm border-b pb-2">
                    <div className="flex items-center gap-3">
                      <img src={product.image} alt="" className="w-12 h-12 object-cover rounded-xl" />
                      <div>
                        <p className="font-bold text-gray-900">{product.name}</p>
                        <p className="text-xs text-gray-500">{product.category}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="text-sm font-bold text-emerald-700">{formatPrice(product.price)}</p>
                      <button onClick={() => toggleWishlist(product.id)} className="text-red-500 text-xs font-bold hover:underline p-1">Remove</button>
                    </div>
                  </div>
                ))}
                {getWishlistProducts().length === 0 && (
                  <p className="text-gray-500 text-center py-6">No favorites added yet</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Active Customer Carts Tab */}
        {activeTab === 'customercarts' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-extrabold text-gray-900 text-lg flex items-center gap-2">
                  <span>🛒 Active Live Customer Baskets</span>
                  <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-2.5 py-0.5 rounded-full">
                    {getActiveCustomerCarts().length} Active Customer Carts
                  </span>
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Real-time monitor of items customers currently have in their shopping carts.
                </p>
              </div>
              <button
                onClick={async () => {
                  await refreshAllData();
                  toast.success('Live Customer Carts refreshed!');
                }}
                className="text-xs bg-white hover:bg-gray-100 border border-gray-300 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 shadow-2xs transition-all active:scale-95 cursor-pointer text-gray-700"
              >
                <FiRefreshCw className="w-3.5 h-3.5 text-emerald-600" />
                Refresh Baskets
              </button>
            </div>

            <div className="space-y-4">
              {getActiveCustomerCarts().map((cart) => (
                <div key={cart.userId} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-200">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3 border-b border-gray-100 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-700 text-white font-black rounded-xl flex items-center justify-center text-sm shadow-xs">
                        {cart.userName.charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-extrabold text-gray-900 text-sm">{cart.userName}</h4>
                        <p className="text-xs text-gray-500">{cart.userEmail} {cart.userPhone ? `• ${cart.userPhone}` : ''}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-gray-400 block uppercase">Basket Total</span>
                      <span className="text-lg font-black text-emerald-700">{formatPrice(cart.totalAmount)}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {cart.items.map((item) => (
                      <div key={item.product.id} className="flex items-center justify-between text-xs bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                        <div className="flex items-center gap-3 min-w-0">
                          <img src={item.product.image} alt="" className="w-10 h-10 object-cover rounded-lg flex-shrink-0" />
                          <div className="min-w-0">
                            <p className="font-extrabold text-gray-900 truncate">{item.product.name}</p>
                            <p className="text-[11px] text-gray-500">{item.product.category} • Qty: {item.quantity}</p>
                            {item.exchangeDetails && (
                              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-extrabold px-1.5 py-0.5 rounded-md mt-0.5 inline-block">
                                🔄 Mobile Exchange: {item.exchangeDetails.brand} {item.exchangeDetails.model} (-{formatPrice(item.exchangeDetails.exchangeValue)})
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="font-extrabold text-gray-900 ml-2">{formatPrice(item.product.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {getActiveCustomerCarts().length === 0 && (
                <div className="bg-white rounded-2xl p-12 text-center border border-gray-200">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3 text-2xl text-gray-400">
                    🛒
                  </div>
                  <h4 className="font-extrabold text-gray-800 text-base mb-1">No Active Customer Carts Right Now</h4>
                  <p className="text-xs text-gray-500">When customers add items to their cart, their live basket will appear here for staff monitoring.</p>
                </div>
              )}
            </div>
          </div>
        )}


        {/* Redeem Codes Tab */}
        {activeTab === 'redeemcodes' && (
          <RedeemCodeManager />
        )}
      </div>

      {/* Delivery Boy Assignment Modal */}
      {selectedOrderForAssignment && (
        <DeliveryAssignModal
          order={selectedOrderForAssignment}
          isOpen={!!selectedOrderForAssignment}
          onClose={() => setSelectedOrderForAssignment(null)}
        />
      )}
    </div>
  );
}

// Order Card Component
function OrderCard({
  order,
  updateOrderStatus,
  assignOrderToDeliveryBoy,
  getStatusColor,
  getEmployeeById,
  getDeliveryBoys,
  currentEmployeeId,
  canShip,
  onOpenAssignModal
}: {
  order: Order;
  updateOrderStatus: (id: string, status: Order['status'], employeeId?: string) => void;
  assignOrderToDeliveryBoy: (orderId: string, deliveryBoyId: string, deliveryBoyName: string) => void;
  getStatusColor: (status: string) => string;
  getEmployeeById: (id: string) => Employee | undefined;
  getDeliveryBoys: () => (User | Employee)[];
  currentEmployeeId?: string;
  canShip: boolean;
  onOpenAssignModal?: (order: Order) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  const nextStatus: Record<string, Order['status']> = {
    confirmed: 'processing',
    processing: 'accepted',
    accepted: 'picked_up',
    picked_up: 'delivered',
    shipped: 'delivered'
  };

  const processedByEmployee = order.processedBy ? getEmployeeById(order.processedBy) : null;
  const shippedByEmployee = order.shippedBy ? getEmployeeById(order.shippedBy) : null;

  return (
    <div className="bg-white rounded-2xl shadow-xs border border-gray-200 overflow-hidden hover:border-emerald-300 transition-all">
      <div className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div>
              <p className="font-mono font-black text-gray-900 text-sm">{order.id}</p>
              <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleString()}</p>
            </div>
            {/* Customer Selected Delivery Speed Mode */}
            <span className={`text-xs font-black px-3 py-1 rounded-full flex items-center gap-1 shadow-2xs ${
              order.deliverySpeed === 'superfast' ? 'bg-amber-400 text-amber-950 ring-2 ring-amber-300 animate-pulse' :
              order.deliverySpeed === 'express' ? 'bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold' :
              'bg-blue-100 text-blue-900 border border-blue-200 font-bold'
            }`}>
              {order.deliverySpeed === 'superfast' ? '⚡ SUPERFAST 10-MIN (₹500)' :
               order.deliverySpeed === 'express' ? '🚚 EXPRESS 30-MIN (₹200)' :
               '🛵 STANDARD FAST (FREE)'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(order.status)}`}>
              {order.status.toUpperCase()}
            </span>
            <span className="text-base font-black text-emerald-700">{formatPrice(order.totalAmount)}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600 mb-3 bg-gray-50/80 p-2.5 rounded-xl border border-gray-100">
          <span>👤 <strong>{order.userName}</strong></span>
          <span>📧 {order.userEmail}</span>
          <span>💳 {order.paymentMethod === 'credit_card' ? 'Credit Card' : order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentMethod}</span>
          <span className="font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            🚀 Mode: {order.deliverySpeed === 'superfast' ? '⚡ Superfast 10-Min' : order.deliverySpeed === 'express' ? '🚚 Express 30-Min' : '🛵 Standard Fast'}
          </span>
          {order.deliveryOtp && (
            <span className="font-mono font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded border border-amber-300">
              OTP: {order.deliveryOtp}
            </span>
          )}
        </div>


        {/* Assigned Delivery Partner Info */}
        {order.assignedDeliveryBoyName && (
          <div className="mb-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="text-lg">🛵</span>
              <div>
                <p className="font-bold text-emerald-950">
                  Assigned Partner: {order.assignedDeliveryBoyName}
                </p>
                <p className="text-emerald-700">
                  {order.assignedDeliveryBoyBike || 'Bike'} ({order.assignedDeliveryBoyBikeNumber || 'Active'}) • {order.assignedDeliveryBoyPhone || 'Phone'}
                </p>
              </div>
            </div>
            {canShip && onOpenAssignModal && (
              <button
                onClick={() => onOpenAssignModal(order)}
                className="text-xs text-emerald-800 underline font-bold"
              >
                Change
              </button>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t">
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-xs text-gray-700 hover:text-gray-900 font-bold border border-gray-300 px-3 py-1.5 rounded-xl cursor-pointer"
          >
            {expanded ? 'Hide' : 'View'} Items ({order.items.length})
          </button>

          {/* 1-Click Delivery Assignment Trigger */}
          {canShip && onOpenAssignModal && (
            <button
              onClick={() => onOpenAssignModal(order)}
              className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <FiTruck className="w-3.5 h-3.5" />
              {order.assignedDeliveryBoyName ? '🛵 Re-Assign Partner' : '🛵 Assign Delivery Boy'}
            </button>
          )}

          {nextStatus[order.status] && canShip && (
            <button
              onClick={() => updateOrderStatus(order.id, nextStatus[order.status], currentEmployeeId)}
              className="text-xs bg-blue-600 hover:bg-blue-700 text-white font-bold px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              {order.status === 'confirmed' && <><FiPackage className="w-3.5 h-3.5" /> Start Packing</>}
              {order.status === 'processing' && <><FiCheck className="w-3.5 h-3.5" /> Ready for Pickup</>}
              {order.status === 'accepted' && <><FiTruck className="w-3.5 h-3.5" /> Out for Delivery</>}
              {order.status === 'picked_up' && <><FiCheck className="w-3.5 h-3.5" /> Mark Delivered</>}
              {order.status === 'shipped' && <><FiCheck className="w-3.5 h-3.5" /> Mark Delivered</>}
            </button>
          )}

          {order.status !== 'delivered' && order.status !== 'cancelled' && canShip && (
            <button
              onClick={() => updateOrderStatus(order.id, 'cancelled', currentEmployeeId)}
              className="text-xs bg-red-50 text-red-700 hover:bg-red-100 font-bold border border-red-200 px-3 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer"
            >
              <FiX className="w-3 h-3" /> Cancel Order
            </button>
          )}
        </div>

        {/* Expanded Details */}
        {expanded && (
          <div className="mt-4 pt-4 border-t space-y-3">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Order Products:</p>
              {order.items.map(item => (
                <div key={item.product.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded-xl mb-1.5">
                  <img src={item.product.image} alt="" className="w-10 h-10 object-cover rounded-lg border bg-white" />
                  <div className="flex-1">
                    <p className="text-xs font-bold text-gray-900">{item.product.name}</p>
                    <p className="text-[11px] text-gray-500">Qty: {item.quantity} × {formatPrice(item.product.price)}</p>
                  </div>
                  <p className="font-bold text-xs text-gray-900">{formatPrice(item.product.price * item.quantity)}</p>
                </div>
              ))}
            </div>
            <div className="bg-gray-50 rounded-xl p-3 text-xs">
              <p className="font-bold text-gray-700 mb-1">📍 Delivery Address:</p>
              <p className="text-gray-600">
                {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}, {order.shippingAddress.country}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
