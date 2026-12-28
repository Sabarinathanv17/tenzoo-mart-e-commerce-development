export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  category_name?: string;
  image: string;
  images?: string[];
  rating: number;
  reviews: number;
  inStock: boolean;
  stock: number;
  seller: string;
  features: string[];
  unit?: string;
  badge?: string;
  highlights?: string[];
  specifications?: Record<string, string>;
  addedBy?: string; // Employee ID who added the product
  addedAt?: string;
}


export interface MobileExchangeDetails {
  brand: string;
  model: string;
  ram?: string;
  storage?: string;
  condition: 'flawless' | 'good' | 'average';
  conditionDeductionPercent: number;
  baseExchangeRate: number;
  exchangeValue: number;
  imei?: string;
}


export interface CartItem {
  product: Product;
  quantity: number;
  exchangeDetails?: MobileExchangeDetails;
}

export interface ActiveCustomerCart {
  userId: string;
  userName: string;
  userEmail: string;
  userPhone?: string;
  items: CartItem[];
  totalAmount: number;
  updatedAt: string;
}


export interface Order {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone?: string;
  items: CartItem[];
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'processing' | 'accepted' | 'picked_up' | 'shipped' | 'delivered' | 'cancelled';
  shippingAddress: Address;
  paymentMethod: string;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  createdAt: string;
  updatedAt: string;
  trackingNumber?: string;
  processedBy?: string; // Employee ID who processed/shipped
  shippedBy?: string; // Employee ID who shipped
  shippingNotes?: string;
  assignedDeliveryBoyId?: string;
  assignedDeliveryBoyName?: string;
  assignedDeliveryBoyPhone?: string;
  assignedDeliveryBoyBike?: string;
  assignedDeliveryBoyBikeNumber?: string;
  deliveryOtp?: string;
  deliveryNotes?: string;
  deliverySpeed?: 'superfast' | 'express' | 'standard';
  deliveryEta?: string;
  hasMobileExchange?: boolean;
  exchangeSummary?: string;
}


export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'customer' | 'admin' | 'super_admin' | 'employee' | 'delivery_boy';
  avatar?: string;
  address?: Address;
  phone?: string;
  aadhar?: string;
  licence?: string;
  bike?: string;
  bikeNumber?: string;
  createdAt: string;
}

export interface Employee {
  id: string;
  employeeId: string; // e.g., "EMP001"
  name: string;
  email: string;
  password: string;
  phone: string;
  department: 'warehouse' | 'inventory' | 'shipping' | 'customer_service' | 'delivery';
  position: string;
  status: 'active' | 'inactive';
  hireDate: string;
  createdAt: string;
  permissions: {
    canAddProducts: boolean;
    canEditProducts: boolean;
    canDeleteProducts: boolean;
    canManageOrders: boolean;
    canShipOrders: boolean;
  };
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone?: string;
  items: CartItem[];
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'processing' | 'accepted' | 'picked_up' | 'shipped' | 'delivered' | 'cancelled';
  shippingAddress: Address;
  paymentMethod: string;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  createdAt: string;
  updatedAt: string;
  trackingNumber?: string;
  processedBy?: string; // Employee ID who processed/shipped
  shippedBy?: string; // Employee ID who shipped
  shippingNotes?: string;
  assignedDeliveryBoyId?: string;
  assignedDeliveryBoyName?: string;
  assignedDeliveryBoyPhone?: string;
  assignedDeliveryBoyBike?: string;
  assignedDeliveryBoyBikeNumber?: string;
  deliveryOtp?: string;
  deliveryNotes?: string;
  deliverySpeed?: 'superfast' | 'express' | 'standard';
  deliveryEta?: string;
}


export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'order' | 'delivery' | 'promo' | 'system';
  read: boolean;
  createdAt: string;
  orderId?: string;
  link?: string;
}

export interface RedeemCode {
  id: string;
  code: string;
  discountAmount: number;
  codeType?: 'fixed' | 'percentage';
  minOrderValue?: number;
  maxUses: number;
  usedCount: number;
  expiryDate: string;
  createdRole: 'admin' | 'employee';
  createdByName: string;
  createdAt: string;
  isActive: boolean;
  usedByUsers?: string[];
}


