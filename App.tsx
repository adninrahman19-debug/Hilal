
import React, { useState, useEffect } from 'react';
import { User, UserRole, AppNotification, Booking, Room, Promo, PaymentMethod } from './types';
import Login from './pages/Login';
import Home from './pages/Home';
import OperatorDashboard from './components/Dashboard/OperatorDashboard';
import OwnerDashboard from './components/Dashboard/OwnerDashboard';
import AdminDashboard from './components/Dashboard/AdminDashboard';
import GuestDashboard from './components/Dashboard/GuestDashboard';
import { INITIAL_ROOMS, INITIAL_PROMOS, INITIAL_PAYMENT_METHODS, INITIAL_BOOKINGS } from './database';
import { Bell, X, CheckCircle, Info, AlertTriangle } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState<string>('home');
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [activeToast, setActiveToast] = useState<AppNotification | null>(null);
  
  // Database States (Synced from database.ts)
  const [rooms, setRooms] = useState<Room[]>(INITIAL_ROOMS);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(INITIAL_PAYMENT_METHODS);
  const [promos, setPromos] = useState<Promo[]>(INITIAL_PROMOS);
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '') || 'home';
      const mainRoutes = ['login', 'dashboard', 'home'];
      
      if (mainRoutes.includes(hash)) {
        setCurrentPage(hash);
      } else {
        const sections = ['about', 'rooms', 'facilities', 'contact'];
        if (sections.includes(hash) && currentPage !== 'home') {
          setCurrentPage('home');
        }
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [currentPage]);

  const handleLogout = () => {
    setUser(null);
    window.location.hash = 'home';
  };

  const addNotification = (notif: Omit<AppNotification, 'id' | 'timestamp' | 'isRead'>) => {
    const newNotif: AppNotification = {
      ...notif,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleString('id-ID'),
      isRead: false,
    };
    setNotifications(prev => [newNotif, ...prev]);
    setActiveToast(newNotif);
    
    setTimeout(() => {
      setActiveToast(null);
    }, 6000);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const handleCreateBooking = (room: Room, checkIn: string, checkOut: string, totalPrice: number) => {
    if (!user) return;
    const newBooking: Booking = {
      id: 'BK-' + Math.floor(1000 + Math.random() * 9000),
      userId: user.id,
      guestName: user.name,
      roomName: room.name,
      checkIn,
      checkOut,
      status: 'Pending',
      totalPrice: totalPrice,
      date: new Date().toISOString().split('T')[0],
    };
    setBookings(prev => [newBooking, ...prev]);
    addNotification({
      userId: '3', // Notify Admin
      title: 'Reservasi Baru Masuk',
      message: `${user.name} telah memesan kamar ${room.name} senilai Rp ${totalPrice.toLocaleString('id-ID')}.`,
      type: 'info'
    });
    addNotification({
      userId: user.id,
      title: 'Booking Berhasil Dibuat',
      message: `Assalamu'alaikum ${user.name}, pesanan Anda untuk ${room.name} sedang menunggu konfirmasi admin.`,
      type: 'success'
    });
    window.location.hash = 'dashboard';
  };

  const renderContent = () => {
    if (currentPage === 'login') {
      return <Login onLoginSuccess={(u) => { setUser(u); window.location.hash = 'dashboard'; }} />;
    }

    if (currentPage === 'dashboard') {
      if (!user) {
        window.location.hash = 'login';
        return null;
      }

      switch (user.role) {
        case UserRole.OPERATOR:
          return (
            <OperatorDashboard 
              user={user} 
              onLogout={handleLogout} 
              notifications={notifications.filter(n => n.userId === user.id || n.userId === 'all')}
              onMarkAsRead={markNotificationAsRead}
              onAddNotification={addNotification}
            />
          );
        case UserRole.OWNER:
          return (
            <OwnerDashboard 
              user={user} 
              onLogout={handleLogout} 
              bookings={bookings}
              notifications={notifications.filter(n => n.userId === user.id || n.userId === 'all')}
              onMarkAsRead={markNotificationAsRead}
            />
          );
        case UserRole.ADMIN:
          return (
            <AdminDashboard 
              user={user} 
              onLogout={handleLogout} 
              bookings={bookings} 
              rooms={rooms}
              promos={promos}
              paymentMethods={paymentMethods}
              onUpdateRooms={setRooms}
              onUpdateBookings={setBookings}
              onUpdatePromos={setPromos}
              onUpdatePaymentMethods={setPaymentMethods}
              onAddNotification={addNotification}
              notifications={notifications.filter(n => n.userId === user.id || n.userId === 'all')}
              onMarkAsRead={markNotificationAsRead}
            />
          );
        case UserRole.GUEST:
          return (
            <GuestDashboard 
              user={user} 
              onLogout={handleLogout} 
              notifications={notifications.filter(n => n.userId === user.id || n.userId === 'all')}
              onMarkAsRead={markNotificationAsRead}
              bookings={bookings.filter(b => b.userId === user.id)}
              onUpdateBookings={setBookings}
              onAddNotification={addNotification}
            />
          );
        default:
          return <Home user={user} onAddNotification={addNotification} rooms={rooms} promos={promos} paymentMethods={paymentMethods} onCreateBooking={handleCreateBooking} />;
      }
    }

    return <Home user={user} onAddNotification={addNotification} rooms={rooms} promos={promos} paymentMethods={paymentMethods} onCreateBooking={handleCreateBooking} />;
  };

  return (
    <div className="min-h-screen relative">
      {activeToast && (
        <div className="fixed top-24 right-4 md:right-8 z-[9999] w-full max-w-sm animate-in slide-in-from-right duration-500">
          <div className="bg-white rounded-[24px] shadow-2xl border border-slate-100 p-5 flex items-start gap-4 backdrop-blur-md bg-white/95">
            <div className={`p-2.5 rounded-2xl shrink-0 ${
              activeToast.type === 'success' ? 'bg-emerald-50 text-emerald-600' :
              activeToast.type === 'warning' ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-blue-600'
            }`}>
              {activeToast.type === 'success' ? <CheckCircle size={24} /> : 
               activeToast.type === 'warning' ? <AlertTriangle size={24} /> : <Info size={24} />}
            </div>
            <div className="flex-1 min-w-0 pr-6">
              <h4 className="text-sm font-bold text-slate-900 leading-tight mb-1">{activeToast.title}</h4>
              <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{activeToast.message}</p>
            </div>
            <button onClick={() => setActiveToast(null)} className="absolute top-4 right-4 text-slate-300 hover:text-slate-600 transition-colors">
              <X size={18} />
            </button>
          </div>
        </div>
      )}
      {renderContent()}
    </div>
  );
};

export default App;
