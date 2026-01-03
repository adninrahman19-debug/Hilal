
export enum UserRole {
  OPERATOR = 'OPERATOR',
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
  GUEST = 'GUEST'
}

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
}

export interface RoomReview {
  id: string;
  user: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Room {
  id: string;
  name: string;
  type: string;
  price: number;
  image: string;
  description: string;
  facilities: string[];
  isAvailable: boolean;
  rating: number;
  reviewCount: number;
  reviews: RoomReview[];
  promoCode?: string;
}

export interface Booking {
  id: string;
  userId: string;
  guestName: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  status: 'Pending' | 'Confirmed' | 'CheckedIn' | 'CheckedOut' | 'Cancelled';
  totalPrice: number;
  date: string;
}

export interface Promo {
  id: string;
  code: string;
  discount: number;
  type: 'percentage' | 'fixed';
  description: string;
  expiryDate: string;
  isActive: boolean;
}

export interface PaymentMethod {
  id: string;
  provider: string; // e.g., 'Bank Aceh', 'BSI', 'Dana'
  type: 'BANK' | 'EWALLET' | 'CASH';
  accountNumber?: string;
  accountName?: string;
  qrImage?: string;
  isActive: boolean;
}

export interface SystemLog {
  id: string;
  timestamp: string;
  action: string;
  user: string;
  severity: 'info' | 'warning' | 'error';
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  type: 'success' | 'info' | 'warning';
}
