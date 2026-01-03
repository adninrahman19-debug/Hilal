
import React from 'react';
import { Wifi, Car, Wind, Utensils, Coffee, ShieldCheck, Heart, UserCheck, Star } from 'lucide-react';
import { Room } from './types';

export const COLORS = {
  primary: '#064e3b', // Deep Sharia Green
  secondary: '#d4af37', // Gold
  accent: '#f9f5f0', // Creamy White
};

export const CONTACT_INFO = {
  name: "Penginapan Syari’ah Sederhana AL HILAL",
  alias: "Homestay Hilal Syariah",
  address: "Jl. Imam Bonjol, Seuneubok, Kec. Johan Pahlawan, Aceh Barat, Aceh 23617",
  whatsapp: "+6285297039545",
  locationCode: "5489+7X",
  coords: { lat: 4.1656492, lng: 96.1199192 },
  checkIn: "14:00",
  checkOut: "12:00",
  rating: 4.8,
  reviewsCount: 617
};

export const FACILITIES = [
  { name: 'Wi-Fi Gratis', icon: <Wifi className="w-6 h-6" /> },
  { name: 'Parkir Gratis', icon: <Car className="w-6 h-6" /> },
  { name: 'AC Full', icon: <Wind className="w-6 h-6" /> },
  { name: 'Restoran Halal', icon: <Utensils className="w-6 h-6" /> },
  { name: 'Musholla', icon: <Heart className="w-6 h-6" /> },
  { name: 'Keamanan 24 Jam', icon: <ShieldCheck className="w-6 h-6" /> },
];

export const MOCK_ROOMS: Room[] = [
  {
    id: '1',
    name: 'Superior Single',
    type: 'Single',
    price: 250000,
    image: 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&q=80&w=800',
    description: 'Nyaman untuk pelancong tunggal dengan standar syariah yang ketat, memberikan ketenangan optimal setelah perjalanan jauh.',
    facilities: ['AC', 'Wi-Fi', 'Sarapan'],
    isAvailable: true,
    rating: 4.7,
    reviewCount: 124,
    reviews: [
      { id: 'r1', user: 'Faisal Akbar', rating: 5, comment: 'Sangat bersih dan tenang. Cocok untuk istirahat setelah perjalanan jauh.', date: '2024-05-10' },
      { id: 'r2', user: 'Dewi Lestari', rating: 4, comment: 'Layanannya ramah, lokasi sangat strategis dekat pusat kota.', date: '2024-05-08' }
    ]
  },
  {
    id: '2',
    name: 'Deluxe Family',
    type: 'Family',
    price: 450000,
    image: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&q=80&w=800',
    description: 'Ruang luas untuk keluarga tercinta, privasi terjaga maksimal dengan fasilitas penunjang ibadah yang lengkap.',
    facilities: ['AC', 'Wi-Fi', 'TV', 'Sarapan'],
    isAvailable: true,
    rating: 4.9,
    reviewCount: 215,
    reviews: [
      { id: 'r3', user: 'Ibu Rahma', rating: 5, comment: 'Anak-anak suka sekali menginap di sini. Kamarnya wangi dan sprei sangat rapi.', date: '2024-05-12' },
      { id: 'r4', user: 'Pak Yusuf', rating: 5, comment: 'Prinsip syariahnya benar-benar dijaga, membuat hati tenang menginap bersama istri.', date: '2024-05-11' }
    ]
  },
  {
    id: '3',
    name: 'Executive Suite',
    type: 'Suite',
    price: 650000,
    image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=80&w=800',
    description: 'Kemewahan dalam kesederhanaan. Fasilitas lengkap dengan pemandangan kota Meulaboh yang menawan.',
    facilities: ['AC', 'Wi-Fi', 'Minibar Halal', 'Sofa'],
    isAvailable: false,
    rating: 4.8,
    reviewCount: 98,
    reviews: [
      { id: 'r5', user: 'Andi Setiawan', rating: 5, comment: 'Kamar paling mewah di Meulaboh menurut saya. Fasilitas lengkap dan view mantap.', date: '2024-05-05' },
      { id: 'r6', user: 'Siti Maryam', rating: 4, comment: 'Sangat recommended untuk perjalanan dinas. Internetnya kencang.', date: '2024-05-01' }
    ]
  }
];
