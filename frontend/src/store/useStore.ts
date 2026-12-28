import { create } from 'zustand';
import { toast } from 'react-hot-toast';
import { Product, CartItem, User, Order, Address, Employee, AppNotification, RedeemCode, ActiveCustomerCart, MobileExchangeDetails } from '../types';


import { products as initialProducts } from '../data/products';
import { defaultUsers, defaultEmployees } from '../data/users';

const API_BASE = 'http://127.0.0.1:8000/api';

const getStoredToken = () => {
  try {
    return localStorage.getItem('access') || localStorage.getItem('tenzoo_api_token');
  } catch {
    return null;
  }
};

const getStoredRefreshToken = () => {
  try {
    return localStorage.getItem('refresh') || localStorage.getItem('tenzoo_refresh_token');
  } catch {
    return null;
  }
};

const saveStoredToken = (token: string | null) => {
  try {
    if (token) {
      localStorage.setItem('access', token);
      localStorage.setItem('tenzoo_api_token', token);
    } else {
      localStorage.removeItem('access');
      localStorage.removeItem('tenzoo_api_token');
    }
  } catch {
    // ignore storage errors
  }
};

const saveStoredRefreshToken = (token: string | null) => {
  try {
    if (token) {
      localStorage.setItem('refresh', token);
      localStorage.setItem('tenzoo_refresh_token', token);
    } else {
      localStorage.removeItem('refresh');
      localStorage.removeItem('tenzoo_refresh_token');
    }
  } catch {
    // ignore storage errors
  }
};

export const refreshAccessToken = async () => {
  const refreshToken = getStoredRefreshToken();
  if (!refreshToken) return null;

  try {
    const response = await fetch(`${API_BASE}/auth/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh: refreshToken }),
    });

    if (!response.ok) return null;

    const data = await response.json();
    if (!data.access) return null;

    saveStoredToken(data.access);
    return data.access;
  } catch {
    return null;
  }
};

const getApiHeaders = () => {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = getStoredToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
};

// Map backend API User object → frontend User type
const normalizeBackendUser = (backendUser: any): User => ({
  id: String(backendUser.id),
  name: backendUser.name || backendUser.username || 'User',
  email: backendUser.email || '',
  password: '',
  role: backendUser.role || 'customer',
  phone: backendUser.phone || '',
  aadhar: backendUser.aadhar || '',
  licence: backendUser.licence || '',
  bike: backendUser.bike || '',
  department: backendUser.department || '',
  position: backendUser.position || '',
  employeeId: backendUser.employeeId || backendUser.employee_id || '',
  permissions: backendUser.permissions || undefined,
  createdAt: backendUser.createdAt || backendUser.date_joined || new Date().toISOString(),
  address: backendUser.address
    ? typeof backendUser.address === 'string'
      ? { street: backendUser.address, city: 'Chennai', state: 'Tamil Nadu', zipCode: '600001', country: 'India' }
      : backendUser.address
    : undefined,
});

const normalizeOrder = (order: any, fallbackUser: User | null): Order => {
  const items = Array.isArray(order?.items) ? order.items : [];
  const normalizedItems = items.map((item: any, index: number) => {
    const name = item?.name || item?.product?.name || `Item ${index + 1}`;
    const price = Number(item?.price ?? item?.product?.price ?? 0);
    const image = item?.image || item?.product?.image || 'https://images.pexels.com/photos/3568521/pexels-photo-3568521.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940';
    return {
      product: {
        id: String(item?.product?.id || item?.id || `item_${index + 1}`),
        name,
        description: item?.description || item?.product?.description || 'Order item',
        price,
        image,
        category: item?.category || item?.product?.category || 'General',
        rating: 4.8,
        reviews: 12,
        inStock: true,
        stock: 999,
        seller: 'Tenzoo Supermarket',
        features: [],
      },
      quantity: Number(item?.quantity || item?.product?.quantity || 1),
    };
  });

  const rawStatus = String(order?.status || 'confirmed').toLowerCase();
  const status: Order['status'] =
    rawStatus === 'accepted' ? 'accepted' :
    rawStatus === 'picked_up' ? 'picked_up' :
    rawStatus === 'delivered' ? 'delivered' :
    rawStatus === 'cancelled' ? 'cancelled' :
    rawStatus === 'processing' ? 'processing' :
    rawStatus === 'shipped' ? 'shipped' :
    rawStatus === 'pending' ? 'pending' : 'confirmed';

  // Backend now exposes customer_name, customer_email, customer_phone directly
  const customerName = order?.customer_name || fallbackUser?.name || order?.customer || 'Customer';
  const customerEmail = order?.customer_email || fallbackUser?.email || '';
  const customerPhone = order?.customer_phone || fallbackUser?.phone || '+91 98765 43210';
  const userId = order?.customer_id ? String(order.customer_id) : (fallbackUser?.id || 'unknown');

  return {
    id: String(order?.id || `ORD-${Date.now()}`),
    userId,
    userName: customerName,
    userEmail: customerEmail,
    userPhone: customerPhone,
    items: normalizedItems,
    totalAmount: Number(order?.total_amount ?? order?.totalAmount ?? 0),
    status,
    shippingAddress: typeof order?.shipping_address === 'string' && order.shipping_address
      ? {
          street: order.shipping_address,
          city: 'Chennai',
          state: 'Tamil Nadu',
          zipCode: '600001',
          country: 'India',
        }
      : order?.shippingAddress || {
          street: '12 Market Lane',
          city: 'Chennai',
          state: 'Tamil Nadu',
          zipCode: '600001',
          country: 'India',
        },
    paymentMethod: order?.payment_method || order?.paymentMethod || 'cod',
    paymentStatus: (order?.payment_status || order?.paymentStatus || 'paid') as Order['paymentStatus'],
    createdAt: order?.created_at || order?.createdAt || new Date().toISOString(),
    updatedAt: order?.updated_at || order?.updatedAt || new Date().toISOString(),
    trackingNumber: order?.tracking_number || order?.trackingNumber || ('TZ' + Math.random().toString(36).substring(2, 10).toUpperCase()),
    // Delivery boy info now comes from backend nested fields
    assignedDeliveryBoyId: order?.delivery_boy ? String(order.delivery_boy) : order?.assignedDeliveryBoyId,
    assignedDeliveryBoyName: order?.delivery_boy_name || order?.assignedDeliveryBoyName,
    assignedDeliveryBoyPhone: order?.delivery_boy_phone || order?.assignedDeliveryBoyPhone || '+91 98401 23456',
    assignedDeliveryBoyBike: order?.delivery_boy_bike || order?.assignedDeliveryBoyBike || 'Honda Activa 6G',
    assignedDeliveryBoyBikeNumber: order?.delivery_boy_bike_number || order?.assignedDeliveryBoyBikeNumber || 'TN-01-AB-1234',
    deliveryOtp: order?.delivery_otp || order?.deliveryOtp || '4729',
    deliveryNotes: order?.delivery_notes || order?.deliveryNotes,
    deliverySpeed: order?.deliverySpeed || (order?.delivery_notes?.includes('SUPERFAST') ? 'superfast' : order?.delivery_notes?.includes('EXPRESS') ? 'express' : 'standard'),
    deliveryEta: order?.deliveryEta || (order?.deliverySpeed === 'superfast' ? '10-15 Mins' : order?.deliverySpeed === 'express' ? '30-45 Mins' : '60-90 Mins'),
  };
};


// Full backend login: returns tokens + user profile, or null if network is down
const authenticateToBackend = async (email: string, password: string): Promise<User | null> => {
  // Helper: call login and return User or null
  const tryLogin = async (usernameOrEmail: string, pwd: string): Promise<User | null> => {
    try {
      const res = await fetch(`${API_BASE}/auth/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: usernameOrEmail, password: pwd }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (!data.access) return null;

      saveStoredToken(data.access);
      saveStoredRefreshToken(data.refresh || null);

      // Backend now returns user profile alongside tokens
      if (data.user) return normalizeBackendUser(data.user);

      // Fallback: fetch profile separately
      const profileRes = await fetch(`${API_BASE}/auth/profile/`, {
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.access}` },
      });
      if (profileRes.ok) return normalizeBackendUser(await profileRes.json());
    } catch {
      // network down — silent fail
    }
    return null;
  };

  // 1. Try login with email as username (backend EmailTokenObtainPairSerializer handles this)
  const loginResult = await tryLogin(email, password);
  if (loginResult) return loginResult;

  // 2. If login failed, try auto-registering as a customer (only for customer accounts)
  //    Admin / delivery-boy accounts must be created manually in the backend
  try {
    const username = email.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '') || 'user';
    const registerRes = await fetch(`${API_BASE}/auth/register/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, role: 'customer' }),
    });

    if (registerRes.ok || registerRes.status === 400) {
      // If 400 it might mean "username taken" — try with email as username again with a suffix
      // Either way, try login again
      const retryResult = await tryLogin(email, password);
      if (retryResult) return retryResult;

      // One more attempt with a unique username
      if (registerRes.status === 400) {
        const uniqueUsername = username + '_' + Date.now().toString(36);
        const retryReg = await fetch(`${API_BASE}/auth/register/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: uniqueUsername, email, password, role: 'customer' }),
        });
        if (retryReg.ok) {
          return await tryLogin(email, password);
        }
      }
    }
  } catch {
    // network down — silent fail
  }

  return null;
};




// LocalStorage helpers
const getFromStorage = <T>(key: string, fallback: T): T => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch { return fallback; }
};

const saveToStorage = (key: string, data: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // ignore
  }
};

const syncActiveCustomerCart = (currentUser: User | null, cartItems: CartItem[]) => {
  if (!currentUser || currentUser.role !== 'customer') return;
  const activeCarts = getFromStorage<Record<string, ActiveCustomerCart>>('tenzoo_customer_active_carts', {});
  if (cartItems.length === 0) {
    delete activeCarts[currentUser.id];
  } else {
    const totalAmount = cartItems.reduce((sum, item) => {
      const unitPrice = item.exchangeDetails
        ? Math.max(0, item.product.price - item.exchangeDetails.exchangeValue)
        : item.product.price;
      return sum + unitPrice * item.quantity;
    }, 0);

    activeCarts[currentUser.id] = {
      userId: currentUser.id,
      userName: currentUser.name,
      userEmail: currentUser.email,
      userPhone: currentUser.phone,
      items: cartItems,
      totalAmount,
      updatedAt: new Date().toISOString(),
    };
  }
  saveToStorage('tenzoo_customer_active_carts', activeCarts);
};

const getUserCartStorageKey = (user: User | null, employee: Employee | null): string => {
  if (employee) return `tenzoo_cart_employee_${employee.id || employee.employeeId}`;
  if (user) return `tenzoo_cart_user_${user.id}`;
  return 'tenzoo_cart_guest';
};

const getStoredUserCart = (user: User | null, employee: Employee | null): CartItem[] => {
  const key = getUserCartStorageKey(user, employee);
  return getFromStorage<CartItem[]>(key, []);
};

const saveUserCart = (user: User | null, employee: Employee | null, cart: CartItem[]) => {
  const key = getUserCartStorageKey(user, employee);
  saveToStorage(key, cart);
  try {
    localStorage.removeItem('tenzoo_cart');
  } catch {
    // ignore
  }
  syncActiveCustomerCart(user, cart);
};


const defaultNotifications: AppNotification[] = [
  {
    id: 'notif_welcome',
    title: '🎉 Welcome to Tenzoo Supermarket!',
    message: 'Get 10% instant discount on your first grocery & essentials order using code TENZOO10.',
    type: 'promo',
    read: false,
    createdAt: new Date().toISOString(),
    link: 'deals',
  },
  {
    id: 'notif_express',
    title: '🛵 15-Min Express Delivery Active',
    message: 'Fast instant delivery is now active in your area with live order tracking.',
    type: 'system',
    read: false,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    link: 'shop',
  },
  {
    id: 'notif_flash',
    title: '⚡ Fresh Mega Deals Are Live',
    message: 'Check out today\'s flash discounts on groceries, electronics, and daily essentials.',
    type: 'promo',
    read: true,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    link: 'deals',
  },
];

interface StoreState {
  // Products
  products: Product[];
  isProductsLoading: boolean;
  setProducts: (products: Product[]) => void;
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  updateStock: (productId: string, quantity: number) => void;
  refreshProducts: () => Promise<void>;

  // Cart
  cart: CartItem[];
  addToCart: (product: Product, exchangeDetails?: MobileExchangeDetails) => void;
  removeFromCart: (productId: string) => void;

  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getCartCount: () => number;
  getItemQuantityInCart: (productId: string) => number;
  getActiveCustomerCarts: () => ActiveCustomerCart[];


  // Auth
  currentUser: User | null;
  currentEmployee: Employee | null;
  users: User[];
  employees: Employee[];
  login: (email: string, password: string) => Promise<{ user?: User; employee?: Employee } | null>;
  register: (name: string, email: string, password: string, role?: User['role']) => Promise<User | null>;
  logout: () => void;
  updateUserProfile: (updates: Partial<User>) => void;
  addUser: (user: User) => void;
  updateUser: (user: User) => void;
  deleteUser: (id: string) => void;
  getUserById: (id: string) => User | undefined;

  // Employee Management
  addEmployee: (employee: Employee) => void;
  updateEmployee: (employee: Employee) => void;
  deleteEmployee: (id: string) => void;
  getEmployeeById: (employeeId: string) => Employee | undefined;

  // Orders & Deliveries
  orders: Order[];
  isOrdersLoading: boolean;
  createOrder: (
    shippingAddress: Address,
    paymentMethod: string,
    deliverySpeed?: 'superfast' | 'express' | 'standard',
    finalTotalAmount?: number
  ) => Order | null;


  createTestOrder: (customerId: string, productId: string, deliveryBoyId?: string) => Order | null;
  updateOrderStatus: (orderId: string, status: Order['status'], employeeId?: string, notes?: string) => void;
  assignOrderToDeliveryBoy: (
    orderId: string,
    deliveryBoyId: string,
    deliveryBoyName: string,
    deliveryBoyPhone?: string,
    deliveryBoyBike?: string,
    deliveryBoyBikeNumber?: string
  ) => void;
  refreshOrders: () => Promise<void>;
  getOrdersByUser: (userId: string) => Order[];
  getDeliveryBoyOrders: (deliveryBoyId: string) => Order[];
  getAllOrders: () => Order[];
  syncOrdersFromStorage: () => void;
  getDeliveryBoys: () => (User | Employee)[];

  // Wishlist
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  getWishlistProducts: () => Product[];

  // Notifications
  notifications: AppNotification[];
  addNotification: (notification: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) => void;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  clearNotifications: () => void;
  getUnreadNotificationCount: () => number;

  // Redeem Codes (Admin & Employee Generated)
  redeemCodes: RedeemCode[];
  addRedeemCode: (code: RedeemCode) => void;
  toggleRedeemCodeStatus: (codeId: string) => void;
  deleteRedeemCode: (codeId: string) => void;
  validateRedeemCode: (codeStr: string, currentTotal: number) => { valid: boolean; discount: number; message: string; redeemCode?: RedeemCode };
  markRedeemCodeAsUsed: (codeId: string, userId: string) => void;

  // Location / Pincode
  deliveryLocation: { address: string; pincode: string };
  setDeliveryLocation: (location: { address: string; pincode: string }) => void;


  // Global Sync
  refreshAllData: () => Promise<void>;
  isSyncing: boolean;

  // Search & Filters
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  getFilteredProducts: () => Product[];

  // UI
  isMobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
}

export const useStore = create<StoreState>((set, get) => {
  // Initialize data in storage
  const storedUsers = getFromStorage<User[]>('tenzoo_users', []);
  if (storedUsers.length === 0) {
    saveToStorage('tenzoo_users', defaultUsers);
  }

  const storedEmployees = getFromStorage<Employee[]>('tenzoo_employees', []);
  if (storedEmployees.length === 0) {
    saveToStorage('tenzoo_employees', defaultEmployees);
  }

  const storedNotifications = getFromStorage<AppNotification[]>('tenzoo_notifications', []);
  if (storedNotifications.length === 0) {
    saveToStorage('tenzoo_notifications', defaultNotifications);
  }

  return {
    // Products
    products: getFromStorage<Product[]>('tenzoo_products', initialProducts),
    isProductsLoading: false,
    setProducts: (products) => {
      set({ products });
      saveToStorage('tenzoo_products', products);
    },

    addProduct: (product) => {
      const newProducts = [product, ...get().products];
      set({ products: newProducts });
      saveToStorage('tenzoo_products', newProducts);
      toast.success(`Product "${product.name}" added successfully!`);
    },

    updateProduct: (product) => {
      const newProducts = get().products.map(p => p.id === product.id ? product : p);
      set({ products: newProducts });
      saveToStorage('tenzoo_products', newProducts);
      toast.success(`Product updated!`);
    },

    deleteProduct: (id) => {
      const newProducts = get().products.filter(p => p.id !== id);
      set({ products: newProducts });
      saveToStorage('tenzoo_products', newProducts);
      toast.success('Product deleted.');
    },

    updateStock: (productId, quantity) => {
      const newProducts = get().products.map(p =>
        p.id === productId ? { ...p, stock: Math.max(0, p.stock - quantity), inStock: p.stock - quantity > 0 } : p
      );
      set({ products: newProducts });
      saveToStorage('tenzoo_products', newProducts);
    },

    refreshProducts: async () => {
      set({ isProductsLoading: true });
      try {
        const response = await fetch(`${API_BASE}/products/`);
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data) && data.length > 0) {
            const normalized = data.map((p: any) => ({
              ...p,
              id: String(p.id),
              category: typeof p.category === 'object' ? p.category?.name || 'Other' : (p.category_name || p.category || 'Other'),
              price: Number(p.price) || 0,
              originalPrice: Number(p.originalPrice || p.original_price || p.price),
              rating: Number(p.rating) || 4.5,
              reviews: Number(p.reviews) || 10,
              stock: Number(p.stock) || 50,
              inStock: Number(p.stock || 50) > 0,
              seller: p.seller || 'Tenzoo Supermarket',
              features: Array.isArray(p.features) ? p.features : typeof p.features === 'string' ? p.features.split(',').map((s: string) => s.trim()) : [],
            }));
            set({ products: normalized, isProductsLoading: false });
            saveToStorage('tenzoo_products', normalized);
            toast.success('Products refreshed!');
            return;
          }
        }
      } catch {
        // fallback
      }
      set({ isProductsLoading: false });
      toast.success('Products list up to date!');
    },

    // Cart
    cart: (() => {
      const initUser = getFromStorage<User | null>('tenzoo_currentUser', null);
      const initEmp = getFromStorage<Employee | null>('tenzoo_currentEmployee', null);
      const legacyCart = getFromStorage<CartItem[] | null>('tenzoo_cart', null);
      if (legacyCart && Array.isArray(legacyCart) && legacyCart.length > 0) {
        if (initUser && initUser.role === 'customer') {
          saveUserCart(initUser, initEmp, legacyCart);
        }
        try {
          localStorage.removeItem('tenzoo_cart');
        } catch {
          // ignore
        }
      }
      return getStoredUserCart(initUser, initEmp);
    })(),

    addToCart: (product, exchangeDetails) => {
      const cart = get().cart;
      const existing = cart.find(item => item.product.id === product.id);
      let newCart: CartItem[];
      if (existing) {
        newCart = cart.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1, exchangeDetails: exchangeDetails || item.exchangeDetails }
            : item
        );
      } else {
        newCart = [...cart, { product, quantity: 1, exchangeDetails }];
      }
      set({ cart: newCart });
      saveUserCart(get().currentUser, get().currentEmployee, newCart);

      if (exchangeDetails) {
        toast.success(`Added ${product.name} with 🔄 Old Mobile Exchange (₹${exchangeDetails.exchangeValue.toLocaleString()} OFF) 🛒`);
      } else {
        toast.success(`Added ${product.name} to basket 🛒`);
      }
    },

    removeFromCart: (productId) => {
      const newCart = get().cart.filter(item => item.product.id !== productId);
      set({ cart: newCart });
      saveUserCart(get().currentUser, get().currentEmployee, newCart);
      toast('Item removed from cart', { icon: '🗑️' });
    },

    updateCartQuantity: (productId, quantity) => {
      if (quantity <= 0) {
        get().removeFromCart(productId);
        return;
      }
      const newCart = get().cart.map(item =>
        item.product.id === productId ? { ...item, quantity } : item
      );
      set({ cart: newCart });
      saveUserCart(get().currentUser, get().currentEmployee, newCart);
    },

    clearCart: () => {
      set({ cart: [] });
      saveUserCart(get().currentUser, get().currentEmployee, []);
    },

    getCartTotal: () => {
      return get().cart.reduce((total, item) => {
        const unitPrice = item.exchangeDetails
          ? Math.max(0, item.product.price - item.exchangeDetails.exchangeValue)
          : item.product.price;
        return total + unitPrice * item.quantity;
      }, 0);
    },

    getCartCount: () => {
      return get().cart.reduce((count, item) => count + item.quantity, 0);
    },

    getItemQuantityInCart: (productId: string) => {
      const found = get().cart.find(i => i.product.id === productId);
      return found ? found.quantity : 0;
    },

    getActiveCustomerCarts: () => {
      const cartsMap = getFromStorage<Record<string, ActiveCustomerCart>>('tenzoo_customer_active_carts', {});
      return Object.values(cartsMap).filter(c => c.items && c.items.length > 0);
    },


    // Auth
    currentUser: getFromStorage<User | null>('tenzoo_currentUser', null),
    currentEmployee: getFromStorage<Employee | null>('tenzoo_currentEmployee', null),
    users: getFromStorage<User[]>('tenzoo_users', defaultUsers),
    employees: getFromStorage<Employee[]>('tenzoo_employees', defaultEmployees),

    login: async (email, password) => {
      // 1. Try backend authentication first (returns full User with role from DB)
      const backendUser = await authenticateToBackend(email, password);
      if (backendUser) {
        if (backendUser.role === 'employee') {
          const emp: Employee = {
            id: String(backendUser.id),
            employeeId: (backendUser as any).employeeId || (backendUser as any).employee_id || `EMP00${backendUser.id}`,
            name: backendUser.name,
            email: backendUser.email,
            password,
            phone: backendUser.phone || '+91 98401 00000',
            department: ((backendUser as any).department || 'shipping') as any,
            position: (backendUser as any).position || 'Staff Coordinator',
            status: 'active',
            hireDate: (backendUser as any).hireDate || new Date().toISOString().split('T')[0],
            createdAt: backendUser.createdAt,
            permissions: (backendUser as any).permissions || {
              canAddProducts: true,
              canEditProducts: true,
              canDeleteProducts: false,
              canManageOrders: true,
              canShipOrders: true,
            },
          };
          set({ currentEmployee: emp, currentUser: null, cart: [] });
          saveToStorage('tenzoo_currentEmployee', emp);
          localStorage.removeItem('tenzoo_currentUser');
          try { localStorage.removeItem('tenzoo_cart'); } catch {}
          toast.success(`Welcome staff, ${backendUser.name}! 👋`);
          return { employee: emp };
        }

        // Merge with local storage so we preserve any cart, wishlist etc.
        const users = getFromStorage<User[]>('tenzoo_users', defaultUsers);
        const existingIdx = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
        let mergedUsers: User[];
        if (existingIdx >= 0) {
          mergedUsers = users.map((u, i) => i === existingIdx ? { ...u, ...backendUser } : u);
        } else {
          mergedUsers = [...users, backendUser];
        }
        const userCart = getStoredUserCart(backendUser, null);
        set({ currentUser: backendUser, currentEmployee: null, users: mergedUsers, cart: userCart });
        saveToStorage('tenzoo_users', mergedUsers);
        saveToStorage('tenzoo_currentUser', backendUser);
        localStorage.removeItem('tenzoo_currentEmployee');
        try { localStorage.removeItem('tenzoo_cart'); } catch {}
        toast.success(`Welcome back, ${backendUser.name}! 👋`);
        return { user: backendUser };
      }

      // 2. Fallback: check local users (offline/demo mode)
      const users = getFromStorage<User[]>('tenzoo_users', defaultUsers);
      const localUser = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
      if (localUser) {
        const userCart = getStoredUserCart(localUser, null);
        set({ currentUser: localUser, currentEmployee: null, cart: userCart });
        saveToStorage('tenzoo_currentUser', localUser);
        localStorage.removeItem('tenzoo_currentEmployee');
        try { localStorage.removeItem('tenzoo_cart'); } catch {}
        toast.success(`Welcome back, ${localUser.name}! 👋`);
        return { user: localUser };
      }

      // 3. Check employees (local mode)
      const employees = getFromStorage<Employee[]>('tenzoo_employees', defaultEmployees);
      const employee = employees.find(e => e.email.toLowerCase() === email.toLowerCase() && e.password === password && e.status === 'active');
      if (employee) {
        const empCart = getStoredUserCart(null, employee);
        set({ currentEmployee: employee, currentUser: null, cart: empCart });
        saveToStorage('tenzoo_currentEmployee', employee);
        localStorage.removeItem('tenzoo_currentUser');
        try { localStorage.removeItem('tenzoo_cart'); } catch {}
        toast.success(`Welcome staff, ${employee.name}!`);
        return { employee };
      }

      toast.error('Invalid email or password. Please check and try again.');
      return null;
    },


    register: async (name, email, password, role = 'customer') => {
      const users = getFromStorage<User[]>('tenzoo_users', defaultUsers);
      if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
        toast.error('An account with this email already exists.');
        return null;
      }

      // Build the local user object first (works offline too)
      const localId = 'user_' + Date.now();
      let newUser: User = {
        id: localId,
        name,
        email,
        password,
        role: role || 'customer',
        createdAt: new Date().toISOString(),
        address: {
          street: 'Anna Nagar West',
          city: 'Chennai',
          state: 'Tamil Nadu',
          zipCode: '600040',
          country: 'India',
        },
      };

      // Try to create in backend (only for customer / delivery_boy, not admin)
      if (role !== 'admin') {
        try {
          const username = email.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '') || 'user';
          const regRes = await fetch(`${API_BASE}/auth/register/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password, role: role || 'customer' }),
          });

          if (regRes.ok || regRes.status === 400) {
            // Status 400 may mean username conflict — try with unique username
            let finalRegOk = regRes.ok;
            if (!finalRegOk) {
              const uniqueUsername = username + '_' + Date.now().toString(36);
              const retryReg = await fetch(`${API_BASE}/auth/register/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: uniqueUsername, email, password, role: role || 'customer' }),
              });
              finalRegOk = retryReg.ok;
            }

            if (finalRegOk) {
              // Auto-login to get JWT + real backend profile
              const backendUser = await authenticateToBackend(email, password);
              if (backendUser) {
                // Use the backend user (has real numeric ID)
                newUser = { ...backendUser, password }; // keep password locally for demo re-logins
              }
            }
          }
        } catch {
          // Offline — continue with local user
        }
      }

      const newUsers = [...users, newUser];
      const newUserCart = getStoredUserCart(newUser, null);
      set({ users: newUsers, currentUser: newUser, currentEmployee: null, cart: newUserCart });
      saveToStorage('tenzoo_users', newUsers);
      saveToStorage('tenzoo_currentUser', newUser);
      localStorage.removeItem('tenzoo_currentEmployee');
      try { localStorage.removeItem('tenzoo_cart'); } catch {}
      toast.success(`Account created successfully! Welcome ${name}! 🎉`);
      return newUser;
    },


    logout: () => {
      const currentU = get().currentUser;
      const currentE = get().currentEmployee;
      saveUserCart(currentU, currentE, get().cart);

      const guestCart = getFromStorage<CartItem[]>('tenzoo_cart_guest', []);
      set({ currentUser: null, currentEmployee: null, cart: guestCart });
      localStorage.removeItem('tenzoo_currentUser');
      localStorage.removeItem('tenzoo_currentEmployee');
      try { localStorage.removeItem('tenzoo_cart'); } catch {}
      saveStoredToken(null);
      saveStoredRefreshToken(null);
      toast('Signed out successfully', { icon: '👋' });
    },

    updateUserProfile: (updates) => {
      const user = get().currentUser;
      if (!user) return;
      const updatedUser = { ...user, ...updates };
      const users = get().users.map(u => u.id === user.id ? updatedUser : u);
      set({ currentUser: updatedUser, users });
      saveToStorage('tenzoo_currentUser', updatedUser);
      saveToStorage('tenzoo_users', users);
      toast.success('Profile updated!');
    },

    addUser: (user) => {
      const users = [...get().users, user];
      set({ users });
      saveToStorage('tenzoo_users', users);
      toast.success(`User ${user.name} added.`);
    },

    updateUser: (user) => {
      const users = get().users.map(u => u.id === user.id ? user : u);
      set({ users });
      saveToStorage('tenzoo_users', users);
      if (get().currentUser?.id === user.id) {
        set({ currentUser: user });
        saveToStorage('tenzoo_currentUser', user);
      }
      toast.success('User updated.');
    },

    deleteUser: (id) => {
      const users = get().users.filter(u => u.id !== id);
      set({ users });
      saveToStorage('tenzoo_users', users);
      if (get().currentUser?.id === id) {
        set({ currentUser: null });
        localStorage.removeItem('tenzoo_currentUser');
      }
      toast.success('User deleted.');
    },

    getUserById: (id) => get().users.find(u => u.id === id),

    // Employee Management
    addEmployee: (employee) => {
      const employees = [...get().employees, employee];
      set({ employees });
      saveToStorage('tenzoo_employees', employees);
      toast.success(`Staff member ${employee.name} added.`);
    },

    updateEmployee: (employee) => {
      const employees = get().employees.map(e => e.id === employee.id ? employee : e);
      set({ employees });
      saveToStorage('tenzoo_employees', employees);
      toast.success('Staff member updated.');
    },

    deleteEmployee: (id) => {
      const employees = get().employees.filter(e => e.id !== id);
      set({ employees });
      saveToStorage('tenzoo_employees', employees);
      toast.success('Staff member removed.');
    },

    getEmployeeById: (employeeId) => {
      return get().employees.find(e => e.employeeId === employeeId);
    },

    // Orders & Deliveries
    orders: getFromStorage<Order[]>('tenzoo_orders', []),
    isOrdersLoading: false,

    createOrder: (shippingAddress, paymentMethod, deliverySpeed = 'express', finalTotalAmount) => {
      const user = get().currentUser;
      const cart = get().cart;
      if (!user || cart.length === 0) return null;

      const subtotal = get().getCartTotal();
      const shippingFee = deliverySpeed === 'superfast' ? 500 : deliverySpeed === 'express' ? 200 : 0;
      const tax = subtotal * 0.05;
      const computedTotal = subtotal + shippingFee + tax;
      const totalBill = finalTotalAmount !== undefined ? finalTotalAmount : computedTotal;

      const eta = deliverySpeed === 'superfast' ? '10-15 Mins' : deliverySpeed === 'express' ? '30-45 Mins' : '60-90 Mins';
      const speedLabel = deliverySpeed === 'superfast' ? '⚡ Superfast 10-Min' : deliverySpeed === 'express' ? '🚚 Express 30-Min' : '🛵 Fast Same-Day';

      const exchangeItems = cart.filter(i => i.exchangeDetails);
      const hasMobileExchange = exchangeItems.length > 0;
      const exchangeSummary = exchangeItems.map(i => `${i.exchangeDetails?.brand} ${i.exchangeDetails?.model} (₹${i.exchangeDetails?.exchangeValue?.toLocaleString()} OFF)`).join(', ');

      const deliveryNotes = hasMobileExchange
        ? `[${speedLabel.toUpperCase()}] ETA: ${eta}. 🔄 MOBILE EXCHANGE ORDER: Inspect & pick up ${exchangeSummary} from customer before handing over new phone.`
        : `[${speedLabel.toUpperCase()}] ETA: ${eta}. Customer selected ${speedLabel} delivery.`;

      const orderId = 'TZ-ORD-' + Date.now().toString(36).toUpperCase();
      const order: Order = {
        id: orderId,
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        userPhone: user.phone || '+91 98765 43210',
        items: [...cart],
        totalAmount: totalBill,
        status: 'confirmed',
        shippingAddress,
        paymentMethod,
        paymentStatus: 'paid',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        trackingNumber: 'TZ' + Math.random().toString(36).substring(2, 10).toUpperCase(),
        deliveryOtp: Math.floor(1000 + Math.random() * 9000).toString(),
        deliverySpeed,
        deliveryEta: eta,
        deliveryNotes,
        hasMobileExchange,
        exchangeSummary,
      };



      // Update stock for each item
      cart.forEach(item => {
        get().updateStock(item.product.id, item.quantity);
      });

      const newOrders = [order, ...get().orders];
      set({ orders: newOrders, cart: [] });
      saveToStorage('tenzoo_orders', newOrders);
      saveUserCart(user, null, []);


      // Notify customer
      get().addNotification({
        title: `📦 Order Confirmed (${speedLabel})!`,
        message: `Order #${orderId} for ₹${order.totalAmount.toLocaleString()} has been placed via ${speedLabel} delivery (ETA: ${eta}). Priority rider assigned!`,
        type: 'order',
        orderId,
        link: 'orders',
      });

      toast.success(`🎉 Order #${orderId} Confirmed (${speedLabel} - ${eta})!`, { duration: 4500 });

      void fetch(`${API_BASE}/orders/`, {
        method: 'POST',
        headers: getApiHeaders(),
        body: JSON.stringify({
          items: cart.map(item => ({
            name: item.product.name,
            price: item.product.price,
            quantity: item.quantity,
            image: item.product.image,
          })),
          total_amount: totalBill,
          shipping_address: `${shippingAddress.street}, ${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.zipCode}, ${shippingAddress.country}`,
          delivery_notes: `[${speedLabel.toUpperCase()}] ETA: ${eta}`,
        }),
      }).then(async response => {
        if (response.ok) {
          const backendOrder = await response.json();
          const normalized = normalizeOrder(backendOrder, user);
          const persisted = newOrders.map(existing => existing.id === order.id ? { ...normalized, totalAmount: totalBill, deliverySpeed, deliveryEta: eta } : existing);
          set({ orders: persisted });
          saveToStorage('tenzoo_orders', persisted);
        }
      }).catch(() => undefined);

      return order;
    },



    updateOrderStatus: (orderId, status, employeeId, notes) => {
      let targetOrder: Order | undefined;
      const newOrders = get().orders.map(o => {
        if (o.id !== orderId) return o;
        const updates: Partial<Order> = {
          status,
          updatedAt: new Date().toISOString(),
          deliveryNotes: notes || o.deliveryNotes,
        };
        if (employeeId && status === 'shipped') {
          updates.shippedBy = employeeId;
        }
        if (employeeId && status === 'processing') {
          updates.processedBy = employeeId;
        }
        targetOrder = { ...o, ...updates };
        return targetOrder;
      });

      set({ orders: newOrders });
      saveToStorage('tenzoo_orders', newOrders);

      const riderName = targetOrder?.assignedDeliveryBoyName || 'Delivery Partner';
      const customerName = targetOrder?.userName || 'Customer';

      const statusLabels: Record<string, string> = {
        accepted: 'Accepted & Ready for Pickup 🛒',
        picked_up: 'Picked Up & On The Way 🛵',
        delivered: 'Delivered Successfully! 🎉',
        cancelled: 'Cancelled ❌',
        processing: 'Being Packed in Supermarket 📦',
        shipped: 'Out for Express Delivery 🚚',
        confirmed: 'Confirmed ✅',
      };

      if (status === 'delivered') {
        // 1. Notification for Customer
        get().addNotification({
          title: `🎉 Order #${orderId} Delivered Successfully!`,
          message: `Your order #${orderId} has been delivered by rider ${riderName}. Thank you for shopping with Tenzoo Mart!`,
          type: 'delivery',
          orderId,
          link: 'orders',
        });

        // 2. Notification for Admin
        get().addNotification({
          title: `✅ Order #${orderId} Delivered by Rider`,
          message: `Rider ${riderName} delivered order #${orderId} to customer ${customerName} (${targetOrder?.userPhone || ''}). Payout +₹60 confirmed.`,
          type: 'order',
          orderId,
          link: 'admin',
        });
      } else if (status === 'picked_up') {
        // Customer notification
        get().addNotification({
          title: `🛵 Out for Delivery: #${orderId}`,
          message: `Rider ${riderName} has picked up your order and is on the way to your delivery address!`,
          type: 'delivery',
          orderId,
          link: 'orders',
        });

        // Admin notification
        get().addNotification({
          title: `📦 Order #${orderId} Picked Up`,
          message: `Rider ${riderName} picked up order #${orderId} from supermarket and started delivery.`,
          type: 'order',
          orderId,
          link: 'admin',
        });
      } else {
        get().addNotification({
          title: `Order Status: ${statusLabels[status] || status}`,
          message: `Order #${orderId} status changed to ${status.replace('_', ' ').toUpperCase()}.${notes ? ` Note: ${notes}` : ''}`,
          type: 'order',
          orderId,
          link: 'orders',
        });
      }

      toast.success(`Order #${orderId} marked as ${status.replace('_', ' ').toUpperCase()}!`);

      // Only sync to backend when orderId is a real numeric backend ID (not "TZ-ORD-xxxx")
      if (/^\d+$/.test(String(orderId))) {
        void fetch(`${API_BASE}/orders/${orderId}/update-status/`, {
          method: 'PATCH',
          headers: getApiHeaders(),
          body: JSON.stringify({ status }),
        }).then(async res => {
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            console.warn('Update order status backend error:', err.detail || res.status);
          }
        }).catch(() => undefined);
      }
    },

    createTestOrder: (customerId, productId, deliveryBoyId) => {
      const customer = get().users.find(u => u.id === customerId && u.role === 'customer');
      const product = get().products.find(p => p.id === productId);
      const deliveryBoy = deliveryBoyId
        ? get().users.find(u => u.id === deliveryBoyId && u.role === 'delivery_boy')
        : undefined;
      if (!customer || !product) return null;

      const orderId = 'TZ-ORD-' + Date.now().toString(36).toUpperCase();
      const order: Order = {
        id: orderId,
        userId: customer.id,
        userName: customer.name,
        userEmail: customer.email,
        userPhone: customer.phone || '+91 98765 43210',
        items: [{ product, quantity: 1 }],
        totalAmount: product.price,
        status: 'confirmed',
        shippingAddress: {
          street: '12 Gandhi Road, T. Nagar',
          city: 'Chennai',
          state: 'Tamil Nadu',
          zipCode: '600017',
          country: 'India',
        },
        paymentMethod: 'cod',
        paymentStatus: 'paid',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        trackingNumber: 'TZ' + Math.random().toString(36).substring(2, 10).toUpperCase(),
        assignedDeliveryBoyId: deliveryBoy?.id,
        assignedDeliveryBoyName: deliveryBoy?.name,
        assignedDeliveryBoyPhone: deliveryBoy?.phone || '+91 98401 23456',
        assignedDeliveryBoyBike: deliveryBoy?.bike || 'Hero Splendor',
        assignedDeliveryBoyBikeNumber: deliveryBoy?.bikeNumber || 'TN-09-CD-5678',
        deliveryOtp: '5821',
      };

      const newOrders = [order, ...get().orders];
      set({ orders: newOrders });
      saveToStorage('tenzoo_orders', newOrders);

      get().addNotification({
        title: '📦 New Order Created',
        message: `Order #${orderId} has been created for ${customer.name}.`,
        type: 'order',
        orderId,
        link: 'orders',
      });

      toast.success(`Demo Order #${orderId} generated!`);
      return order;
    },

    assignOrderToDeliveryBoy: (orderId, deliveryBoyId, deliveryBoyName, deliveryBoyPhone, deliveryBoyBike, deliveryBoyBikeNumber) => {
      const newOrders = get().orders.map(o => {
        if (o.id !== orderId) return o;
        return {
          ...o,
          assignedDeliveryBoyId: deliveryBoyId,
          assignedDeliveryBoyName: deliveryBoyName,
          assignedDeliveryBoyPhone: deliveryBoyPhone || o.assignedDeliveryBoyPhone || '+91 98401 23456',
          assignedDeliveryBoyBike: deliveryBoyBike || o.assignedDeliveryBoyBike || 'Honda Activa',
          assignedDeliveryBoyBikeNumber: deliveryBoyBikeNumber || o.assignedDeliveryBoyBikeNumber || 'TN-01-AB-1234',
          status: 'processing' as Order['status'],
          updatedAt: new Date().toISOString(),
        };

      });

      set({ orders: newOrders });
      saveToStorage('tenzoo_orders', newOrders);

      // Trigger notifications for Customer and Admin
      get().addNotification({
        title: '🛵 Delivery Partner Assigned!',
        message: `Delivery partner ${deliveryBoyName} (${deliveryBoyPhone || deliveryBoyBike || 'Express Rider'}) has been assigned to Order #${orderId}.`,
        type: 'delivery',
        orderId,
        link: 'orders',
      });

      get().addNotification({
        title: `📋 Order #${orderId} Assigned to Rider`,
        message: `Order #${orderId} was assigned to ${deliveryBoyName} by Admin. Ready on Rider Portal.`,
        type: 'order',
        orderId,
        link: 'admin',
      });

      toast.success(`Assigned to ${deliveryBoyName}! Order is live on Rider dashboard.`);

      // Only sync to backend when both orderId and deliveryBoyId are numeric backend IDs
      // (local IDs look like "TZ-ORD-xxx" or "user_xxx")
      const isNumeric = (val: string) => /^\d+$/.test(String(val));
      if (isNumeric(orderId) && isNumeric(deliveryBoyId)) {
        void fetch(`${API_BASE}/orders/${orderId}/assign-delivery-boy/`, {
          method: 'PATCH',
          headers: getApiHeaders(),
          body: JSON.stringify({ delivery_boy: Number(deliveryBoyId) }),
        }).then(async res => {
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            console.warn('Assign delivery boy backend error:', err.detail || res.status);
          }
        }).catch(() => undefined);
      }
    },


    getDeliveryBoys: () => [
      ...get().users.filter(u => u.role === 'delivery_boy'),
      ...get().employees.filter(e => e.department === 'delivery')
    ],

    refreshOrders: async () => {
      set({ isOrdersLoading: true });
      const token = getStoredToken();
      if (token) {
        try {
          const response = await fetch(`${API_BASE}/orders/`, { headers: getApiHeaders() });
          if (response.ok) {
            const data = await response.json();
            if (Array.isArray(data) && data.length > 0) {
              const currentUser = get().currentUser;
              const normalized = data.map((order: any) => normalizeOrder(order, currentUser));
              set({ orders: normalized, isOrdersLoading: false });
              saveToStorage('tenzoo_orders', normalized);
              toast.success('Orders refreshed from server!');
              return;
            }
          }
        } catch {
          // fallback
        }
      }

      set({ isOrdersLoading: false });
      toast.success('Orders up to date!');
    },

    getOrdersByUser: (userId) => {
      return get().orders.filter(o => o.userId === userId);
    },

    getDeliveryBoyOrders: (deliveryBoyId) => {
      return get().orders.filter(o => o.assignedDeliveryBoyId === deliveryBoyId);
    },

    getAllOrders: () => get().orders,
    syncOrdersFromStorage: () => {
      const storedOrders = getFromStorage<Order[]>('tenzoo_orders', []);
      set({ orders: storedOrders });
    },

    // Wishlist
    wishlist: getFromStorage<string[]>('tenzoo_wishlist', []),
    toggleWishlist: (productId) => {
      const wishlist = get().wishlist;
      const isAlreadyWishlisted = wishlist.includes(productId);
      const nextWishlist = isAlreadyWishlisted
        ? wishlist.filter(id => id !== productId)
        : [...wishlist, productId];
      set({ wishlist: nextWishlist });
      saveToStorage('tenzoo_wishlist', nextWishlist);
      if (isAlreadyWishlisted) {
        toast('Removed from Wishlist', { icon: '🤍' });
      } else {
        toast.success('Added to Wishlist! ❤️');
      }
    },
    isWishlisted: (productId) => get().wishlist.includes(productId),
    getWishlistProducts: () => get().products.filter(p => get().wishlist.includes(p.id)),

    // Notifications
    notifications: getFromStorage<AppNotification[]>('tenzoo_notifications', defaultNotifications),

    addNotification: (notification) => {
      const newNotif: AppNotification = {
        ...notification,
        id: 'notif_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 5),
        createdAt: new Date().toISOString(),
        read: false,
      };
      const updated = [newNotif, ...get().notifications];
      set({ notifications: updated });
      saveToStorage('tenzoo_notifications', updated);
    },

    markNotificationAsRead: (id) => {
      const updated = get().notifications.map(n => n.id === id ? { ...n, read: true } : n);
      set({ notifications: updated });
      saveToStorage('tenzoo_notifications', updated);
    },

    markAllNotificationsAsRead: () => {
      const updated = get().notifications.map(n => ({ ...n, read: true }));
      set({ notifications: updated });
      saveToStorage('tenzoo_notifications', updated);
      toast.success('All notifications marked as read');
    },

    clearNotifications: () => {
      set({ notifications: [] });
      saveToStorage('tenzoo_notifications', []);
      toast('Notifications cleared', { icon: '🧹' });
    },

    getUnreadNotificationCount: () => {
      return get().notifications.filter(n => !n.read).length;
    },

    // Redeem Codes (Admin & Employee Generated)
    redeemCodes: getFromStorage<RedeemCode[]>('tenzoo_redeem_codes', [
      {
        id: 'RC-100',
        code: 'WELCOME100',
        discountAmount: 100,
        minOrderValue: 299,
        maxUses: 500,
        usedCount: 14,
        expiryDate: '2026-12-31',
        createdRole: 'admin',
        createdByName: 'Master Admin',
        createdAt: new Date().toISOString(),
        isActive: true,
        usedByUsers: []
      },
      {
        id: 'RC-500',
        code: 'SUPER500',
        discountAmount: 500,
        minOrderValue: 999,
        maxUses: 100,
        usedCount: 8,
        expiryDate: '2026-12-31',
        createdRole: 'admin',
        createdByName: 'Master Admin',
        createdAt: new Date().toISOString(),
        isActive: true,
        usedByUsers: []
      },
      {
        id: 'RC-200',
        code: 'TN200',
        discountAmount: 200,
        minOrderValue: 499,
        maxUses: 250,
        usedCount: 22,
        expiryDate: '2026-12-31',
        createdRole: 'employee',
        createdByName: 'Kishore Manager',
        createdAt: new Date().toISOString(),
        isActive: true,
        usedByUsers: []
      }
    ]),

    addRedeemCode: (newCode) => {
      const existing = get().redeemCodes;
      if (existing.some(c => c.code.toUpperCase() === newCode.code.toUpperCase())) {
        toast.error(`Code "${newCode.code}" already exists!`);
        return;
      }
      const updated = [newCode, ...existing];
      set({ redeemCodes: updated });
      saveToStorage('tenzoo_redeem_codes', updated);
      toast.success(`Redeem Code "${newCode.code}" generated (Value: ₹${newCode.discountAmount}) 🎟️`);
    },

    toggleRedeemCodeStatus: (codeId) => {
      const updated = get().redeemCodes.map(c => c.id === codeId ? { ...c, isActive: !c.isActive } : c);
      set({ redeemCodes: updated });
      saveToStorage('tenzoo_redeem_codes', updated);
      toast.success('Redeem code status updated.');
    },

    deleteRedeemCode: (codeId) => {
      const updated = get().redeemCodes.filter(c => c.id !== codeId);
      set({ redeemCodes: updated });
      saveToStorage('tenzoo_redeem_codes', updated);
      toast.success('Redeem code deleted.');
    },

    validateRedeemCode: (codeStr, currentTotal) => {
      const cleanCode = codeStr.trim().toUpperCase();
      const codeObj = get().redeemCodes.find(c => c.code.toUpperCase() === cleanCode);

      if (!codeObj) {
        return { valid: false, discount: 0, message: 'Invalid redeem code' };
      }
      if (!codeObj.isActive) {
        return { valid: false, discount: 0, message: 'This redeem code is currently inactive' };
      }
      if (codeObj.usedCount >= codeObj.maxUses) {
        return { valid: false, discount: 0, message: 'This redeem code has reached maximum usage limit' };
      }
      if (codeObj.minOrderValue && currentTotal < codeObj.minOrderValue) {
        return {
          valid: false,
          discount: 0,
          message: `Minimum cart value of ₹${codeObj.minOrderValue} required for this code`
        };
      }

      return {
        valid: true,
        discount: codeObj.discountAmount,
        message: `🎉 Redeem code "${codeObj.code}" applied! Discount ₹${codeObj.discountAmount}`,
        redeemCode: codeObj
      };
    },

    markRedeemCodeAsUsed: (codeId, userId) => {
      const updated = get().redeemCodes.map(c => {
        if (c.id === codeId) {
          const usedBy = c.usedByUsers || [];
          return {
            ...c,
            usedCount: c.usedCount + 1,
            usedByUsers: [...usedBy, userId]
          };
        }
        return c;
      });
      set({ redeemCodes: updated });
      saveToStorage('tenzoo_redeem_codes', updated);
    },


    // Location / Pincode
    deliveryLocation: getFromStorage<{ address: string; pincode: string }>('tenzoo_location', {
      address: 'Anna Nagar, Chennai',
      pincode: '600040',
    }),
    setDeliveryLocation: (location) => {
      set({ deliveryLocation: location });
      saveToStorage('tenzoo_location', location);
      toast.success(`Delivery address set to ${location.address} (${location.pincode}) 📍`);
    },

    // Global Sync
    isSyncing: false,
    refreshAllData: async () => {
      set({ isSyncing: true });
      try {
        await Promise.all([
          get().refreshProducts(),
          get().refreshOrders(),
        ]);
        toast.success('⚡ Live store & order data synchronized!', { duration: 3000 });
      } catch {
        toast.success('Data synchronized!');
      } finally {
        set({ isSyncing: false });
      }
    },

    // Search
    searchQuery: '',
    setSearchQuery: (query) => set({ searchQuery: query }),
    selectedCategory: 'All',
    setSelectedCategory: (category) => set({ selectedCategory: category }),

    getFilteredProducts: () => {
      const { products, searchQuery, selectedCategory } = get();
      return products.filter(p => {
        const matchesSearch = searchQuery === '' ||
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description.toLowerCase().includes(searchQuery.toLowerCase());
        const productCategory = String(p.category || p.category_name || '').toLowerCase();
        const matchesCategory = selectedCategory === 'All'
          || productCategory === selectedCategory.toLowerCase();
        return matchesSearch && matchesCategory;
      });
    },

    // UI
    isMobileMenuOpen: false,
    setMobileMenuOpen: (open) => set({ isMobileMenuOpen: open }),
  };
});

// Auto-sync store when localStorage changes across browser tabs/windows
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === 'tenzoo_orders') {
      try {
        const updatedOrders = event.newValue ? JSON.parse(event.newValue) : [];
        useStore.setState({ orders: updatedOrders });
      } catch {}
    } else if (event.key === 'tenzoo_currentUser') {
      try {
        const updatedUser = event.newValue ? JSON.parse(event.newValue) : null;
        useStore.setState({ currentUser: updatedUser });
      } catch {}
    } else if (event.key === 'tenzoo_users') {
      try {
        const updatedUsers = event.newValue ? JSON.parse(event.newValue) : [];
        useStore.setState({ users: updatedUsers });
      } catch {}
    }
  });
}

