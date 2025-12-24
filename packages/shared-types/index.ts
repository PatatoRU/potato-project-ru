// Общие типы для всей экосистемы

export enum UserRole {
  CUSTOMER = 'CUSTOMER',
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  COURIER = 'COURIER',
  CHEF = 'CHEF',
}

export enum OrderType {
  DELIVERY = 'DELIVERY',
  PICKUP = 'PICKUP',
  TAKEAWAY = 'TAKEAWAY',
}

export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  PREPARING = 'PREPARING',
  READY = 'READY',
  IN_DELIVERY = 'IN_DELIVERY',
  DELIVERED = 'DELIVERED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum PaymentMethod {
  CARD = 'CARD',
  SBP = 'SBP',
  CASH = 'CASH',
  BONUS = 'BONUS',
  ONLINE_WALLET = 'ONLINE_WALLET',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  PAID = 'PAID',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

export interface User {
  id: string;
  email: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  role: UserRole;
  bonusPoints: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Product {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  images: string[];
  price: number;
  oldPrice?: number;
  weight?: number;
  calories?: number;
  isVegetarian: boolean;
  isVegan: boolean;
  isSpicy: boolean;
  isNew: boolean;
  isPopular: boolean;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}
