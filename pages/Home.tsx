
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Menu, X, Star, MapPin, Phone, MessageSquare, Instagram, Facebook, ArrowRight, ChevronDown, Send, Bot, User as UserIcon, Loader2, Sparkles, Heart, ChevronLeft, ChevronRight, MessageCircle, Filter, SlidersHorizontal, ArrowUpDown, Bell, Calendar as CalendarIcon, Mail, Clock, ExternalLink, ShieldCheck, CheckCircle2, Leaf, HeartHandshake, Compass, Info, CreditCard, QrCode, Building, Wallet, Tag, Copy, FileText } from 'lucide-react';
import { CONTACT_INFO, FACILITIES, COLORS, MOCK_ROOMS } from '../constants';
import { Room, User, AppNotification, Promo, PaymentMethod } from '../types';
import { GoogleGenAI } from "@google/genai";

interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

interface HomeProps {
  user?: User | null;
  rooms: Room[];
  promos?: Promo[];
  paymentMethods?: PaymentMethod[];
  onAddNotification?: (notif: Omit<AppNotification, 'id' | 'timestamp' | 'isRead'>) => void;
  onCreateBooking?: (room: Room, checkIn: string, checkOut: string, totalPrice: number) => void;
}

const HERO_IMAGES = [
  { url: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=2000", alt: "Eksterior Modern Hilal Syariah" },
  { url: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&q=80&w=2000", alt: "Interior Kamar Deluxe yang Menenangkan" },
  { url: "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&q=80&w=2000", alt: "Suasana Homestay yang Hangat" },
  { url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=2000", alt: "Ruang Makan dan Fasilitas Halal" }
];

const Home: React.FC<HomeProps> = ({ user, rooms, promos = [], paymentMethods = [], onAddNotification, onCreateBooking }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [bookingRoom, setBookingRoom] = useState<Room | null>(null);
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  
  // Booking Form State
  const [checkIn, setCheckIn] = useState(new Date().toISOString().split('T')[0]);
  const [checkOut, setCheckOut] = useState(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [selectedPaymentId, setSelectedPaymentId] = useState<string>(paymentMethods.find(p => p.isActive)?.id || '');

  const [filterType, setFilterType] = useState<string>('Semua');
  const [maxPrice, setMaxPrice] = useState<number>(1000000);
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<string>('rekomendasi');
  
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', content: 'Assalamu’alaikum! Saya Asisten Hilal. Ada yang bisa saya bantu terkait reservasi, lokasi, atau aturan menginap di Hilal Syariah?' }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [bookmarkedRooms, setBookmarkedRooms] = useState<string[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(() => { scrollToBottom(); }, [messages, isTyping]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentSlide((prev) => (prev + 1) % HERO_IMAGES.length), 6000);
    return () => clearInterval(timer);
  }, []);

  const activePaymentMethods = useMemo(() => paymentMethods.filter(p => p.isActive), [paymentMethods]);
  const selectedPayment = useMemo(() => paymentMethods.find(p => p.id === selectedPaymentId), [paymentMethods, selectedPaymentId]);

  const nights = useMemo(() => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  }, [checkIn, checkOut]);

  const bookingCalculations = useMemo(() => {
    if (!bookingRoom) return { subtotal: 0, discount: 0, total: 0, promo: null };
    const subtotal = bookingRoom.price * nights;
    let discount = 0;
    let activePromo = null;

    if (bookingRoom.promoCode) {
      activePromo = promos.find(p => p.code === bookingRoom.promoCode && p.isActive);
      if (activePromo) {
        if (activePromo.type === 'percentage') {
          discount = (subtotal * activePromo.discount) / 100;
        } else {
          discount = activePromo.discount;
        }
      }
    }

    return { subtotal, discount, total: subtotal - discount, promo: activePromo };
  }, [bookingRoom, nights, promos]);

  const scrollToSection = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setIsMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % HERO_IMAGES.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + HERO_IMAGES.length) % HERO_IMAGES.length);

  const toggleBookmark = (id: string) => {
    setBookmarkedRooms(prev => prev.includes(id) ? prev.filter(roomId => roomId !== id) : [...prev, id]);
  };

  const filteredRooms = useMemo(() => {
    let result = [...rooms];
    if (filterType !== 'Semua') result = result.filter(room => room.type === filterType);
    result = result.filter(room => room.price <= maxPrice);
    result = result.filter(room => room.rating >= minRating);
    if (sortBy === 'harga-rendah') result.sort((a, b) => a.price - b.price);
    else if (sortBy === 'harga-tinggi') result.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating-tertinggi') result.sort((a, b) => b.rating - a.rating);
    return result;
  }, [rooms, filterType, maxPrice, minRating, sortBy]);

  const handleSendMessage = async (e?: React.FormEvent, customMsg?: string) => {
    if (e) e.preventDefault();
    const messageToSend = customMsg || chatInput;
    if (!messageToSend.trim() || isTyping) return;
    
    setMessages(prev => [...prev, { role: 'user', content: messageToSend }]);
    setChatInput('');
    setIsTyping(true);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const context = `You are "Asisten Hilal", the AI assistant for "Penginapan Syari’ah Sederhana AL HILAL". Address: ${CONTACT_INFO.address}. Key Rule: Strictly Sharia-compliant. Only married couples or same-gender guests. Facilities: ${FACILITIES.map(f => f.name).join(', ')}. Response: Bahasa Indonesia, Polite, Warm. Use occasional Islamic greetings like Assalamu'alaikum and Jazakallah Khair.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [...messages, { role: 'user', content: messageToSend }].map(m => ({ 
          role: m.role,
          parts: [{ text: m.content }] 
        })),
        config: { systemInstruction: context, temperature: 0.7 }
      });
      
      const aiText = response.text || "Mohon maaf, terjadi kendala teknis. Silakan hubungi admin kami melalui WhatsApp.";
      
      setMessages(prev => [...prev, { role: 'model', content: aiText }]);
      
      if (!isChatOpen) {
        setUnreadChatCount(prev => prev + 1);
      }

      if (onAddNotification) {
        onAddNotification({ 
          userId: user?.id || 'all', 
          title: 'Pesan Baru: Asisten Hilal', 
          message: aiText.length > 80 ? aiText.substring(0, 77) + '...' : aiText, 
          type: 'info' 
        });
      }

    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', content: "Afwan, saya tidak bisa memproses permintaan Anda saat ini." }]);
    } finally { 
      setIsTyping(false); 
    }
  };

  const handleToggleChat = () => {
    setIsChatOpen(!isChatOpen);
    if (!isChatOpen) setUnreadChatCount(0);
  };

  const confirmBooking = () => {
    if (bookingRoom && onCreateBooking) {
      onCreateBooking(bookingRoom, checkIn, checkOut, bookingCalculations.total);
      setBookingRoom(null);
    }
  };

  const mapUrl = `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3972.1818223631484!2d${CONTACT_INFO.coords.lng}!3d${CONTACT_INFO.coords.lat}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x303ec47900000001%3A0x705297039545!2sHomestay%20Hilal%20Syariah!5e0!3m2!1id!2sid!4v1716300000000!5m2!1sid!2sid`;

  return (
    <div className="relative selection:bg-emerald-100 selection:text-emerald-900">
      {/* Navigation */}
      <nav className="fixed w-full z-50 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-2 cursor-pointer" onClick={(e) => scrollToSection(e, 'home')}>
              <div className="w-10 h-10 sharia-green rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg">H</div>
              <div><h1 className="text-lg font-bold text-sharia leading-tight">AL HILAL</h1><p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Syari'ah Homestay</p></div>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <button onClick={(e) => scrollToSection(e, 'home')} className="text-slate-900 hover:text-sharia font-black transition-colors">Beranda</button>
              <button onClick={(e) => scrollToSection(e, 'about')} className="text-slate-900 hover:text-sharia font-black transition-colors">Tentang Kami</button>
              <button onClick={(e) => scrollToSection(e, 'rooms')} className="text-slate-900 hover:text-sharia font-black transition-colors">Kamar</button>
              <button onClick={(e) => scrollToSection(e, 'facilities')} className="text-slate-900 hover:text-sharia font-black transition-colors">Fasilitas</button>
              <button onClick={(e) => scrollToSection(e, 'contact')} className="text-slate-900 hover:text-sharia font-black transition-colors">Kontak</button>
              {user ? (
                <button onClick={() => window.location.hash = 'dashboard'} className="flex items-center gap-2 text-sharia font-black bg-emerald-50 px-5 py-2 rounded-full border border-emerald-100 transition-all hover:bg-emerald-100 shadow-sm"><UserIcon size={18} /> Dashboard</button>
              ) : (
                <button onClick={() => window.location.hash = 'login'} className="sharia-green text-white px-6 py-2.5 rounded-full font-black hover:opacity-90 shadow-lg transition-all active:scale-95">Masuk / Daftar</button>
              )}
            </div>
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden text-slate-900 p-2 transition-transform active:scale-90">{isMenuOpen ? <X size={28} /> : <Menu size={28} />}</button>
          </div>
        </div>
        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 p-6 animate-in slide-in-from-top duration-300">
            <div className="flex flex-col gap-4 text-center">
              <button onClick={(e) => scrollToSection(e, 'home')} className="font-black text-slate-900 text-lg py-2">Beranda</button>
              <button onClick={(e) => scrollToSection(e, 'about')} className="font-black text-slate-900 text-lg py-2">Tentang Kami</button>
              <button onClick={(e) => scrollToSection(e, 'rooms')} className="font-black text-slate-900 text-lg py-2">Kamar</button>
              <button onClick={(e) => scrollToSection(e, 'facilities')} className="font-black text-slate-900 text-lg py-2">Fasilitas</button>
              <button onClick={(e) => scrollToSection(e, 'contact')} className="font-black text-slate-900 text-lg py-2">Kontak</button>
              {user ? (
                <button onClick={() => { window.location.hash = 'dashboard'; setIsMenuOpen(false); }} className="sharia-green text-white py-4 rounded-2xl font-black shadow-lg">Dashboard</button>
              ) : (
                <button onClick={() => { window.location.hash = 'login'; setIsMenuOpen(false); }} className="sharia-green text-white py-4 rounded-2xl font-black shadow-lg">Login / Daftar</button>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section id="home" className="relative h-screen flex items-center pt-20 overflow-hidden scroll-mt-20">
        <div className="absolute inset-0 z-0">
          {HERO_IMAGES.map((img, idx) => (
            <div key={idx} className={`absolute inset-0 transition-opacity duration-1000 ${idx === currentSlide ? 'opacity-100' : 'opacity-0'}`}>
              <img src={img.url} className="w-full h-full object-cover scale-105" alt={img.alt} />
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/90 via-emerald-950/40 to-transparent"></div>
            </div>
          ))}
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 w-full text-white space-y-6">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 animate-in fade-in slide-in-from-left duration-700">
            <Star className="text-yellow-400 w-4 h-4 fill-yellow-400" />
            <span className="text-sm font-black text-white">Peringkat {CONTACT_INFO.rating} dari {CONTACT_INFO.reviewsCount} Ulasan Google</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-serif font-extrabold leading-tight max-w-4xl animate-in fade-in slide-in-from-left duration-1000">
            Kenyamanan <span className="text-emerald-400 italic underline decoration-emerald-500/50 underline-offset-8">Syari'ah</span> Terbaik di Aceh Barat
          </h1>
          <p className="text-lg md:text-xl text-white font-bold max-w-2xl leading-relaxed animate-in fade-in slide-in-from-left duration-1000 delay-300">
            Selamat datang di AL HILAL. Penginapan yang memadukan kesederhanaan, keramahtamahan lokal, dan prinsip Syari'ah yang menenangkan hati.
          </p>
          <div className="flex flex-wrap gap-4 pt-4 animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-500">
            <button onClick={(e) => scrollToSection(e, 'rooms')} className="bg-emerald-500 text-white px-10 py-5 rounded-full font-black text-lg hover:bg-emerald-400 transition-all flex items-center gap-2 shadow-2xl shadow-emerald-500/40 active:scale-95">Cek Ketersediaan <ArrowRight size={20} /></button>
            <a href={`https://wa.me/${CONTACT_INFO.whatsapp.replace('+', '')}`} target="_blank" rel="noreferrer" className="bg-white/20 backdrop-blur-md border border-white/40 text-white px-10 py-5 rounded-full font-black text-lg hover:bg-white/30 transition-all flex items-center gap-2 active:scale-95 shadow-xl"><MessageCircle size={20} /> Booking via WA</a>
          </div>
        </div>
        
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white animate-bounce opacity-90 cursor-pointer" onClick={(e) => scrollToSection(e, 'about')}>
          <ChevronDown size={48} />
        </div>
      </section>

      {/* Tentang Kami Section */}
      <section id="about" className="py-32 bg-white relative overflow-hidden scroll-mt-20">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-50 rounded-full translate-x-1/2 -translate-y-1/2 opacity-50 blur-3xl"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div className="relative group">
              <div className="relative z-10 rounded-[48px] overflow-hidden shadow-2xl">
                 <img src="https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&q=80&w=1200" alt="About Al Hilal" className="w-full aspect-[4/5] object-cover group-hover:scale-105 transition-transform duration-700" />
                 <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/60 to-transparent"></div>
              </div>
              <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-sharia rounded-[40px] p-8 text-white hidden md:flex flex-col justify-end shadow-2xl z-20">
                 <p className="text-4xl font-serif font-black italic mb-2 text-white">10+</p>
                 <p className="text-xs font-black uppercase tracking-widest leading-relaxed text-white">Tahun Melayani dengan Prinsip Syari'ah</p>
              </div>
              <div className="absolute top-10 -left-10 w-24 h-24 bg-yellow-400 rounded-2xl hidden md:flex items-center justify-center text-sharia shadow-xl rotate-12 z-20">
                 <ShieldCheck size={48} />
              </div>
            </div>
            
            <div className="space-y-10">
              <div className="space-y-4">
                <h2 className="text-emerald-800 font-black tracking-widest uppercase text-sm flex items-center gap-2"><Leaf size={18} /> Tentang Al Hilal</h2>
                <h3 className="text-4xl md:text-5xl font-serif font-bold text-slate-900 leading-tight">Membangun Kepercayaan Melalui Kesederhanaan</h3>
              </div>
              
              <div className="space-y-6 text-slate-900 leading-relaxed text-lg font-medium">
                <p>
                  Penginapan Syari’ah Sederhana AL HILAL lahir dari visi untuk menghadirkan akomodasi yang tidak hanya nyaman secara fisik, tetapi juga tenang secara rohani. Di tengah pesatnya perkembangan Meulaboh, kami tetap teguh memegang prinsip syariat Islam demi kenyamanan bersama.
                </p>
                <p className="font-black text-sharia italic">
                  "Kami percaya bahwa istirahat yang berkualitas dimulai dari lingkungan yang bersih, aman, dan terjaga dalam nilai-nilai keislaman."
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-8">
                <div className="flex gap-4">
                   <div className="w-12 h-12 bg-emerald-50 text-sharia rounded-xl flex items-center justify-center shrink-0 shadow-sm"><HeartHandshake size={24} /></div>
                   <div>
                     <h4 className="font-black text-slate-900 mb-1">Ramah Lokal</h4>
                     <p className="text-sm text-slate-700 font-bold">Keramahtamahan khas Aceh yang tulus dan hangat bagi setiap tamu.</p>
                   </div>
                </div>
                <div className="flex gap-4">
                   <div className="w-12 h-12 bg-emerald-50 text-sharia rounded-xl flex items-center justify-center shrink-0 shadow-sm"><CheckCircle2 size={24} /></div>
                   <div>
                     <h4 className="font-black text-slate-900 mb-1">Standar Syariah</h4>
                     <p className="text-sm text-slate-700 font-bold">Menjaga kenyamanan antar tamu secara islami dan amanah.</p>
                   </div>
                </div>
              </div>

              <div className="pt-6">
                <button onClick={(e) => scrollToSection(e, 'contact')} className="inline-flex items-center gap-2 text-sharia font-black text-xl hover:gap-6 transition-all">Hubungi Admin Kami <ArrowRight size={24} /></button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Rooms Section */}
      <section id="rooms" className="py-32 bg-slate-50 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end gap-10 mb-20">
            <div className="max-w-3xl space-y-4">
              <h2 className="text-emerald-800 font-black tracking-widest uppercase text-sm flex items-center gap-2"><Compass size={18} /> Pilihan Kamar</h2>
              <h3 className="text-4xl md:text-5xl font-serif font-bold text-slate-900">Kamar Elegan & Menenangkan</h3>
              <p className="text-slate-800 text-lg font-bold leading-relaxed">Pilih tipe kamar yang sesuai dengan kebutuhan perjalanan Anda. Setiap sudut dirancang untuk memberikan ketenangan maksimal.</p>
            </div>
            
            <div className="flex bg-white p-2 rounded-2xl shadow-sm border border-slate-200 w-full md:w-auto overflow-x-auto no-scrollbar">
              {['Semua', 'Single', 'Family', 'Suite'].map(t => (
                <button 
                  key={t}
                  onClick={() => setFilterType(t)}
                  className={`px-8 py-3.5 rounded-xl text-sm font-black transition-all whitespace-nowrap ${filterType === t ? 'bg-sharia text-white shadow-xl' : 'text-slate-900 hover:bg-emerald-50'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
            {filteredRooms.map((room) => (
              <div key={room.id} className="group bg-white rounded-[40px] overflow-hidden shadow-sm hover:shadow-2xl transition-all border border-slate-100 flex flex-col h-full">
                <div className="h-72 overflow-hidden relative">
                  <img src={room.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={room.name} />
                  <div className="absolute top-6 left-6 flex flex-col gap-2">
                    <span className="px-4 py-1.5 bg-white/95 backdrop-blur rounded-full text-[10px] font-black uppercase tracking-widest text-sharia shadow-md border border-white/40">
                      {room.type} Room
                    </span>
                    {room.promoCode && (
                       <span className="px-4 py-1.5 bg-yellow-400 text-sharia rounded-full text-[10px] font-black uppercase tracking-widest shadow-md flex items-center gap-1 animate-pulse">
                         <Tag size={12} /> Promo Aktif
                       </span>
                    )}
                  </div>
                  <button onClick={() => toggleBookmark(room.id)} className="absolute top-6 right-6 p-3 bg-white/95 backdrop-blur rounded-full shadow-lg group/btn transition-all active:scale-90">
                    <Heart size={20} className={bookmarkedRooms.includes(room.id) ? 'fill-red-500 text-red-500' : 'text-slate-900 group-hover/btn:text-red-500'} />
                  </button>
                </div>
                <div className="p-10 flex-1 flex flex-col justify-between space-y-8">
                  <div className="space-y-4">
                    <div className="flex items-center gap-1 text-yellow-500">
                      {[1,2,3,4,5].map(s => <Star key={s} size={14} fill={s <= Math.floor(room.rating) ? "currentColor" : "none"} />)}
                      <span className="text-slate-900 font-black text-sm ml-2">{room.rating}</span>
                    </div>
                    <h4 className="text-2xl font-black text-slate-900 group-hover:text-sharia transition-colors">{room.name}</h4>
                    <p className="text-slate-800 text-sm font-bold leading-relaxed line-clamp-3">{room.description}</p>
                    <div className="flex flex-wrap gap-2 pt-2">
                       {room.facilities.map((f, i) => (
                         <span key={i} className="bg-emerald-50 text-emerald-900 px-3 py-1 rounded-lg text-[10px] font-black border border-emerald-200/50 uppercase">{f}</span>
                       ))}
                    </div>
                  </div>
                  <div className="pt-8 border-t border-slate-100 flex items-center justify-between gap-4">
                    <div className="shrink-0">
                      <p className="text-[10px] text-slate-700 uppercase font-black tracking-widest">Harga / Malam</p>
                      <p className="text-2xl font-black text-sharia">Rp {room.price.toLocaleString('id-ID')}</p>
                    </div>
                    <button 
                      onClick={() => {
                        if (!user) window.location.hash = 'login';
                        else setBookingRoom(room);
                      }} 
                      className="bg-sharia text-white px-8 py-4 rounded-2xl font-black hover:bg-emerald-800 shadow-xl shadow-emerald-950/20 transition-all active:scale-95 text-sm"
                    >
                      Pesan Sekarang
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Facilities Section */}
      <section id="facilities" className="py-32 bg-white overflow-hidden scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end gap-10 mb-24">
            <div className="max-w-2xl space-y-4">
              <h2 className="text-emerald-800 font-black tracking-widest uppercase text-sm flex items-center gap-2">⭐ Fasilitas Premium</h2>
              <h3 className="text-4xl md:text-5xl font-serif font-bold text-slate-900 leading-tight">Kualitas Terbaik Untuk Kenyamanan Ibadah & Istirahat</h3>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
            {FACILITIES.map((facility, i) => (
              <div key={i} className="flex flex-col items-center text-center p-10 bg-slate-50 rounded-[40px] hover:bg-emerald-50 hover:scale-105 transition-all group border border-slate-100 hover:border-emerald-200 cursor-default">
                <div className="w-20 h-20 bg-white text-sharia rounded-3xl flex items-center justify-center shadow-md group-hover:bg-sharia group-hover:text-white transition-all duration-500 mb-6 group-hover:rotate-6">
                  {React.cloneElement(facility.icon as React.ReactElement<any>, { className: "w-10 h-10 stroke-[2.5]" })}
                </div>
                <p className="font-black text-slate-950 text-sm tracking-tight">{facility.name}</p>
                <div className="w-12 h-1.5 bg-sharia/30 rounded-full mt-4 group-hover:w-20 group-hover:bg-sharia transition-all"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-32 bg-slate-50 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-20 items-start">
            <div className="space-y-16">
              <div className="space-y-4">
                <h2 className="text-emerald-800 font-black tracking-widest uppercase text-sm flex items-center gap-2"><Phone size={18} /> Hubungi Kami</h2>
                <h3 className="text-4xl md:text-5xl font-serif font-bold text-slate-900 leading-tight">Terhubung dengan Kami di Meulaboh</h3>
              </div>

              <div className="grid sm:grid-cols-2 gap-10">
                <div className="flex gap-6 items-start">
                  <div className="w-14 h-14 bg-white text-sharia rounded-2xl flex items-center justify-center shadow-sm shrink-0 border border-slate-100">
                    <MapPin size={24} className="stroke-[2.5]" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-600">Alamat Lengkap</p>
                    <p className="font-black text-slate-900 leading-relaxed text-sm">{CONTACT_INFO.address}</p>
                  </div>
                </div>

                <div className="flex gap-6 items-start">
                  <div className="w-14 h-14 bg-white text-emerald-700 rounded-2xl flex items-center justify-center shadow-sm shrink-0 border border-slate-100">
                    <Phone size={24} className="stroke-[2.5]" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-600">WhatsApp Admin</p>
                    <a href={`https://wa.me/${CONTACT_INFO.whatsapp.replace('+', '')}`} target="_blank" rel="noreferrer" className="font-black text-sharia hover:text-emerald-700 transition-colors text-lg underline decoration-emerald-200 decoration-4 underline-offset-4">{CONTACT_INFO.whatsapp}</a>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-[56px] shadow-2xl h-[500px] w-full relative border border-slate-100">
              <iframe 
                src={mapUrl}
                width="100%" 
                height="100%" 
                style={{ border: 0, borderRadius: '40px' }} 
                allowFullScreen={true} 
                loading="lazy" 
                title="Google Maps Al Hilal Syariah"
              ></iframe>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-emerald-950 text-white pt-20 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:col-span-4 gap-10 border-b border-white/5 pb-10 mb-10">
            <div className="col-span-1 md:col-span-2 space-y-6">
              <div className="flex items-center gap-4 cursor-pointer" onClick={(e) => scrollToSection(e, 'home')}>
                <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center text-white font-black text-2xl">H</div>
                <h1 className="text-2xl font-serif font-bold text-white">AL HILAL <span className="text-emerald-400">SYARIAH</span></h1>
              </div>
              <p className="text-white font-bold max-w-md leading-loose">
                Penginapan syariah terpercaya di Meulaboh, Aceh Barat. Bersih, tenang, dan berkah.
              </p>
            </div>
          </div>
          <p className="text-center text-[10px] font-black uppercase tracking-[0.4em] text-white/40">© 2024 HILAL SYARIAH. ALL RIGHTS RESERVED.</p>
        </div>
      </footer>

      {/* Enhanced Booking Modal with Advanced Payments */}
      {bookingRoom && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={() => setBookingRoom(null)}></div>
          <div className="relative bg-white w-full max-w-4xl rounded-[48px] p-8 md:p-12 shadow-2xl animate-in zoom-in-95 my-10 max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex justify-between items-start mb-8">
              <div className="space-y-1">
                 <h3 className="text-3xl font-serif font-bold text-slate-900">Formulir Reservasi</h3>
                 <p className="text-sm text-slate-500 font-medium">Lengkapi rincian menginap Anda di {bookingRoom.name}.</p>
              </div>
              <button onClick={() => setBookingRoom(null)} className="p-3 bg-slate-50 rounded-2xl text-slate-400 hover:text-red-500 transition-all"><X size={24} /></button>
            </div>
            
            <div className="grid lg:grid-cols-3 gap-10">
               {/* Left Column: Dates & Options */}
               <div className="space-y-8 lg:col-span-1">
                  <div className="space-y-4">
                     <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2"><CalendarIcon size={14} /> Tanggal Menginap</label>
                     <div className="grid grid-cols-1 gap-3">
                        <div className="space-y-1">
                           <p className="text-[10px] font-bold text-slate-400 pl-1">Check-in</p>
                           <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 font-bold text-slate-800 outline-none focus:ring-2 focus:ring-sharia text-sm" />
                        </div>
                        <div className="space-y-1">
                           <p className="text-[10px] font-bold text-slate-400 pl-1">Check-out</p>
                           <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 font-bold text-slate-800 outline-none focus:ring-2 focus:ring-sharia text-sm" />
                        </div>
                     </div>
                     <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100 flex items-center justify-between">
                        <span className="text-xs font-bold text-sharia">Durasi:</span>
                        <span className="font-black text-sharia text-lg">{nights} Malam</span>
                     </div>
                  </div>

                  <div className="space-y-4">
                     <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2"><CreditCard size={14} /> Pilih Pembayaran</label>
                     <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                        {activePaymentMethods.map(method => (
                           <button 
                              key={method.id}
                              onClick={() => setSelectedPaymentId(method.id)}
                              className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all text-left ${selectedPaymentId === method.id ? 'bg-sharia border-sharia text-white shadow-lg' : 'bg-white border-slate-100 text-slate-600 hover:border-sharia/20'}`}
                           >
                              <div className="flex items-center gap-3">
                                 {method.type === 'BANK' ? <Building size={18} /> : method.type === 'EWALLET' ? <Wallet size={18} /> : <Info size={18} />}
                                 <span className="font-bold text-xs">{method.provider}</span>
                              </div>
                              {selectedPaymentId === method.id && <CheckCircle2 size={16} />}
                           </button>
                        ))}
                     </div>
                  </div>
               </div>

               {/* Center Column: Payment Details (Dynamic) */}
               <div className="lg:col-span-1 bg-slate-50 rounded-[40px] p-8 border border-slate-200 flex flex-col items-center justify-center text-center space-y-6">
                  {selectedPayment ? (
                     <>
                        <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-sharia shadow-sm">
                           {selectedPayment.type === 'BANK' ? <Building size={32} /> : selectedPayment.type === 'EWALLET' ? <QrCode size={32} /> : <Wallet size={32} />}
                        </div>
                        <div className="space-y-2">
                           <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Instruksi Pembayaran</h4>
                           <p className="text-xl font-black text-slate-900">{selectedPayment.provider}</p>
                        </div>

                        {selectedPayment.qrImage ? (
                           <div className="bg-white p-4 rounded-[32px] shadow-inner border border-slate-200 group relative">
                              <img src={selectedPayment.qrImage} alt="QR Payment" className="w-48 h-48 object-contain rounded-xl" />
                              <div className="absolute inset-0 bg-white/90 opacity-0 group-hover:opacity-100 transition-opacity rounded-[32px] flex items-center justify-center p-6">
                                 <p className="text-[10px] font-black text-sharia uppercase">Scan untuk Membayar via E-Wallet</p>
                              </div>
                           </div>
                        ) : selectedPayment.accountNumber ? (
                           <div className="w-full space-y-4">
                              <div className="bg-white p-6 rounded-3xl border border-slate-200 relative group cursor-pointer" onClick={() => {
                                 navigator.clipboard.writeText(selectedPayment.accountNumber || '');
                                 alert("Nomor rekening disalin!");
                              }}>
                                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Nomor Rekening</p>
                                 <p className="text-lg font-black text-sharia tracking-wider">{selectedPayment.accountNumber}</p>
                                 <Copy size={16} className="absolute top-4 right-4 text-slate-300 group-hover:text-sharia transition-colors" />
                              </div>
                              <div className="bg-white p-6 rounded-3xl border border-slate-200">
                                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Nama Pemilik</p>
                                 <p className="text-sm font-bold text-slate-800">{selectedPayment.accountName}</p>
                              </div>
                           </div>
                        ) : (
                           <div className="p-8 bg-white rounded-3xl border border-slate-200 italic text-slate-400 text-sm font-medium">
                              Silakan lakukan pembayaran tunai kepada resepsionis saat Check-in.
                           </div>
                        )}
                        <p className="text-[10px] text-slate-400 font-bold leading-relaxed">Simpan bukti bayar Anda untuk diverifikasi oleh Admin.</p>
                     </>
                  ) : (
                     <p className="text-slate-400 italic">Pilih metode pembayaran di sebelah kiri.</p>
                  )}
               </div>

               {/* Right Column: Order Summary */}
               <div className="lg:col-span-1 bg-emerald-950 text-white rounded-[40px] p-8 shadow-2xl flex flex-col justify-between">
                  <div className="space-y-6">
                     <h4 className="text-lg font-black border-b border-white/10 pb-4 flex items-center gap-2"><FileText size={20} className="text-emerald-400" /> Ringkasan Pesanan</h4>
                     <div className="space-y-4">
                        <div className="flex justify-between text-xs">
                           <span className="text-emerald-400/60 font-bold">Unit Kamar</span>
                           <span className="font-bold">{bookingRoom.name}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                           <span className="text-emerald-400/60 font-bold">Durasi</span>
                           <span className="font-bold">{nights} Malam</span>
                        </div>
                        <div className="flex justify-between text-xs">
                           <span className="text-emerald-400/60 font-bold">Harga Satuan</span>
                           <span className="font-bold">Rp {bookingRoom.price.toLocaleString('id-ID')}</span>
                        </div>
                        {bookingCalculations.promo && (
                           <div className="flex justify-between text-xs text-yellow-400">
                              <span className="font-black uppercase tracking-tighter">Diskon ({bookingCalculations.promo.code})</span>
                              <span className="font-black">- Rp {bookingCalculations.discount.toLocaleString('id-ID')}</span>
                           </div>
                        )}
                        <div className="pt-4 border-t border-white/10 flex justify-between items-end">
                           <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500">Total Akhir</span>
                           <span className="text-2xl font-black">Rp {bookingCalculations.total.toLocaleString('id-ID')}</span>
                        </div>
                     </div>
                  </div>

                  <div className="pt-10 space-y-4">
                     <button 
                        onClick={confirmBooking}
                        className="w-full bg-emerald-500 text-white py-5 rounded-[24px] font-black shadow-xl shadow-black/20 hover:bg-emerald-400 transition-all flex items-center justify-center gap-3 active:scale-95"
                     >
                        Konfirmasi & Reservasi <ArrowRight size={20} />
                     </button>
                     <p className="text-[8px] text-emerald-500 font-bold text-center uppercase tracking-widest opacity-60">Transaksi Terenkripsi SSL 256-bit</p>
                  </div>
               </div>
            </div>
          </div>
        </div>
      )}

      {/* Chatbot Assistant - Refined Visuals */}
      <div className={`fixed bottom-8 right-8 z-[100] transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] ${isChatOpen ? 'w-[90vw] md:w-[450px] h-[80vh] md:h-[650px]' : 'w-20 h-20'}`}>
        {!isChatOpen ? (
          <button 
            onClick={handleToggleChat} 
            className="w-full h-full sharia-green text-white rounded-[32px] shadow-[0_20px_50px_rgba(6,78,59,0.3)] flex items-center justify-center transition-all hover:scale-110 active:scale-90 relative group border-2 border-emerald-400/20"
          >
            {/* Pulsing Aura */}
            <div className="absolute inset-0 rounded-[32px] bg-emerald-500 animate-ping opacity-20 group-hover:opacity-40"></div>
            
            <div className="relative z-10 flex flex-col items-center">
              <Bot size={32} className="text-white group-hover:rotate-12 transition-transform" />
              <Sparkles size={14} className="absolute -top-1 -right-2 text-yellow-400 animate-pulse" />
            </div>

            {unreadChatCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[12px] font-black w-8 h-8 rounded-full flex items-center justify-center border-4 border-white shadow-xl animate-bounce">
                {unreadChatCount}
              </span>
            )}
          </button>
        ) : (
          <div className="bg-white w-full h-full rounded-[48px] shadow-[0_30px_100px_rgba(0,0,0,0.2)] flex flex-col overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-500">
            {/* Header: Sharia Green Gradient */}
            <div className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 p-8 text-white flex justify-between items-center shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 rotate-12 scale-150"><Sparkles size={100} /></div>
              <div className="flex items-center gap-4 relative z-10">
                 <div className="w-14 h-14 bg-white/10 backdrop-blur rounded-[24px] flex items-center justify-center shadow-inner border border-white/20">
                   <Bot size={32} className="text-emerald-400" />
                 </div>
                 <div>
                   <h4 className="font-bold text-xl leading-none flex items-center gap-2">Asisten Hilal <Sparkles size={14} className="text-yellow-400" /></h4>
                   <p className="text-[10px] text-emerald-300 font-black uppercase tracking-[0.2em] mt-2">Personal Assistant • Online</p>
                 </div>
              </div>
              <button onClick={handleToggleChat} className="hover:bg-white/10 p-3 rounded-2xl transition-all text-white relative z-10"><X size={28} /></button>
            </div>

            {/* Chat Body */}
            <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-slate-50 custom-scrollbar">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                  <div className={`max-w-[85%] p-6 rounded-[32px] text-sm shadow-sm ${m.role === 'user' ? 'bg-sharia text-white rounded-tr-none font-bold' : 'bg-white text-slate-800 rounded-tl-none border border-slate-200 font-semibold'}`}>
                    <p className="leading-relaxed whitespace-pre-wrap">{m.content}</p>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                   <div className="bg-white p-6 rounded-[32px] rounded-tl-none shadow-sm flex gap-1.5 border border-slate-100">
                      <div className="w-2 h-2 bg-sharia/40 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-sharia/60 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                      <div className="w-2 h-2 bg-sharia/80 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                   </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendMessage} className="p-6 bg-white border-t border-slate-100 flex gap-4">
              <input 
                type="text" 
                value={chatInput} 
                onChange={e => setChatInput(e.target.value)} 
                placeholder="Tulis pesan..." 
                className="flex-1 bg-slate-100 border border-slate-200 px-8 rounded-[28px] text-sm outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-sharia/40 transition-all font-bold text-slate-800" 
              />
              <button 
                type="submit" 
                disabled={!chatInput.trim() || isTyping}
                className="sharia-green text-white p-5 rounded-[28px] hover:opacity-90 transition-all disabled:opacity-50 shadow-xl shadow-emerald-950/20 active:scale-95"
              >
                <Send size={24} />
              </button>
            </form>
          </div>
        )}
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(6, 78, 59, 0.3); border-radius: 10px; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        html { scroll-behavior: smooth; }
      `}</style>
    </div>
  );
};

export default Home;
