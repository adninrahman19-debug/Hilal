
import React, { useState, useMemo } from 'react';
import { User, AppNotification, Booking, Room } from '../../types';
import { 
  User as UserIcon, Calendar, Heart, MapPin, LogOut, Star, Clock, 
  MessageSquare, ChevronRight, Bell, X, AlertTriangle, Check, 
  Settings as SettingsIcon, Edit3, Home, History, CreditCard, 
  ChevronLeft, Trash2, Send, ExternalLink, ShieldCheck, Camera,
  FileText, Info, Bot
} from 'lucide-react';
import { MOCK_ROOMS, CONTACT_INFO } from '../../constants';

interface GuestProps {
  user: User;
  onLogout: () => void;
  notifications: AppNotification[];
  onMarkAsRead: (id: string) => void;
  bookings: Booking[];
  onUpdateBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
  onAddNotification: (notif: Omit<AppNotification, 'id' | 'timestamp' | 'isRead'>) => void;
}

type GuestView = 'overview' | 'bookings' | 'favorites' | 'profile' | 'notifications';

const GuestDashboard: React.FC<GuestProps> = ({ 
  user, onLogout, notifications, onMarkAsRead, bookings, onUpdateBookings, onAddNotification 
}) => {
  const [activeView, setActiveView] = useState<GuestView>('overview');
  const [showNotifications, setShowNotifications] = useState(false);
  const [bookingFilter, setBookingFilter] = useState<'all' | 'pending' | 'active' | 'history'>('all');
  const [cancelBookingId, setCancelBookingId] = useState<string | null>(null);
  
  // Review States
  const [selectedRoomReview, setSelectedRoomReview] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [reviewComment, setReviewComment] = useState<string>('');
  
  const [toast, setToast] = useState<{ message: string; visible: boolean; type: 'success' | 'info' }>({ 
    message: '', visible: false, type: 'success' 
  });

  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setToast({ message, visible: true, type });
    setTimeout(() => setToast(prev => ({ ...prev, visible: false })), 3000);
  };

  const unreadCount = useMemo(() => notifications.filter(n => !n.isRead).length, [notifications]);

  // Data Logic
  const filteredBookings = useMemo(() => {
    switch(bookingFilter) {
      case 'pending': return bookings.filter(b => b.status === 'Pending');
      case 'active': return bookings.filter(b => ['Confirmed', 'CheckedIn'].includes(b.status));
      case 'history': return bookings.filter(b => ['CheckedOut', 'Cancelled'].includes(b.status));
      default: return bookings;
    }
  }, [bookings, bookingFilter]);

  const stats = useMemo(() => ({
    total: bookings.length,
    active: bookings.filter(b => ['Pending', 'Confirmed', 'CheckedIn'].includes(b.status)).length,
    completed: bookings.filter(b => b.status === 'CheckedOut').length,
    favorites: 3 // Mock count
  }), [bookings]);

  const cancelReservation = (id: string) => {
    onUpdateBookings(prev => prev.map(b => b.id === id ? { ...b, status: 'Cancelled' } : b));
    onAddNotification({ 
      userId: user.id, 
      title: 'Reservasi Dibatalkan', 
      message: `Permintaan pembatalan untuk booking ${id} telah diproses.`, 
      type: 'warning' 
    });
    showToast("Reservasi telah dibatalkan.");
    setCancelBookingId(null);
  };

  const submitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewRating === 0) {
      alert("Mohon berikan rating bintang terlebih dahulu.");
      return;
    }
    
    // Simulate API call and feedback
    onAddNotification({
      userId: user.id,
      title: 'Ulasan Terkirim',
      message: `Jazakallah Khair! Ulasan ${reviewRating} bintang Anda untuk ${selectedRoomReview} telah kami terima.`,
      type: 'success'
    });

    showToast("Syukron! Ulasan Anda sangat berharga bagi kami.");
    
    // Reset States
    setSelectedRoomReview(null);
    setReviewRating(0);
    setReviewComment('');
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col lg:flex-row relative overflow-hidden">
      {/* Global Toast */}
      {toast.visible && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[200] animate-in slide-in-from-top">
          <div className={`${toast.type === 'success' ? 'bg-emerald-900 border-emerald-500' : 'bg-blue-900 border-blue-500'} text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border backdrop-blur-md`}>
            <Check size={20} className={toast.type === 'success' ? 'text-emerald-400' : 'text-blue-400'} />
            <p className="font-bold text-sm">{toast.message}</p>
          </div>
        </div>
      )}

      {/* Cancel Modal */}
      {cancelBookingId && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in" onClick={() => setCancelBookingId(null)}></div>
          <div className="relative bg-white w-full max-w-md rounded-[40px] p-10 shadow-2xl animate-in zoom-in-95">
             <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mx-auto mb-8"><AlertTriangle size={40} /></div>
             <h3 className="text-2xl font-bold text-slate-900 text-center mb-2">Konfirmasi Pembatalan</h3>
             <p className="text-slate-500 text-center text-sm mb-10 leading-relaxed">Apakah Anda yakin ingin membatalkan reservasi <span className="font-bold text-slate-800">{cancelBookingId}</span>? Tindakan ini tidak dapat dibatalkan.</p>
             <div className="flex gap-4">
                <button onClick={() => setCancelBookingId(null)} className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all">Kembali</button>
                <button onClick={() => cancelReservation(cancelBookingId)} className="flex-1 py-4 bg-red-500 text-white rounded-2xl font-bold shadow-lg shadow-red-900/20 hover:bg-red-600 transition-all">Ya, Batalkan</button>
             </div>
          </div>
        </div>
      )}

      {/* Review Modal - Enhanced with Interactive Rating */}
      {selectedRoomReview && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-md animate-in fade-in" onClick={() => setSelectedRoomReview(null)}></div>
          <form onSubmit={submitReview} className="relative bg-white w-full max-w-lg rounded-[48px] p-12 shadow-2xl animate-in zoom-in-95">
             <div className="flex justify-between items-start mb-8">
                <div>
                   <h3 className="text-2xl font-black text-slate-900 mb-1">Beri Nilai Menginap Anda</h3>
                   <p className="text-sm text-slate-500 font-medium">Pengalaman Anda di <span className="text-sharia font-bold">{selectedRoomReview}</span></p>
                </div>
                <button type="button" onClick={() => setSelectedRoomReview(null)} className="p-3 bg-slate-50 rounded-2xl text-slate-400 hover:text-red-500 transition-all"><X size={20} /></button>
             </div>
             
             <div className="space-y-10 mb-10">
                <div className="space-y-4">
                   <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 text-center">Berapa bintang untuk kenyamanan Anda?</p>
                   <div className="flex justify-center gap-4">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button 
                          key={star} 
                          type="button" 
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => setReviewRating(star)}
                          className={`transition-all duration-300 transform ${
                            (hoverRating || reviewRating) >= star ? 'scale-125 text-yellow-500' : 'text-slate-200'
                          }`}
                        >
                          <Star size={44} fill={(hoverRating || reviewRating) >= star ? "currentColor" : "none"} strokeWidth={2.5} />
                        </button>
                      ))}
                   </div>
                   <p className="text-center font-black text-xs text-sharia h-4 uppercase tracking-widest">
                      {reviewRating === 5 ? 'Sangat Sempurna!' : reviewRating === 4 ? 'Sangat Baik' : reviewRating === 3 ? 'Cukup Baik' : reviewRating === 2 ? 'Perlu Peningkatan' : reviewRating === 1 ? 'Kecewa' : ''}
                   </p>
                </div>

                <div className="space-y-3">
                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Pesan & Kesan (Opsional)</label>
                   <textarea 
                     value={reviewComment}
                     onChange={(e) => setReviewComment(e.target.value)}
                     className="w-full bg-slate-50 border border-slate-200 rounded-[28px] p-6 min-h-[140px] outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-sharia transition-all font-medium text-slate-800" 
                     placeholder="Bagikan pengalaman menginap Anda, mulai dari kebersihan hingga pelayanan staf kami..."
                   ></textarea>
                </div>
             </div>
             <div className="flex gap-4">
                <button type="button" onClick={() => setSelectedRoomReview(null)} className="flex-1 py-5 text-slate-400 font-bold hover:bg-slate-50 rounded-3xl transition-all">Nanti Saja</button>
                <button 
                  type="submit" 
                  disabled={reviewRating === 0}
                  className="flex-1 py-5 bg-sharia text-white rounded-3xl font-black shadow-xl shadow-emerald-950/20 hover:bg-emerald-800 disabled:opacity-30 transition-all active:scale-95"
                >
                  Kirim Ulasan
                </button>
             </div>
          </form>
        </div>
      )}

      {/* Sidebar Navigation */}
      <aside className="lg:w-80 bg-emerald-950 text-white flex flex-col p-8 z-30">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center font-black text-2xl shadow-lg border border-emerald-400/20">H</div>
          <div>
            <h1 className="font-bold text-lg leading-tight tracking-tight">HILAL <span className="text-emerald-400">GUEST</span></h1>
            <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-[0.2em] mt-0.5">Member Portal</p>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          {[
            { id: 'overview', label: 'Ikhtisar', icon: <Home size={20} /> },
            { id: 'bookings', label: 'Reservasi Saya', icon: <Calendar size={20} /> },
            { id: 'favorites', label: 'Kamar Favorit', icon: <Heart size={20} /> },
            { id: 'notifications', label: 'Notifikasi', icon: <Bell size={20} />, badge: unreadCount },
            { id: 'profile', label: 'Profil & Akun', icon: <UserIcon size={20} /> },
          ].map(item => (
            <button 
              key={item.id}
              onClick={() => setActiveView(item.id as GuestView)}
              className={`w-full flex items-center gap-4 p-4 rounded-2xl font-bold transition-all relative ${activeView === item.id ? 'bg-emerald-500 text-white shadow-xl' : 'text-emerald-100/50 hover:text-white hover:bg-white/5'}`}
            >
              <div className="relative">
                {item.icon}
                {item.badge && item.badge > 0 && (
                  <span className="absolute -top-2 -right-2 w-4 h-4 bg-red-500 text-white text-[8px] flex items-center justify-center rounded-full border-2 border-emerald-950 font-black">
                    {item.badge}
                  </span>
                )}
              </div>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="pt-8 border-t border-white/10 space-y-4">
          <div className="p-4 bg-white/5 rounded-3xl flex items-center gap-4 border border-white/10 group cursor-pointer hover:bg-white/10 transition-all">
             <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-white font-bold shadow-inner relative">
                {user.name.charAt(0)}
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full border-2 border-emerald-950 animate-pulse"></div>
             </div>
             <div className="flex-1 min-w-0">
                <p className="font-bold text-sm truncate">{user.name}</p>
                <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest mt-0.5">Tamu Terdaftar</p>
             </div>
          </div>
          <button onClick={onLogout} className="w-full flex items-center justify-center gap-3 py-4 text-emerald-100/30 font-bold hover:text-red-400 transition-colors uppercase text-xs tracking-widest">
            <LogOut size={16} /> Keluar Panel
          </button>
        </div>
      </aside>

      {/* Main Content View Area */}
      <main className="flex-1 flex flex-col overflow-y-auto bg-slate-50 relative">
        {/* Header Strip */}
        <header className="h-24 px-8 md:px-12 flex items-center justify-between sticky top-0 bg-slate-50/80 backdrop-blur-md z-20 border-b border-slate-100">
           <h2 className="text-2xl font-serif font-bold text-slate-900 capitalize">
             {activeView === 'overview' ? 'Halaman Beranda' : activeView === 'notifications' ? 'Pusat Pesan & Notifikasi' : activeView.replace('overview', 'Dashboard Tamu')}
           </h2>
           <div className="flex items-center gap-4">
              <button 
                onClick={() => setActiveView('notifications')}
                className="relative p-3.5 bg-white rounded-2xl border border-slate-200 text-slate-400 hover:text-sharia hover:border-sharia/20 shadow-sm transition-all group"
              >
                <Bell size={24} className="group-hover:rotate-12 transition-transform" />
                {unreadCount > 0 && (
                  <span className="absolute top-2.5 right-2.5 w-5 h-5 bg-red-500 border-4 border-white rounded-full flex items-center justify-center text-[8px] text-white font-black animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>
              <button onClick={() => setActiveView('profile')} className="hidden md:flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-2xl text-slate-600 hover:bg-slate-50 transition-all">
                <SettingsIcon size={18} /> <span className="text-xs font-bold">Profil</span>
              </button>
           </div>
        </header>

        <div className="p-8 md:p-12 max-w-6xl mx-auto w-full space-y-12 pb-32">
           {/* VIEW: OVERVIEW */}
           {activeView === 'overview' && (
             <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="bg-emerald-950 rounded-[48px] p-10 md:p-16 text-white relative overflow-hidden shadow-2xl shadow-emerald-950/30">
                   <div className="absolute top-0 right-0 p-8 opacity-10 scale-150 rotate-12"><Calendar size={200} /></div>
                   <div className="relative z-10 space-y-6">
                      <h3 className="text-4xl md:text-5xl font-serif font-bold leading-tight">Ahlan wa Sahlan, <br/> {user.name}!</h3>
                      <p className="text-emerald-100/60 max-w-md leading-relaxed">Selamat datang kembali di Hilal Syariah. Dapatkan pengalaman menginap yang bersih, tenang, dan berkah.</p>
                      <div className="flex gap-4 pt-4">
                         <button onClick={() => setActiveView('bookings')} className="bg-emerald-500 text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-2 hover:bg-emerald-400 transition-all shadow-xl shadow-emerald-500/20">Cek Booking Saya <ChevronRight size={20} /></button>
                         <button onClick={() => window.location.hash = 'home'} className="bg-white/10 backdrop-blur-md text-white border border-white/20 px-8 py-4 rounded-2xl font-bold hover:bg-white/20 transition-all">Pesan Kamar</button>
                      </div>
                   </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                   {[
                     { label: 'Booking Aktif', value: stats.active, icon: <Calendar />, color: 'emerald' },
                     { label: 'Total Selesai', value: stats.completed, icon: <History />, color: 'blue' },
                     { label: 'Favorit', value: stats.favorites, icon: <Heart />, color: 'red' },
                     { label: 'Poin Loyalitas', value: '450', icon: <Star />, color: 'yellow' },
                   ].map((item, i) => (
                     <div key={i} className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm hover:shadow-md transition-all group">
                        <div className={`w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-emerald-500 group-hover:bg-emerald-50 transition-all mb-4`}>{item.icon}</div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{item.label}</p>
                        <p className="text-3xl font-bold text-slate-900">{item.value}</p>
                     </div>
                   ))}
                </div>

                <div className="bg-white p-10 rounded-[48px] border border-slate-200 shadow-sm">
                   <div className="flex justify-between items-center mb-10">
                      <h4 className="text-xl font-bold text-slate-900 flex items-center gap-3"><Clock size={20} className="text-sharia" /> Aktivitas Terakhir</h4>
                      <button onClick={() => setActiveView('bookings')} className="text-sharia font-bold text-xs hover:underline flex items-center gap-1">Lihat Semua <ChevronRight size={14} /></button>
                   </div>
                   <div className="space-y-4">
                      {bookings.slice(0, 3).map((b, i) => (
                        <div key={i} className="flex items-center justify-between p-6 bg-slate-50 rounded-3xl border border-slate-100 hover:border-emerald-200 transition-all">
                           <div className="flex items-center gap-6">
                              <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm text-sharia"><CreditCard size={24} /></div>
                              <div>
                                 <p className="font-bold text-slate-800 text-lg">{b.roomName}</p>
                                 <p className="text-xs text-slate-400 font-medium">Booking ID: {b.id} • {b.date}</p>
                              </div>
                           </div>
                           <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                             b.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-700' :
                             b.status === 'Pending' ? 'bg-orange-100 text-orange-700' : b.status === 'CheckedIn' ? 'bg-blue-100 text-blue-700' : 'bg-slate-200 text-slate-500'
                           }`}>{b.status}</span>
                        </div>
                      ))}
                      {bookings.length === 0 && <p className="text-center text-slate-400 italic py-10">Belum ada aktivitas reservasi.</p>}
                   </div>
                </div>
             </div>
           )}

           {/* VIEW: NOTIFICATIONS (IMPLEMENTED) */}
           {activeView === 'notifications' && (
             <div className="space-y-6 animate-in fade-in duration-500 max-w-4xl">
                <div className="flex justify-between items-center mb-8">
                   <div className="space-y-1">
                      <h4 className="text-2xl font-bold text-slate-900">Pesan Masuk</h4>
                      <p className="text-sm text-slate-500">Kumpulan pembaruan status booking dan balasan Asisten Hilal.</p>
                   </div>
                   {unreadCount > 0 && <button onClick={() => notifications.forEach(n => !n.isRead && onMarkAsRead(n.id))} className="text-xs font-bold text-sharia hover:underline">Tandai semua telah dibaca</button>}
                </div>
                {notifications.length > 0 ? notifications.map(n => (
                  <div 
                    key={n.id} 
                    className={`p-10 rounded-[40px] border transition-all cursor-pointer group hover:shadow-xl ${n.isRead ? 'bg-white/60 border-slate-100 opacity-80' : 'bg-white border-sharia shadow-md border-l-8 border-l-sharia'}`} 
                    onClick={() => onMarkAsRead(n.id)}
                  >
                    <div className="flex justify-between items-start mb-4">
                       <div className="flex items-center gap-4">
                          <div className={`p-4 rounded-2xl ${n.title.includes('Asisten Hilal') ? 'bg-emerald-50 text-sharia' : 'bg-blue-50 text-blue-600'}`}>
                             {n.title.includes('Asisten Hilal') ? <Bot size={28} /> : <Info size={28} />}
                          </div>
                          <div>
                             <h4 className={`font-bold text-xl ${n.isRead ? 'text-slate-500' : 'text-slate-900'}`}>{n.title}</h4>
                             <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">{n.timestamp}</p>
                          </div>
                       </div>
                       {!n.isRead && <span className="w-4 h-4 bg-emerald-500 rounded-full animate-pulse border-4 border-white shadow-sm"></span>}
                    </div>
                    <p className="text-slate-600 leading-relaxed text-lg mb-8 font-medium italic">"{n.message}"</p>
                    <div className="flex justify-between items-center pt-8 border-t border-slate-50">
                       <span className={`text-[10px] font-black uppercase tracking-widest ${n.isRead ? 'text-slate-300' : 'text-emerald-600'}`}>{n.isRead ? 'Riwayat Dibaca' : 'Pesan Baru'}</span>
                       {n.title.includes('Asisten Hilal') && (
                         <button onClick={(e) => { e.stopPropagation(); window.location.hash = 'home'; }} className="flex items-center gap-2 text-sharia font-black text-xs uppercase tracking-widest bg-emerald-50 px-6 py-3 rounded-xl hover:bg-sharia hover:text-white transition-all">Lanjutkan Percakapan <ChevronRight size={16} /></button>
                       )}
                    </div>
                  </div>
                )) : (
                  <div className="py-40 text-center bg-white rounded-[56px] border-2 border-slate-100 border-dashed">
                     <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner"><Bell size={48} className="text-slate-200" /></div>
                     <h4 className="text-3xl font-serif font-bold text-slate-300">Kosong & Sunyi</h4>
                     <p className="text-slate-400 mt-2 max-w-sm mx-auto">Kami akan memberi tahu Anda di sini jika ada kabar terbaru terkait reservasi atau pesan dari asisten.</p>
                  </div>
                )}
             </div>
           )}

           {/* VIEW: BOOKINGS */}
           {activeView === 'bookings' && (
             <div className="space-y-8 animate-in fade-in duration-500">
                <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                   <div className="flex bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm w-full md:w-auto overflow-x-auto no-scrollbar">
                      {[
                        { id: 'all', label: 'Semua' },
                        { id: 'pending', label: 'Pending' },
                        { id: 'active', label: 'Aktif' },
                        { id: 'history', label: 'Riwayat' }
                      ].map(f => (
                        <button 
                          key={f.id}
                          onClick={() => setBookingFilter(f.id as any)}
                          className={`px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all whitespace-nowrap ${bookingFilter === f.id ? 'bg-emerald-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                          {f.label}
                        </button>
                      ))}
                   </div>
                   <button onClick={() => window.location.hash = 'home'} className="w-full md:w-auto bg-sharia text-white px-8 py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-emerald-950/20">Pesan Kamar Baru</button>
                </div>

                <div className="grid gap-6">
                   {filteredBookings.map(b => (
                     <div key={b.id} className="bg-white rounded-[40px] p-8 border border-slate-200 shadow-sm hover:shadow-xl transition-all group relative">
                        <div className="flex flex-col md:flex-row gap-8">
                           <div className="w-full md:w-48 h-48 rounded-[32px] overflow-hidden shrink-0 shadow-lg">
                              <img src={MOCK_ROOMS.find(r => r.name === b.roomName)?.image || MOCK_ROOMS[0].image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={b.roomName} />
                           </div>
                           <div className="flex-1 space-y-6">
                              <div className="flex flex-wrap justify-between items-start gap-4">
                                 <div>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-1">Booking ID: {b.id}</p>
                                    <h4 className="text-3xl font-serif font-bold text-slate-900 leading-tight">{b.roomName}</h4>
                                 </div>
                                 <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border ${
                                   b.status === 'Confirmed' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                   b.status === 'Pending' ? 'bg-orange-50 text-orange-700 border-orange-100' :
                                   b.status === 'CheckedIn' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                                   b.status === 'CheckedOut' ? 'bg-slate-50 text-slate-500 border-slate-200' : 'bg-red-50 text-red-700 border-red-100'
                                 }`}>{b.status}</span>
                              </div>
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-6 border-y border-slate-100">
                                 <div className="space-y-1"><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Check-In</p><p className="font-bold text-slate-800">{b.checkIn}</p></div>
                                 <div className="space-y-1"><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Check-Out</p><p className="font-bold text-slate-800">{b.checkOut}</p></div>
                                 <div className="space-y-1"><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Harga</p><p className="font-bold text-sharia">Rp {b.totalPrice.toLocaleString('id-ID')}</p></div>
                                 <div className="space-y-1"><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tgl Booking</p><p className="font-bold text-slate-800 text-sm">{b.date}</p></div>
                              </div>
                              <div className="flex flex-wrap gap-4 pt-2">
                                 {b.status === 'Pending' && <button onClick={() => setCancelBookingId(b.id)} className="px-6 py-3 bg-red-50 text-red-600 rounded-xl font-bold text-xs flex items-center gap-2 hover:bg-red-500 hover:text-white transition-all"><X size={16} /> Batalkan Reservasi</button>}
                                 {b.status === 'CheckedOut' && <button onClick={() => setSelectedRoomReview(b.roomName)} className="px-6 py-3 bg-sharia text-white rounded-xl font-black text-xs flex items-center gap-2 hover:bg-emerald-800 transition-all shadow-md active:scale-95"><Star size={16} /> Beri Nilai & Ulasan</button>}
                                 <button className="px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold text-xs flex items-center gap-2 hover:bg-slate-200 transition-all"><FileText size={16} /> Lihat Faktur</button>
                                 <button onClick={() => window.open(`https://wa.me/${CONTACT_INFO.whatsapp.replace('+', '')}`, '_blank')} className="px-6 py-3 bg-emerald-50 text-emerald-600 rounded-xl font-bold text-xs flex items-center gap-2 hover:bg-emerald-600 hover:text-white transition-all"><MessageSquare size={16} /> Hubungi Admin</button>
                              </div>
                           </div>
                        </div>
                     </div>
                   ))}
                   {filteredBookings.length === 0 && <div className="py-24 text-center bg-white rounded-[40px] border border-slate-200 border-dashed"><Calendar className="mx-auto text-slate-200 mb-4" size={64} /><p className="text-slate-400 font-bold">Tidak ada data booking ditemukan untuk filter ini.</p></div>}
                </div>
             </div>
           )}

           {/* VIEW: FAVORITES */}
           {activeView === 'favorites' && (
             <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 animate-in fade-in duration-500">
                {MOCK_ROOMS.map(room => (
                  <div key={room.id} className="bg-white rounded-[40px] overflow-hidden border border-slate-200 shadow-sm hover:shadow-2xl transition-all group flex flex-col">
                     <div className="h-64 relative overflow-hidden">
                        <img src={room.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={room.name} />
                        <button className="absolute top-6 right-6 p-3 bg-white/90 backdrop-blur rounded-full text-red-500 shadow-lg hover:scale-110 transition-transform"><Heart size={20} fill="currentColor" /></button>
                        <div className="absolute bottom-6 left-6 px-4 py-1.5 bg-sharia/90 backdrop-blur text-white rounded-full text-[10px] font-black uppercase tracking-widest">{room.type}</div>
                     </div>
                     <div className="p-8 flex-1 flex flex-col justify-between space-y-6">
                        <div>
                           <div className="flex items-center gap-1 text-yellow-400 mb-2">
                              <Star size={16} fill="currentColor" /> <span className="text-slate-900 font-bold text-sm">{room.rating}</span> <span className="text-slate-400 text-xs font-medium">({room.reviewCount} ulasan)</span>
                           </div>
                           <h4 className="text-2xl font-bold text-slate-900 leading-tight mb-2">{room.name}</h4>
                           <p className="text-slate-500 text-xs line-clamp-2 leading-relaxed">{room.description}</p>
                        </div>
                        <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                           <div>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Harga / Malam</p>
                              <p className="text-xl font-bold text-sharia">Rp {room.price.toLocaleString('id-ID')}</p>
                           </div>
                           <button onClick={() => window.location.hash = 'home'} className="bg-emerald-50 text-sharia px-5 py-2.5 rounded-xl font-bold text-xs hover:bg-sharia hover:text-white transition-all">Pesan</button>
                        </div>
                     </div>
                  </div>
                ))}
             </div>
           )}

           {/* VIEW: PROFILE */}
           {activeView === 'profile' && (
             <div className="max-w-4xl space-y-8 animate-in fade-in duration-500">
                <div className="bg-white p-10 md:p-16 rounded-[48px] border border-slate-200 shadow-sm space-y-12">
                   <div className="flex flex-col md:flex-row items-center gap-10 border-b border-slate-100 pb-12">
                      <div className="relative group">
                         <div className="w-40 h-40 bg-slate-100 rounded-[48px] flex items-center justify-center text-slate-300 overflow-hidden border-8 border-white shadow-xl">
                            <UserIcon size={80} />
                         </div>
                         <button className="absolute -bottom-2 -right-2 p-4 bg-sharia text-white rounded-2xl shadow-xl hover:scale-110 transition-transform border-4 border-white"><Camera size={20} /></button>
                      </div>
                      <div className="text-center md:text-left space-y-2">
                         <h3 className="text-3xl font-bold text-slate-900">{user.name}</h3>
                         <p className="text-slate-400 font-medium">@{user.username} • Tamu Sejak Mei 2024</p>
                         <div className="flex flex-wrap justify-center md:justify-start gap-3 pt-4">
                            <span className="bg-emerald-50 text-emerald-600 px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border border-emerald-100 flex items-center gap-2"><ShieldCheck size={14} /> Terverifikasi</span>
                            <span className="bg-blue-50 text-blue-600 px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border border-blue-100 flex items-center gap-2">Member Silver</span>
                         </div>
                      </div>
                   </div>

                   <form className="space-y-8" onSubmit={e => { e.preventDefault(); showToast("Profil berhasil diperbarui!"); }}>
                      <div className="grid md:grid-cols-2 gap-8">
                         <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Nama Lengkap</label>
                            <input type="text" defaultValue={user.name} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-bold text-slate-800 outline-none focus:ring-2 focus:ring-sharia transition-all" />
                         </div>
                         <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Email Utama</label>
                            <input type="email" placeholder="email@contoh.com" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-bold text-slate-800 outline-none focus:ring-2 focus:ring-sharia transition-all" />
                         </div>
                         <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Nomor Telepon / WA</label>
                            <input type="tel" placeholder="+62 8..." className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-bold text-slate-800 outline-none focus:ring-2 focus:ring-sharia transition-all" />
                         </div>
                         <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Tgl Lahir</label>
                            <input type="date" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-bold text-slate-800 outline-none focus:ring-2 focus:ring-sharia transition-all" />
                         </div>
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Alamat Sesuai KTP</label>
                         <textarea className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-bold text-slate-800 outline-none focus:ring-2 focus:ring-sharia transition-all min-h-[100px]"></textarea>
                      </div>
                      <div className="flex justify-end gap-4 pt-4">
                         <button type="button" className="px-8 py-4 text-slate-400 font-bold hover:text-red-500 transition-colors">Batal</button>
                         <button type="submit" className="bg-sharia text-white px-10 py-4 rounded-2xl font-bold shadow-xl shadow-emerald-950/20 hover:opacity-95 transition-all">Simpan Profil</button>
                      </div>
                   </form>
                </div>
             </div>
           )}
        </div>
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-24 bg-white border-t border-slate-100 flex items-center justify-around px-4 z-40 pb-6">
          <button onClick={() => setActiveView('overview')} className={`p-4 transition-all ${activeView === 'overview' ? 'text-sharia' : 'text-slate-400'}`}><Home size={28} /></button>
          <button onClick={() => setActiveView('bookings')} className={`p-4 transition-all ${activeView === 'bookings' ? 'text-sharia' : 'text-slate-400'}`}><Calendar size={28} /></button>
          <button onClick={() => setActiveView('notifications')} className={`p-4 transition-all relative ${activeView === 'notifications' ? 'text-sharia' : 'text-slate-400'}`}>
            <Bell size={28} />
            {unreadCount > 0 && <span className="absolute top-3 right-3 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></span>}
          </button>
          <button onClick={() => setActiveView('profile')} className={`p-4 transition-all ${activeView === 'profile' ? 'text-sharia' : 'text-slate-400'}`}><UserIcon size={28} /></button>
      </nav>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(6, 78, 59, 0.1); border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default GuestDashboard;
