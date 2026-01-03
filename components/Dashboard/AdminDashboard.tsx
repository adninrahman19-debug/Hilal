
import React, { useState, useMemo } from 'react';
import { User, Booking, AppNotification, Room, Promo, PaymentMethod } from '../../types';
import { 
  UserCheck, CheckCircle, XCircle, Clock, Calendar as CalendarIcon, 
  Search, Plus, LogOut, ChevronRight, UserPlus, List, ChevronLeft, 
  Check, MoreHorizontal, Info, Zap, BellRing, LogIn, 
  AlertTriangle, Home as HomeIcon, Filter, Trash2, Edit, User as UserIcon,
  MessageSquare, Phone, Coffee, Wind, Wifi, DollarSign, ArrowRight,
  Download, X, History, Bell, Send, UserCircle, Tag, Percent, Calendar,
  CreditCard, QrCode, Building, Wallet, ToggleLeft, ToggleRight
} from 'lucide-react';

interface AdminProps {
  user: User;
  onLogout: () => void;
  bookings: Booking[];
  rooms: Room[];
  promos: Promo[];
  paymentMethods: PaymentMethod[];
  notifications: AppNotification[];
  onMarkAsRead: (id: string) => void;
  onUpdateRooms: React.Dispatch<React.SetStateAction<Room[]>>;
  onUpdateBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
  onUpdatePromos: React.Dispatch<React.SetStateAction<Promo[]>>;
  onUpdatePaymentMethods: React.Dispatch<React.SetStateAction<PaymentMethod[]>>;
  onAddNotification: (notif: Omit<AppNotification, 'id' | 'timestamp' | 'isRead'>) => void;
}

const AdminDashboard: React.FC<AdminProps> = ({ 
  user, onLogout, bookings, rooms, promos, paymentMethods, notifications, onMarkAsRead,
  onUpdateRooms, onUpdateBookings, onUpdatePromos, onUpdatePaymentMethods, onAddNotification 
}) => {
  const [toast, setToast] = useState<{ message: string; visible: boolean; type: 'success' | 'error' }>({ 
    message: '', visible: false, type: 'success' 
  });
  const [viewMode, setViewMode] = useState<'reservations' | 'calendar' | 'rooms' | 'guests' | 'promos' | 'payments'>('reservations');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [cancelBookingId, setCancelBookingId] = useState<string | null>(null);
  
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [isAddingRoom, setIsAddingRoom] = useState(false);
  
  const [editingPromo, setEditingPromo] = useState<Promo | null>(null);
  const [isAddingPromo, setIsAddingPromo] = useState(false);

  const [editingPayment, setEditingPayment] = useState<PaymentMethod | null>(null);
  const [isAddingPayment, setIsAddingPayment] = useState(false);

  const [showNotifications, setShowNotifications] = useState(false);
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);
  
  const [viewDate, setViewDate] = useState(new Date());

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, visible: true, type });
    setTimeout(() => setToast(prev => ({ ...prev, visible: false })), 3000);
  };

  const unreadCount = useMemo(() => notifications.filter(n => !n.isRead).length, [notifications]);

  // Filtered Bookings Logic
  const filteredBookings = useMemo(() => {
    return bookings.filter(b => {
      const matchesSearch = b.guestName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          b.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [bookings, searchQuery, statusFilter]);

  const guestList = useMemo(() => {
    const guests = new Map<string, { id: string; name: string; bookingsCount: number; lastStay: string; totalSpent: number }>();
    bookings.forEach(b => {
      const existing = guests.get(b.guestName);
      if (!existing) {
        guests.set(b.guestName, { id: b.userId, name: b.guestName, bookingsCount: 1, lastStay: b.checkIn, totalSpent: b.totalPrice });
      } else {
        guests.set(b.guestName, { 
          ...existing, 
          bookingsCount: existing.bookingsCount + 1,
          lastStay: b.checkIn > existing.lastStay ? b.checkIn : existing.lastStay,
          totalSpent: existing.totalSpent + b.totalPrice
        });
      }
    });
    return Array.from(guests.values());
  }, [bookings]);

  const updateBookingStatus = (id: string, status: Booking['status']) => {
    const booking = bookings.find(b => b.id === id);
    if (!booking) return;
    onUpdateBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
    
    if (status === 'CheckedIn') {
        onUpdateRooms(prev => prev.map(r => r.name === booking.roomName ? { ...r, isAvailable: false } : r));
    } else if (status === 'CheckedOut') {
        onUpdateRooms(prev => prev.map(r => r.name === booking.roomName ? { ...r, isAvailable: true } : r));
    }

    onAddNotification({
      userId: booking.userId,
      title: 'Update Reservasi ' + id,
      message: `Assalamu'alaikum, status reservasi Anda telah diubah menjadi: ${status}.`,
      type: status === 'Confirmed' || status === 'CheckedIn' ? 'success' : 'info'
    });
    showToast(`Status reservasi ${id} diperbarui.`);
    setCancelBookingId(null);
  };

  const handleRoomSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const roomData = {
      name: formData.get('name') as string,
      type: formData.get('type') as string,
      price: parseInt(formData.get('price') as string),
      image: editingRoom?.image || 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&q=80&w=800',
      description: formData.get('description') as string,
      facilities: selectedFacilities,
      isAvailable: editingRoom ? editingRoom.isAvailable : true,
      rating: editingRoom?.rating || 5.0,
      reviewCount: editingRoom?.reviewCount || 0,
      reviews: editingRoom?.reviews || [],
      promoCode: formData.get('promoCode') as string || undefined
    };

    if (editingRoom) {
      onUpdateRooms(prev => prev.map(r => r.id === editingRoom.id ? { ...r, ...roomData } : r));
      showToast("Data kamar berhasil diperbarui.");
    } else {
      const newRoom = { ...roomData, id: Math.random().toString(36).substr(2, 9) };
      onUpdateRooms(prev => [...prev, newRoom]);
      showToast("Kamar baru berhasil ditambahkan.");
    }
    setEditingRoom(null);
    setIsAddingRoom(false);
    setSelectedFacilities([]);
  };

  const handlePromoSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const promoData = {
      code: formData.get('code') as string,
      discount: parseInt(formData.get('discount') as string),
      type: formData.get('type') as 'percentage' | 'fixed',
      description: formData.get('description') as string,
      expiryDate: formData.get('expiryDate') as string,
      isActive: true
    };

    if (editingPromo) {
      onUpdatePromos(prev => prev.map(p => p.id === editingPromo.id ? { ...p, ...promoData } : p));
      showToast("Promo berhasil diperbarui.");
    } else {
      const newPromo = { ...promoData, id: Math.random().toString(36).substr(2, 9) };
      onUpdatePromos(prev => [...prev, newPromo]);
      showToast("Promo baru berhasil dibuat.");
    }
    setEditingPromo(null);
    setIsAddingPromo(false);
  };

  const handlePaymentSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const paymentData = {
      provider: formData.get('provider') as string,
      type: formData.get('type') as 'BANK' | 'EWALLET' | 'CASH',
      accountNumber: formData.get('accountNumber') as string,
      accountName: formData.get('accountName') as string,
      qrImage: formData.get('qrImage') as string,
      isActive: editingPayment ? editingPayment.isActive : true
    };

    if (editingPayment) {
      onUpdatePaymentMethods(prev => prev.map(p => p.id === editingPayment.id ? { ...p, ...paymentData } : p));
      showToast("Metode pembayaran diperbarui.");
    } else {
      const newPay = { ...paymentData, id: Math.random().toString(36).substr(2, 9) };
      onUpdatePaymentMethods(prev => [...prev, newPay]);
      showToast("Metode pembayaran baru ditambahkan.");
    }
    setEditingPayment(null);
    setIsAddingPayment(false);
  };

  const togglePaymentStatus = (id: string) => {
    onUpdatePaymentMethods(prev => prev.map(p => p.id === id ? { ...p, isActive: !p.isActive } : p));
    showToast("Status aktif metode pembayaran diperbarui.");
  };

  const deletePayment = (id: string) => {
    onUpdatePaymentMethods(prev => prev.filter(p => p.id !== id));
    showToast("Metode pembayaran dihapus.", 'error');
  };

  const deletePromo = (id: string) => {
    onUpdatePromos(prev => prev.filter(p => p.id !== id));
    showToast("Promo berhasil dihapus.", 'error');
  };

  const deleteRoom = (id: string) => {
    onUpdateRooms(prev => prev.filter(r => r.id !== id));
    showToast("Kamar berhasil dihapus.", 'error');
  };

  const togglePromoStatus = (id: string) => {
    onUpdatePromos(prev => prev.map(p => p.id === id ? { ...p, isActive: !p.isActive } : p));
    showToast("Status promo diperbarui.");
  };

  const setRoomAvailability = (id: string, isAvailable: boolean) => {
    onUpdateRooms(prev => prev.map(r => r.id === id ? { ...r, isAvailable } : r));
    showToast(`Unit kamar ditandai sebagai ${isAvailable ? 'Tersedia' : 'Terisi'}.`);
  };

  const toggleFacility = (f: string) => {
    setSelectedFacilities(prev => prev.includes(f) ? prev.filter(item => item !== f) : [...prev, f]);
  };

  const nextMonth = () => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  const prevMonth = () => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));

  const calendarDays = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(new Date(year, month, i));
    return days;
  }, [viewDate]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col relative overflow-hidden">
      {/* Toast */}
      {toast.visible && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] animate-in slide-in-from-top duration-300">
          <div className={`${toast.type === 'success' ? 'bg-emerald-900 border-emerald-500' : 'bg-red-900 border-red-500'} text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border backdrop-blur-md`}>
            <Check size={20} className={toast.type === 'success' ? 'text-emerald-400' : 'text-red-400'} />
            <p className="font-bold text-sm">{toast.message}</p>
          </div>
        </div>
      )}

      {/* Top Nav */}
      <nav className="h-20 bg-emerald-950 px-8 flex items-center justify-between text-white shadow-xl z-40 shrink-0">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setViewMode('reservations')}>
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center font-bold text-xl shadow-inner">H</div>
            <div>
              <h1 className="font-bold tracking-tight leading-none text-lg">AL HILAL <span className="text-emerald-300">ADMIN</span></h1>
              <p className="text-[8px] font-black uppercase tracking-[0.2em] text-emerald-500 mt-1">Operational Portal</p>
            </div>
          </div>
          <div className="hidden lg:flex items-center gap-6 text-sm font-semibold text-emerald-100/60">
            {[
              { id: 'reservations', label: 'Reservasi', icon: <List size={18} /> },
              { id: 'calendar', label: 'Kalender', icon: <CalendarIcon size={18} /> },
              { id: 'rooms', label: 'Unit Kamar', icon: <HomeIcon size={18} /> },
              { id: 'promos', label: 'Promosi', icon: <Tag size={18} /> },
              { id: 'payments', label: 'Pembayaran', icon: <CreditCard size={18} /> },
              { id: 'guests', label: 'Daftar Tamu', icon: <UserIcon size={18} /> },
            ].map(tab => (
              <button 
                key={tab.id}
                onClick={() => setViewMode(tab.id as any)} 
                className={`flex items-center gap-2 pb-1 transition-all ${viewMode === tab.id ? 'text-white border-b-2 border-emerald-500' : 'hover:text-white'}`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-6">
          <button onClick={() => setShowNotifications(true)} className="relative p-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition-all group">
            <Bell size={20} className="group-hover:rotate-12 transition-transform" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 border-2 border-emerald-950 rounded-full flex items-center justify-center text-[8px] font-black text-white">
                {unreadCount}
              </span>
            )}
          </button>
          <div className="hidden sm:block text-right">
            <p className="font-bold text-sm leading-none">{user.name}</p>
            <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest mt-1">Front Desk Admin</p>
          </div>
          <button onClick={onLogout} className="bg-white/10 hover:bg-red-500/20 p-2.5 rounded-xl transition-all group">
            <LogOut size={20} className="group-hover:text-red-400 transition-colors" />
          </button>
        </div>
      </nav>

      <main className="flex-1 overflow-y-auto p-8 max-w-7xl mx-auto w-full space-y-8 bg-slate-50/50 custom-scrollbar">
        
        {/* Action Header */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-2">
           <div className="relative w-full md:w-96 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sharia transition-colors" size={20} />
              <input 
                type="text" 
                placeholder="Cari data..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all font-bold text-slate-700 shadow-sm"
              />
           </div>
           <div className="flex items-center gap-4">
              <button 
                onClick={() => {
                   if (viewMode === 'promos') {
                     setEditingPromo(null);
                     setIsAddingPromo(true);
                   } else if (viewMode === 'payments') {
                     setEditingPayment(null);
                     setIsAddingPayment(true);
                   } else {
                     setEditingRoom(null);
                     setIsAddingRoom(true);
                     setSelectedFacilities([]);
                   }
                }} 
                className="bg-sharia text-white px-8 py-4 rounded-2xl font-bold shadow-xl shadow-emerald-950/20 flex items-center gap-2 hover:opacity-90 active:scale-95 transition-all"
              >
                <Plus size={20} /> Tambah {viewMode === 'promos' ? 'Promo' : viewMode === 'payments' ? 'Metode' : 'Unit'}
              </button>
           </div>
        </div>

        {/* MAIN VIEW CONTENT */}
        <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[600px]">
           
           {/* TAB: RESERVATIONS */}
           {viewMode === 'reservations' && (
             <div className="flex-1 flex flex-col animate-in fade-in duration-500">
                <div className="p-8 border-b border-slate-100 bg-slate-50/30 flex justify-between items-center gap-4 overflow-x-auto no-scrollbar">
                   <div className="flex gap-2">
                      {['All', 'Pending', 'Confirmed', 'CheckedIn', 'CheckedOut', 'Cancelled'].map(status => (
                        <button key={status} onClick={() => setStatusFilter(status)} className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all border ${statusFilter === status ? 'bg-emerald-900 text-white border-emerald-950 shadow-lg' : 'bg-white text-slate-400 border-slate-200 hover:border-sharia/40'}`}>{status}</button>
                      ))}
                   </div>
                   <button className="flex items-center gap-2 text-xs font-bold text-sharia hover:underline px-4 py-2 bg-emerald-50 rounded-xl"><Download size={16} /> Export CSV</button>
                </div>
                <div className="overflow-x-auto">
                   <table className="w-full text-left">
                      <thead className="bg-slate-50/80 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
                         <tr>
                            <th className="px-10 py-6">Kode / Tgl</th>
                            <th className="px-10 py-6">Tamu & Unit</th>
                            <th className="px-10 py-6">Durasi Menginap</th>
                            <th className="px-10 py-6">Status</th>
                            <th className="px-10 py-6 text-right">Manajemen</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                         {filteredBookings.map(b => (
                           <tr key={b.id} className="hover:bg-slate-50/50 transition-colors group">
                              <td className="px-10 py-6">
                                 <p className="font-mono text-xs font-bold text-slate-900 flex items-center gap-2">#{b.id}</p>
                                 <p className="text-[10px] text-slate-400 mt-1 font-bold">{b.date}</p>
                              </td>
                              <td className="px-10 py-6">
                                 <p className="font-bold text-slate-800 text-lg">{b.guestName}</p>
                                 <p className="text-xs text-sharia font-bold bg-emerald-50 inline-block px-2 py-0.5 rounded-lg mt-1">{b.roomName}</p>
                              </td>
                              <td className="px-10 py-6">
                                 <div className="flex items-center gap-3">
                                    <div className="text-center">
                                       <p className="text-sm font-bold text-slate-700">{b.checkIn}</p>
                                    </div>
                                    <ChevronRight size={16} className="text-slate-200" />
                                    <div className="text-center">
                                       <p className="text-sm font-bold text-slate-700">{b.checkOut}</p>
                                    </div>
                                 </div>
                              </td>
                              <td className="px-10 py-6">
                                 <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.1em] border ${
                                   b.status === 'Confirmed' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 
                                   b.status === 'CheckedIn' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                                   'bg-slate-50 text-slate-500'
                                 }`}>
                                    {b.status}
                                 </span>
                              </td>
                              <td className="px-10 py-6 text-right">
                                 <div className="flex justify-end gap-2">
                                    {b.status === 'Pending' && <button onClick={() => updateBookingStatus(b.id, 'Confirmed')} className="p-3 bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white rounded-xl transition-all shadow-sm"><Check size={20} /></button>}
                                    <button onClick={() => setCancelBookingId(b.id)} className="p-3 bg-red-50 text-red-400 hover:bg-red-500 hover:text-white rounded-xl transition-all shadow-sm"><X size={20} /></button>
                                 </div>
                              </td>
                           </tr>
                         ))}
                      </tbody>
                   </table>
                </div>
             </div>
           )}

           {/* TAB: CALENDAR */}
           {viewMode === 'calendar' && (
              <div className="p-10">
                 <div className="flex justify-between items-center mb-8">
                    <h4 className="text-2xl font-bold text-slate-900">{viewDate.toLocaleString('id-ID', { month: 'long', year: 'numeric' })}</h4>
                    <div className="flex gap-2">
                       <button onClick={prevMonth} className="p-2 border rounded-xl hover:bg-slate-50"><ChevronLeft /></button>
                       <button onClick={nextMonth} className="p-2 border rounded-xl hover:bg-slate-50"><ChevronRight /></button>
                    </div>
                 </div>
                 <div className="grid grid-cols-7 gap-4">
                    {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(d => <div key={d} className="text-center font-black text-xs text-slate-400 uppercase">{d}</div>)}
                    {calendarDays.map((d, i) => (
                       <div key={i} className={`h-32 border rounded-3xl p-4 transition-all ${d?.toDateString() === new Date().toDateString() ? 'bg-emerald-50 border-sharia ring-2 ring-emerald-500/10' : 'bg-white'}`}>
                          {d && <span className={`font-bold ${d.toDateString() === new Date().toDateString() ? 'text-sharia' : 'text-slate-400'}`}>{d.getDate()}</span>}
                       </div>
                    ))}
                 </div>
              </div>
           )}

           {/* TAB: PAYMENTS (NEW FEATURE) */}
           {viewMode === 'payments' && (
             <div className="flex-1 flex flex-col animate-in fade-in duration-500">
                <div className="p-10 grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                   {paymentMethods.map(pm => (
                     <div key={pm.id} className={`bg-white rounded-[40px] border-2 p-8 shadow-sm transition-all group flex flex-col justify-between ${pm.isActive ? 'border-emerald-100' : 'border-slate-100 opacity-60 grayscale'}`}>
                        <div>
                           <div className="flex justify-between items-start mb-6">
                              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner ${pm.type === 'BANK' ? 'bg-blue-50 text-blue-600' : pm.type === 'EWALLET' ? 'bg-sharia/10 text-sharia' : 'bg-orange-50 text-orange-600'}`}>
                                 {pm.type === 'BANK' ? <Building size={28} /> : pm.type === 'EWALLET' ? <QrCode size={28} /> : <Wallet size={28} />}
                              </div>
                              <div className="flex gap-2">
                                 <button onClick={() => { setEditingPayment(pm); setIsAddingPayment(true); }} className="p-2.5 bg-slate-50 text-slate-400 hover:text-sharia rounded-xl transition-all"><Edit size={16} /></button>
                                 <button onClick={() => deletePayment(pm.id)} className="p-2.5 bg-slate-50 text-slate-400 hover:text-red-500 rounded-xl transition-all"><Trash2 size={16} /></button>
                              </div>
                           </div>
                           <h4 className="text-xl font-black text-slate-900 mb-2">{pm.provider}</h4>
                           <div className="space-y-1">
                              {pm.accountNumber && <p className="text-sm font-mono font-bold text-slate-700 tracking-wider">{pm.accountNumber}</p>}
                              {pm.accountName && <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">An. {pm.accountName}</p>}
                              {pm.qrImage && <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest flex items-center gap-1"><Check size={12} /> QR Code Terpasang</p>}
                           </div>
                        </div>
                        <div className="pt-8 mt-8 border-t border-slate-50 flex items-center justify-between">
                           <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{pm.type}</span>
                           <button onClick={() => togglePaymentStatus(pm.id)} className="active:scale-90 transition-transform">
                              {pm.isActive ? <ToggleRight size={44} className="text-emerald-500" /> : <ToggleLeft size={44} className="text-slate-300" />}
                           </button>
                        </div>
                     </div>
                   ))}
                   <button onClick={() => setIsAddingPayment(true)} className="border-4 border-dashed border-slate-100 rounded-[40px] flex flex-col items-center justify-center p-12 text-slate-300 hover:border-sharia/20 hover:text-sharia transition-all group">
                      <CreditCard size={40} className="group-hover:scale-110 transition-transform" />
                      <p className="font-black text-xs uppercase tracking-[0.3em] mt-2">Metode Baru</p>
                   </button>
                </div>
             </div>
           )}

           {/* TAB: ROOMS */}
           {viewMode === 'rooms' && (
             <div className="flex-1 flex flex-col animate-in fade-in duration-500">
                <div className="p-10 grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                   {rooms.map(room => (
                     <div key={room.id} className="bg-white rounded-[40px] border border-slate-200 overflow-hidden shadow-sm hover:shadow-2xl transition-all group flex flex-col">
                        <div className="h-56 relative overflow-hidden">
                           <img src={room.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={room.name} />
                           <div className="absolute top-6 left-6 flex gap-2">
                              <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest backdrop-blur-md shadow-lg ${room.isAvailable ? 'bg-emerald-500/90 text-white' : 'bg-red-500/90 text-white'}`}>
                                 {room.isAvailable ? 'Tersedia' : 'Terisi'}
                              </span>
                           </div>
                           <div className="absolute top-6 right-6 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => {
                                 setEditingRoom(room);
                                 setSelectedFacilities(room.facilities);
                                 setIsAddingRoom(true);
                              }} className="p-3 bg-white/90 backdrop-blur rounded-xl text-sharia shadow-lg hover:scale-105 transition-all"><Edit size={18} /></button>
                              <button onClick={() => deleteRoom(room.id)} className="p-3 bg-white/90 backdrop-blur rounded-xl text-red-500 shadow-lg hover:scale-105 transition-all"><Trash2 size={18} /></button>
                           </div>
                        </div>
                        <div className="p-8 flex-1 flex flex-col justify-between">
                           <div className="space-y-4">
                              <div className="flex justify-between items-start">
                                 <h4 className="text-2xl font-bold text-slate-900">{room.name}</h4>
                                 {room.promoCode && <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded-lg text-[8px] font-black uppercase tracking-tighter">Promo: {room.promoCode}</span>}
                              </div>
                              <div className="flex flex-wrap gap-2">
                                 {room.facilities.map(f => <span key={f} className="text-[9px] font-black text-slate-400 border border-slate-100 px-2 py-0.5 rounded uppercase">{f}</span>)}
                              </div>
                              <p className="text-xs text-slate-500 line-clamp-2 italic">{room.description}</p>
                           </div>
                           <div className="pt-8 mt-8 border-t border-slate-100 space-y-4">
                              <div className="flex items-center justify-between">
                                 <p className="text-xl font-black text-sharia">Rp {room.price.toLocaleString('id-ID')}</p>
                                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{room.type}</p>
                              </div>
                              <div className="grid grid-cols-2 gap-3">
                                 <button onClick={() => setRoomAvailability(room.id, true)} className={`py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${room.isAvailable ? 'bg-emerald-500 text-white shadow-lg' : 'bg-slate-100 text-slate-400 hover:bg-emerald-50 hover:text-emerald-500'}`}>Set Tersedia</button>
                                 <button onClick={() => setRoomAvailability(room.id, false)} className={`py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${!room.isAvailable ? 'bg-red-500 text-white shadow-lg' : 'bg-slate-100 text-slate-400 hover:bg-red-50 hover:text-red-500'}`}>Set Terisi</button>
                              </div>
                           </div>
                        </div>
                     </div>
                   ))}
                </div>
             </div>
           )}

           {/* TAB: PROMOTIONS */}
           {viewMode === 'promos' && (
              <div className="flex-1 flex flex-col animate-in fade-in duration-500">
                 <div className="p-10 grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {promos.map(promo => (
                       <div key={promo.id} className={`bg-white rounded-[40px] border-2 ${promo.isActive ? 'border-emerald-100' : 'border-slate-100 grayscale'} p-8 shadow-sm hover:shadow-xl transition-all group relative overflow-hidden`}>
                          <div className={`absolute top-0 right-0 w-24 h-24 -mr-12 -mt-12 rounded-full ${promo.isActive ? 'bg-sharia' : 'bg-slate-200'} opacity-10 group-hover:scale-150 transition-transform`}></div>
                          <div className="flex justify-between items-start mb-6">
                             <div className="w-14 h-14 bg-emerald-50 text-sharia rounded-2xl flex items-center justify-center shadow-inner"><Tag size={28} /></div>
                             <div className="flex gap-2">
                                <button onClick={() => { setEditingPromo(promo); setIsAddingPromo(true); }} className="p-2.5 bg-slate-50 text-slate-400 hover:text-sharia rounded-xl transition-all"><Edit size={16} /></button>
                                <button onClick={() => deletePromo(promo.id)} className="p-2.5 bg-slate-50 text-slate-400 hover:text-red-500 rounded-xl transition-all"><Trash2 size={16} /></button>
                             </div>
                          </div>
                          <div className="space-y-4">
                             <h4 className="text-2xl font-black text-slate-900 tracking-tight">{promo.code}</h4>
                             <div className="flex items-center gap-2 text-sharia">
                                <Percent size={18} />
                                <span className="font-bold text-lg">{promo.type === 'percentage' ? `${promo.discount}% OFF` : `Rp ${promo.discount.toLocaleString('id-ID')} OFF`}</span>
                             </div>
                             <p className="text-sm text-slate-500 leading-relaxed">{promo.description}</p>
                             <div className="pt-6 border-t border-slate-50 flex items-center justify-between">
                                <div><p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Berakhir</p><p className="text-xs font-bold text-slate-700">{promo.expiryDate}</p></div>
                                <button onClick={() => togglePromoStatus(promo.id)} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${promo.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>
                                   {promo.isActive ? 'Aktif' : 'Nonaktif'}
                                </button>
                             </div>
                          </div>
                       </div>
                    ))}
                 </div>
              </div>
           )}

           {/* TAB: GUESTS */}
           {viewMode === 'guests' && (
              <div className="p-10 animate-in fade-in duration-500">
                 <table className="w-full text-left">
                    <thead>
                       <tr className="text-[10px] font-black uppercase tracking-widest text-slate-400 border-b">
                          <th className="py-4 px-6">Tamu</th>
                          <th className="py-4 px-6">Total Booking</th>
                          <th className="py-4 px-6">Stay Terakhir</th>
                          <th className="py-4 px-6 text-right">Aksi</th>
                       </tr>
                    </thead>
                    <tbody>
                       {guestList.map(g => (
                          <tr key={g.id} className="border-b last:border-0 hover:bg-slate-50 transition-colors">
                             <td className="py-6 px-6 font-bold">{g.name}</td>
                             <td className="py-6 px-6 font-medium text-slate-600">{g.bookingsCount}x Pesanan</td>
                             <td className="py-6 px-6 text-sm text-slate-500">{g.lastStay}</td>
                             <td className="py-6 px-6 text-right"><button className="text-sharia hover:underline font-black text-xs uppercase tracking-widest">Pesan Baru</button></td>
                          </tr>
                       ))}
                    </tbody>
                 </table>
              </div>
           )}
        </div>
      </main>

      {/* MODAL: ROOM EDIT/ADD */}
      {isAddingRoom && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-8 animate-in fade-in duration-300">
           <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-md" onClick={() => { setIsAddingRoom(false); setEditingRoom(null); }}></div>
           <form onSubmit={handleRoomSubmit} className="relative bg-white w-full max-w-xl rounded-[48px] p-12 shadow-2xl animate-in zoom-in-95 max-h-[90vh] overflow-y-auto custom-scrollbar">
              <div className="flex justify-between items-center mb-10">
                <div className="space-y-1">
                   <h3 className="text-2xl font-bold text-slate-900">{editingRoom ? 'Edit Detail Kamar' : 'Tambah Unit Baru'}</h3>
                   <p className="text-xs text-slate-400 font-medium italic">Pastikan data yang dimasukkan sesuai prinsip Syariat.</p>
                </div>
                <button type="button" onClick={() => { setIsAddingRoom(false); setEditingRoom(null); }} className="p-3 hover:bg-slate-100 rounded-2xl text-slate-400 transition-all"><X size={20} /></button>
              </div>
              <div className="space-y-6 mb-12">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Nama Unit</label>
                    <input name="name" type="text" defaultValue={editingRoom?.name} required className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-bold outline-none focus:ring-4 focus:ring-sharia/10 transition-all" />
                 </div>
                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Kategori / Tipe</label>
                       <select name="type" defaultValue={editingRoom?.type || 'Single'} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-bold outline-none">
                          <option value="Single">Single</option>
                          <option value="Family">Family</option>
                          <option value="Suite">Suite</option>
                       </select>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Harga Per Malam (IDR)</label>
                       <input name="price" type="number" defaultValue={editingRoom?.price} required className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-bold outline-none" />
                    </div>
                 </div>
                 <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Pilih Fasilitas Kamar</label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                       {['AC', 'Wi-Fi', 'TV Smart', 'Sarapan', 'Sofa Bed', 'Kulkas Mini', 'Pemanas Air', 'Balkon'].map(f => (
                         <button key={f} type="button" onClick={() => toggleFacility(f)} className={`px-4 py-3 rounded-xl text-[10px] font-bold border transition-all flex items-center justify-between group ${selectedFacilities.includes(f) ? 'bg-emerald-50 border-sharia text-sharia' : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300'}`}>
                            {f} {selectedFacilities.includes(f) ? <Check size={14} /> : <Plus size={14} className="opacity-30 group-hover:opacity-100" />}
                         </button>
                       ))}
                    </div>
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Kaitkan Promosi (Opsional)</label>
                    <select name="promoCode" defaultValue={editingRoom?.promoCode} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-bold outline-none">
                       <option value="">-- Tanpa Promo --</option>
                       {promos.filter(p => p.isActive).map(p => (
                          <option key={p.id} value={p.code}>{p.code} ({p.type === 'percentage' ? `${p.discount}%` : `Rp ${p.discount.toLocaleString()}`})</option>
                       ))}
                    </select>
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Deskripsi Kamar</label>
                    <textarea name="description" defaultValue={editingRoom?.description} required className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-medium outline-none min-h-[100px] text-sm leading-relaxed" placeholder="Deskripsikan unit ini..." />
                 </div>
              </div>
              <div className="flex gap-4 sticky bottom-0 bg-white pt-6 border-t border-slate-50">
                 <button type="button" onClick={() => { setIsAddingRoom(false); setEditingRoom(null); }} className="flex-1 py-5 text-slate-400 font-bold hover:bg-slate-50 rounded-[24px] transition-all">Batalkan</button>
                 <button type="submit" className="flex-1 py-5 bg-sharia text-white rounded-[24px] font-bold shadow-xl shadow-emerald-950/20 active:scale-95 transition-all">Simpan Unit</button>
              </div>
           </form>
        </div>
      )}

      {/* MODAL: PAYMENT EDIT/ADD */}
      {isAddingPayment && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-8 animate-in fade-in duration-300">
           <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-md" onClick={() => { setIsAddingPayment(false); setEditingPayment(null); }}></div>
           <form onSubmit={handlePaymentSubmit} className="relative bg-white w-full max-w-xl rounded-[48px] p-12 shadow-2xl animate-in zoom-in-95">
              <div className="flex justify-between items-center mb-10">
                <h3 className="text-2xl font-bold text-slate-900">{editingPayment ? 'Edit Pembayaran' : 'Tambah Metode Pembayaran'}</h3>
                <button type="button" onClick={() => { setIsAddingPayment(false); setEditingPayment(null); }} className="p-3 hover:bg-slate-100 rounded-2xl text-slate-400 transition-all"><X size={20} /></button>
              </div>
              <div className="space-y-6 mb-12">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Nama Provider (e.g., Bank Aceh, BSI, Dana)</label>
                    <input name="provider" type="text" defaultValue={editingPayment?.provider} required className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-bold outline-none" />
                 </div>
                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Tipe</label>
                       <select name="type" defaultValue={editingPayment?.type || 'BANK'} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-bold outline-none">
                          <option value="BANK">Bank Transfer</option>
                          <option value="EWALLET">E-Wallet / QRIS</option>
                          <option value="CASH">Tunai (Cash)</option>
                       </select>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Nomor Rekening / HP</label>
                       <input name="accountNumber" type="text" defaultValue={editingPayment?.accountNumber} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-bold outline-none" />
                    </div>
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Nama Pemilik Akun</label>
                    <input name="accountName" type="text" defaultValue={editingPayment?.accountName} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-bold outline-none" />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">URL Gambar QR (Opsional)</label>
                    <input name="qrImage" type="text" defaultValue={editingPayment?.qrImage} placeholder="https://..." className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-bold outline-none" />
                 </div>
              </div>
              <div className="flex gap-4">
                 <button type="button" onClick={() => { setIsAddingPayment(false); setEditingPayment(null); }} className="flex-1 py-5 text-slate-400 font-bold hover:bg-slate-50 rounded-[24px] transition-all">Batal</button>
                 <button type="submit" className="flex-1 py-5 bg-sharia text-white rounded-[24px] font-bold shadow-xl">Simpan Metode</button>
              </div>
           </form>
        </div>
      )}

      {/* MODAL: PROMO EDIT/ADD */}
      {isAddingPromo && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-8 animate-in fade-in duration-300">
           <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-md" onClick={() => { setIsAddingPromo(false); setEditingPromo(null); }}></div>
           <form onSubmit={handlePromoSubmit} className="relative bg-white w-full max-w-lg rounded-[48px] p-12 shadow-2xl animate-in zoom-in-95">
              <div className="flex justify-between items-center mb-10">
                <h3 className="text-2xl font-bold text-slate-900">{editingPromo ? 'Perbarui Promo' : 'Buat Kupon Baru'}</h3>
                <button type="button" onClick={() => { setIsAddingPromo(false); setEditingPromo(null); }} className="p-3 hover:bg-slate-100 rounded-2xl text-slate-400 transition-all"><X size={20} /></button>
              </div>
              <div className="space-y-6 mb-12">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Kode Promo Unik</label>
                    <input name="code" type="text" defaultValue={editingPromo?.code} required placeholder="CONTOH: HILAL20" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-black uppercase outline-none focus:ring-4 focus:ring-sharia/10 transition-all" />
                 </div>
                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Jenis Diskon</label>
                       <select name="type" defaultValue={editingPromo?.type || 'percentage'} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-bold outline-none">
                          <option value="percentage">Persen (%)</option>
                          <option value="fixed">Nominal (Rp)</option>
                       </select>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Nilai Diskon</label>
                       <input name="discount" type="number" defaultValue={editingPromo?.discount} required className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-bold outline-none transition-all" />
                    </div>
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Kadaluarsa</label>
                    <input name="expiryDate" type="date" defaultValue={editingPromo?.expiryDate} required className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-bold outline-none transition-all" />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Keterangan Singkat</label>
                    <textarea name="description" defaultValue={editingPromo?.description} required className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-bold outline-none min-h-[80px] text-sm" />
                 </div>
              </div>
              <div className="flex gap-4">
                 <button type="button" onClick={() => { setIsAddingPromo(false); setEditingPromo(null); }} className="flex-1 py-5 text-slate-400 font-bold hover:bg-slate-50 rounded-[24px] transition-all">Batal</button>
                 <button type="submit" className="flex-1 py-5 bg-sharia text-white rounded-[24px] font-bold shadow-xl shadow-emerald-950/20 active:scale-95 transition-all">Terbitkan Promo</button>
              </div>
           </form>
        </div>
      )}

      {/* MODAL: CANCEL CONFIRMATION */}
      {cancelBookingId && (
        <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 animate-in fade-in">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setCancelBookingId(null)}></div>
          <div className="relative bg-white w-full max-w-md rounded-[32px] p-10 shadow-2xl animate-in zoom-in-95">
             <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mx-auto mb-8"><AlertTriangle size={40} /></div>
             <h3 className="text-2xl font-bold text-slate-900 text-center mb-2">Batalkan Pesanan?</h3>
             <p className="text-slate-500 text-center text-sm mb-10 leading-relaxed">Pesanan <b>#{cancelBookingId}</b> akan dibatalkan. Tamu akan menerima notifikasi otomatis.</p>
             <div className="flex gap-4">
                <button onClick={() => setCancelBookingId(null)} className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all">Tutup</button>
                <button onClick={() => updateBookingStatus(cancelBookingId, 'Cancelled')} className="flex-1 py-4 bg-red-500 text-white rounded-2xl font-bold shadow-lg shadow-red-900/20 hover:bg-red-600 transition-all active:scale-95">Ya, Batalkan</button>
             </div>
          </div>
        </div>
      )}

      <footer className="p-8 bg-white border-t border-slate-200 flex justify-between items-center shrink-0">
         <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-300">Hilal Management v3.3.0-SecurePay</p>
         <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></div>
            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Secure Payments Sync</p>
         </div>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(6, 78, 59, 0.1); border-radius: 10px; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
