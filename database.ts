
import { Room, Promo, PaymentMethod, User, UserRole, Booking } from './types';

export const INITIAL_PAYMENT_METHODS: PaymentMethod[] = [
  { id: 'pay-1', provider: 'Bank Aceh', type: 'BANK', accountNumber: '010.01.99.654321-0', accountName: 'AL HILAL SYARIAH', isActive: true },
  { id: 'pay-2', provider: 'BSI (Bank Syariah Indonesia)', type: 'BANK', accountNumber: '7712345678', accountName: 'PENGINAPAN AL HILAL', isActive: true },
  { id: 'pay-3', provider: 'BCA Syariah', type: 'BANK', accountNumber: '8820987654', accountName: 'HILAL MANAGEMENT', isActive: true },
  { id: 'pay-4', provider: 'Bank Mandiri', type: 'BANK', accountNumber: '1580001234567', accountName: 'AL HILAL ACEH', isActive: true },
  { id: 'pay-5', provider: 'QRIS All Payment', type: 'EWALLET', qrImage: 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=QRIS_HILAL_SYARIAH_OFFICIAL', isActive: true },
  { id: 'pay-6', provider: 'Dana', type: 'EWALLET', accountNumber: '085297039545', accountName: 'Admin Hilal', isActive: true },
  { id: 'pay-7', provider: 'Gopay', type: 'EWALLET', accountNumber: '085297039545', accountName: 'Admin Hilal', isActive: true },
  { id: 'pay-8', provider: 'OVO', type: 'EWALLET', accountNumber: '085297039545', accountName: 'Admin Hilal', isActive: true },
  { id: 'pay-9', provider: 'Bayar Tunai (Resepsionis)', type: 'CASH', isActive: true }
];

export const INITIAL_ROOMS: Room[] = [
  {
    id: '1',
    name: 'Superior Single',
    type: 'Single',
    price: 250000,
    image: 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&q=80&w=800',
    description: 'Nyaman untuk pelancong tunggal dengan standar syariah yang ketat.',
    facilities: ['AC', 'Wi-Fi', 'Sarapan'],
    isAvailable: true,
    rating: 4.7,
    reviewCount: 124,
    reviews: [],
    promoCode: 'HILALNEW'
  },
  {
    id: '2',
    name: 'Deluxe Family',
    type: 'Family',
    price: 450000,
    image: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&q=80&w=800',
    description: 'Ruang luas untuk keluarga dengan privasi terjaga maksimal.',
    facilities: ['AC', 'Wi-Fi', 'TV', 'Sarapan', 'Sofa Bed'],
    isAvailable: true,
    rating: 4.9,
    reviewCount: 215,
    reviews: [],
    promoCode: 'RAMADANBERKAH'
  },
  {
    id: '3',
    name: 'Executive Suite',
    type: 'Suite',
    price: 650000,
    image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=80&w=800',
    description: 'Kemewahan dalam kesederhanaan dengan pemandangan kota Meulaboh.',
    facilities: ['AC', 'Wi-Fi', 'Minibar Halal', 'Sofa', 'Balkon'],
    isAvailable: true,
    rating: 4.8,
    reviewCount: 98,
    reviews: []
  }
];

export const INITIAL_PROMOS: Promo[] = [
  { id: 'p1', code: 'RAMADANBERKAH', discount: 15, type: 'percentage', description: 'Diskon spesial keberkahan', expiryDate: '2024-06-30', isActive: true },
  { id: 'p2', code: 'HILALNEW', discount: 25000, type: 'fixed', description: 'Potongan khusus tamu baru', expiryDate: '2024-12-31', isActive: true }
];

export const INITIAL_BOOKINGS: Booking[] = [
  { id: 'BK-7701', userId: '4', guestName: 'Tamu Terhormat', roomName: 'Superior Single', checkIn: '2024-05-28', checkOut: '2024-05-30', status: 'Pending', totalPrice: 475000, date: '2024-05-21' }
];

export const DEMO_USERS: User[] = [
  { id: '1', username: 'operator_hilal', name: 'System Operator', role: UserRole.OPERATOR },
  { id: '2', username: 'owner_hilal', name: 'Pemilik Hilal', role: UserRole.OWNER },
  { id: '3', username: 'admin_hilal', name: 'Resepsionis Utama', role: UserRole.ADMIN },
  { id: '4', username: 'guest_hilal', name: 'Tamu Terhormat', role: UserRole.GUEST },
];
