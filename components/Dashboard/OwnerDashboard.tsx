
import React, { useState, useMemo, useEffect } from 'react';
import { User, Booking, AppNotification } from '../../types';
import { 
  LayoutDashboard, TrendingUp, DollarSign, Calendar, FileText, Settings, 
  LogOut, ArrowUpRight, ArrowDownRight, Wallet, Download, PieChart as PieIcon,
  BarChart as BarIcon, Target, Users, ArrowRight, Printer, Filter, Info,
  TrendingDown, Briefcase, Award, RefreshCw, ChevronRight, Search, 
  CheckCircle2, AlertCircle, Clock, MapPin, Bell, Activity, X
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, PieChart, Cell, Pie, Legend, LineChart, Line
} from 'recharts';

interface OwnerProps {
  user: User;
  onLogout: () => void;
  bookings: Booking[];
  notifications: AppNotification[];
  onMarkAsRead: (id: string) => void;
}

type OwnerTab = 'overview' | 'revenue' | 'occupancy' | 'reports' | 'insights';

const OwnerDashboard: React.FC<OwnerProps> = ({ user, onLogout, bookings, notifications, onMarkAsRead }) => {
  const [activeTab, setActiveTab] = useState<OwnerTab>('overview');
  const [period, setPeriod] = useState<'weekly' | 'monthly'>('weekly');
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // Colors for charts
  const CHART_COLORS = ['#064e3b', '#059669', '#10b981', '#34d399', '#d4af37'];

  // Simulate data loading when tab or period changes
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, [activeTab, period]);

  // --- BUSINESS LOGIC CALCULATIONS ---
  const stats = useMemo(() => {
    const confirmedBookings = bookings.filter(b => ['Confirmed', 'CheckedIn', 'CheckedOut'].includes(b.status));
    const totalRev = confirmedBookings.reduce((acc, curr) => acc + curr.totalPrice, 0);
    
    // Assuming 10 total rooms for calculation
    const totalRooms = 10;
    const occupiedCount = bookings.filter(b => b.status === 'CheckedIn').length;
    const occupancy = Math.round((occupiedCount / totalRooms) * 100);
    
    const pendingCount = bookings.filter(b => b.status === 'Pending').length;
    const avgTransaction = totalRev / (confirmedBookings.length || 1);
    const cancellationRate = Math.round((bookings.filter(b => b.status === 'Cancelled').length / (bookings.length || 1)) * 100);

    // Calculate growth (mocked for UI)
    const growth = 12.5;

    return { totalRev, occupancy, pendingCount, avgTransaction, cancellationRate, growth, occupiedCount, totalRooms };
  }, [bookings]);

  const unreadCount = useMemo(() => notifications.filter(n => !n.isRead).length, [notifications]);

  const revenueByRoomType = useMemo(() => {
    const data: Record<string, number> = {};
    bookings.filter(b => ['Confirmed', 'CheckedIn', 'CheckedOut'].includes(b.status)).forEach(b => {
      data[b.roomName] = (data[b.roomName] || 0) + b.totalPrice;
    });
    return Object.entries(data).map(([name, value]) => ({ name, value }));
  }, [bookings]);

  const trendData = useMemo(() => {
    if (period === 'weekly') {
      return [
        { name: 'Sen', revenue: 1200000, occupancy: 40, guests: 4 },
        { name: 'Sel', revenue: 900000, occupancy: 35, guests: 3 },
        { name: 'Rab', revenue: 1800000, occupancy: 55, guests: 6 },
        { name: 'Kam', revenue: 1100000, occupancy: 45, guests: 5 },
        { name: 'Jum', revenue: 2500000, occupancy: 75, guests: 8 },
        { name: 'Sab', revenue: 3800000, occupancy: 95, guests: 10 },
        { name: 'Min', revenue: 4200000, occupancy: 100, guests: 10 },
      ];
    }
    return [
      { name: 'Jan', revenue: 45000000, occupancy: 65, guests: 120 },
      { name: 'Feb', revenue: 38000000, occupancy: 58, guests: 110 },
      { name: 'Mar', revenue: 52000000, occupancy: 72, guests: 145 },
      { name: 'Apr', revenue: 48000000, occupancy: 68, guests: 130 },
      { name: 'Mei', revenue: stats.totalRev, occupancy: stats.occupancy, guests: 160 },
      { name: 'Jun', revenue: 0, occupancy: 0, guests: 0 },
    ];
  }, [period, stats.totalRev, stats.occupancy]);

  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      alert(`Laporan Finansial ${period.toUpperCase()} Berhasil Di-generate.\nID Laporan: HILAL-REP-${Math.floor(Math.random()*10000)}`);
    }, 2000);
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
      {/* Sidebar - Executive Theme */}
      <aside className="w-80 bg-emerald-950 text-white flex flex-col p-8 shadow-2xl z-30 overflow-y-auto no-scrollbar">
        <div className="flex items-center gap-4 mb-12">
          <div className="w-14 h-14 bg-emerald-500 rounded-3xl flex items-center justify-center text-white font-black text-2xl shadow-lg border border-emerald-400/20">H</div>
          <div>
            <h2 className="font-bold text-lg leading-tight tracking-tight uppercase">Owner Panel</h2>
            <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-[0.2em] mt-1">Hilal Group BI</p>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          {[
            { id: 'overview', label: 'Dashboard Utama', icon: <LayoutDashboard size={22} /> },
            { id: 'revenue', label: 'Analisis Keuangan', icon: <DollarSign size={22} /> },
            { id: 'occupancy', label: 'Tingkat Okupansi', icon: <TrendingUp size={22} /> },
            { id: 'reports', label: 'Laporan Strategis', icon: <FileText size={22} /> },
            { id: 'insights', label: 'AI Business Insights', icon: <Target size={22} /> },
          ].map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as OwnerTab)}
              className={`w-full flex items-center gap-5 p-5 rounded-[24px] font-bold transition-all ${activeTab === tab.id ? 'bg-emerald-500 text-white shadow-xl shadow-emerald-900/20' : 'text-emerald-100/40 hover:text-white hover:bg-white/5'}`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </nav>

        <div className="pt-8 border-t border-white/10 space-y-6">
           <div className="p-5 bg-white/5 rounded-[28px] flex items-center gap-4 border border-white/10">
              <div className="w-12 h-12 rounded-2xl bg-sharia flex items-center justify-center font-bold text-lg shadow-inner text-white">
                {user.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm truncate">{user.name}</p>
                <div className="flex items-center gap-2 mt-1">
                   <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                   <span className="text-[9px] text-emerald-400 font-black uppercase tracking-widest">Pemilik Utama</span>
                </div>
              </div>
           </div>
           <button onClick={onLogout} className="w-full flex items-center justify-center gap-3 py-5 text-emerald-100/30 font-bold hover:text-red-400 transition-colors uppercase text-xs tracking-widest border border-white/5 rounded-[24px]">
            <LogOut size={18} /> Logout Panel
          </button>
        </div>
      </aside>

      {/* Notification Drawer */}
      {showNotifications && (
        <div className="fixed inset-0 z-[200] flex justify-end">
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm animate-in fade-in" onClick={() => setShowNotifications(false)}></div>
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-500">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h4 className="text-2xl font-bold text-slate-900">Pusat Informasi Properti</h4>
                <p className="text-xs text-slate-400 font-medium">Anda memiliki {unreadCount} pembaruan penting.</p>
              </div>
              <button onClick={() => setShowNotifications(false)} className="p-3 hover:bg-slate-100 rounded-2xl transition-all text-slate-400"><X size={24} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar bg-slate-50/30">
              {notifications.length > 0 ? notifications.map(n => (
                <div 
                  key={n.id} 
                  className={`p-6 rounded-[28px] border transition-all cursor-pointer group hover:shadow-lg ${n.isRead ? 'bg-white opacity-60' : 'bg-white border-emerald-500 shadow-sm border-l-4 border-l-emerald-600'}`} 
                  onClick={() => onMarkAsRead(n.id)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <p className={`font-bold text-sm ${n.isRead ? 'text-slate-500' : 'text-emerald-900'}`}>{n.title}</p>
                    <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest shrink-0">{n.timestamp.split(',')[0]}</span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">{n.message}</p>
                  {!n.isRead && <div className="mt-3 flex justify-end"><span className="text-[10px] font-bold text-sharia">Konfirmasi Baca</span></div>}
                </div>
              )) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
                  <Bell size={64} className="opacity-10" />
                  <p className="italic text-sm">Belum ada peringatan bisnis baru.</p>
                </div>
              )}
            </div>
            <div className="p-8 border-t border-slate-100">
              <button onClick={() => setShowNotifications(false)} className="w-full py-4 bg-sharia text-white rounded-2xl font-bold shadow-lg flex items-center justify-center gap-2 hover:bg-emerald-900 transition-all">
                Tutup Panel Notifikasi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main View Area */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Loading Overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-[100] flex items-center justify-center">
             <div className="flex flex-col items-center gap-4">
                <RefreshCw size={48} className="text-sharia animate-spin" />
                <p className="text-sharia font-bold animate-pulse uppercase tracking-[0.2em] text-xs">Menganalisis Data Properti...</p>
             </div>
          </div>
        )}

        {/* Header Strip */}
        <header className="h-24 bg-white/80 backdrop-blur-md border-b border-slate-200 px-12 flex items-center justify-between z-20 sticky top-0">
          <div className="space-y-1">
             <h3 className="text-2xl font-serif font-bold text-slate-900 capitalize">
               {activeTab.replace('overview', 'Ikhtisar Bisnis')}
             </h3>
             <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Status: Properti Operasional Normal</p>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
              {(['weekly', 'monthly'] as const).map(p => (
                <button 
                  key={p} 
                  onClick={() => setPeriod(p)} 
                  className={`px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all ${period === p ? 'bg-emerald-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  {p}
                </button>
              ))}
            </div>
            <button 
              onClick={() => setShowNotifications(true)}
              className="relative p-4 bg-white border border-slate-200 text-slate-400 rounded-[24px] hover:text-sharia transition-all shadow-sm group"
            >
              <Bell size={24} className="group-hover:rotate-12 transition-transform" />
              {unreadCount > 0 && (
                <span className="absolute top-4 right-4 w-5 h-5 bg-red-500 rounded-full border-4 border-white flex items-center justify-center text-[8px] font-black text-white">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-12 space-y-12 bg-slate-50/30 custom-scrollbar">
          
          {/* TOP STATS STRIP */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
             <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm group hover:shadow-2xl transition-all">
                <div className="flex justify-between items-start mb-6">
                   <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-all"><DollarSign size={28} /></div>
                   <div className="text-emerald-500 font-bold text-xs flex items-center gap-1 bg-emerald-50 px-3 py-1 rounded-full"><ArrowUpRight size={14} /> {stats.growth}%</div>
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Total Pendapatan</p>
                <h4 className="text-3xl font-bold text-slate-900">Rp {stats.totalRev.toLocaleString('id-ID')}</h4>
                <p className="text-[10px] text-slate-400 mt-4 italic">*Berdasarkan {bookings.length} total pesanan</p>
             </div>

             <div className="bg-emerald-950 text-white p-8 rounded-[40px] shadow-2xl shadow-emerald-900/40 relative overflow-hidden group">
                <div className="absolute -top-10 -right-10 p-20 opacity-5 group-hover:scale-125 transition-transform"><TrendingUp size={160} /></div>
                <div className="relative z-10">
                   <div className="w-14 h-14 bg-white/10 text-emerald-400 rounded-2xl flex items-center justify-center mb-6"><Award size={28} /></div>
                   <p className="text-emerald-500 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Tingkat Okupansi</p>
                   <h4 className="text-4xl font-bold">{stats.occupancy}%</h4>
                   <div className="mt-6 w-full bg-white/10 h-2 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full transition-all duration-1000" style={{width: `${stats.occupancy}%`}}></div>
                   </div>
                   <p className="text-[10px] text-emerald-400/60 mt-4">{stats.occupiedCount} dari {stats.totalRooms} kamar terisi</p>
                </div>
             </div>

             <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm group hover:shadow-2xl transition-all">
                <div className="flex justify-between items-start mb-6">
                   <div className="w-14 h-14 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center group-hover:bg-orange-600 group-hover:text-white transition-all"><Clock size={28} /></div>
                   <div className="text-orange-500 font-bold text-xs bg-orange-50 px-3 py-1 rounded-full">{stats.pendingCount} Menunggu</div>
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Pemesanan Pending</p>
                <h4 className="text-3xl font-bold text-slate-900">{stats.pendingCount}</h4>
                <p className="text-[10px] text-slate-400 mt-4 italic">Membutuhkan konfirmasi Admin</p>
             </div>

             <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm group hover:shadow-2xl transition-all">
                <div className="flex justify-between items-start mb-6">
                   <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all"><Users size={28} /></div>
                   <div className="text-red-500 font-bold text-xs bg-red-50 px-3 py-1 rounded-full">{stats.cancellationRate}% Batal</div>
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Avg. Transaksi</p>
                <h4 className="text-3xl font-bold text-slate-900">Rp {Math.round(stats.avgTransaction).toLocaleString('id-ID')}</h4>
                <p className="text-[10px] text-slate-400 mt-4 italic">Rata-rata per tamu</p>
             </div>
          </div>

          {/* TAB CONTENT VIEWS */}
          
          {/* VIEW: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="grid lg:grid-cols-3 gap-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
              <div className="lg:col-span-2 bg-white p-12 rounded-[48px] border border-slate-200 shadow-sm space-y-12">
                 <div className="flex justify-between items-center">
                    <h4 className="text-2xl font-bold text-slate-900 flex items-center gap-4"><Activity size={24} className="text-sharia" /> Grafik Pertumbuhan Bisnis</h4>
                    <div className="flex gap-6 text-[10px] font-black uppercase tracking-widest">
                       <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-emerald-700"></div> Revenue</div>
                       <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-blue-400"></div> Okupansi</div>
                    </div>
                 </div>
                 <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                       <AreaChart data={trendData}>
                          <defs>
                             <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#064e3b" stopOpacity={0.2}/>
                                <stop offset="95%" stopColor="#064e3b" stopOpacity={0}/>
                             </linearGradient>
                             <linearGradient id="colorOcc" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.2}/>
                                <stop offset="95%" stopColor="#60a5fa" stopOpacity={0}/>
                             </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 'bold'}} />
                          <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                          <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                          <Tooltip 
                             contentStyle={{borderRadius: '24px', border: 'none', boxShadow: '0 20px 40px -10px rgba(0,0,0,0.1)', padding: '20px'}}
                             itemStyle={{fontWeight: 'bold'}}
                          />
                          <Area yAxisId="left" type="monotone" dataKey="revenue" stroke="#064e3b" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
                          <Area yAxisId="right" type="monotone" dataKey="occupancy" stroke="#60a5fa" strokeWidth={4} fillOpacity={1} fill="url(#colorOcc)" />
                       </AreaChart>
                    </ResponsiveContainer>
                 </div>
              </div>

              <div className="bg-white p-12 rounded-[48px] border border-slate-200 shadow-sm flex flex-col justify-between space-y-12">
                 <div>
                    <h4 className="text-xl font-bold text-slate-900 mb-10 flex items-center gap-3"><PieIcon size={24} className="text-sharia" /> Performa per Tipe Kamar</h4>
                    <div className="h-[300px]">
                       <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                             <Pie data={revenueByRoomType} innerRadius={70} outerRadius={110} paddingAngle={8} dataKey="value">
                                {revenueByRoomType.map((entry, index) => <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />)}
                             </Pie>
                             <Tooltip />
                             <Legend verticalAlign="bottom" align="center" iconType="circle" />
                          </PieChart>
                       </ResponsiveContainer>
                    </div>
                 </div>
                 <div className="space-y-6 pt-10 border-t border-slate-100">
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Unit Terlaris</p>
                    <div className="flex items-center justify-between">
                       <span className="font-bold text-slate-800 text-lg">Deluxe Family</span>
                       <span className="text-emerald-600 font-black text-xl">42%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                       <div className="bg-emerald-600 h-full w-[42%] transition-all duration-1000"></div>
                    </div>
                 </div>
              </div>
            </div>
          )}

          {/* VIEW: REVENUE ANALYSIS */}
          {activeTab === 'revenue' && (
             <div className="space-y-12 animate-in fade-in duration-500">
                <div className="grid lg:grid-cols-2 gap-12">
                   <div className="bg-white p-12 rounded-[48px] border border-slate-200 shadow-sm space-y-10">
                      <h4 className="text-2xl font-bold text-slate-900">Analisis Pendapatan Kumulatif</h4>
                      <div className="h-[350px]">
                         <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={trendData}>
                               <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                               <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                               <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                               <Tooltip cursor={{fill: 'rgba(6,78,59,0.03)'}} />
                               <Bar dataKey="revenue" fill="#064e3b" radius={[15, 15, 0, 0]} />
                            </BarChart>
                         </ResponsiveContainer>
                      </div>
                   </div>

                   <div className="bg-emerald-950 text-white p-12 rounded-[48px] shadow-2xl flex flex-col justify-between relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-12 opacity-5 scale-150 rotate-12 group-hover:rotate-45 transition-transform duration-1000"><DollarSign size={200} /></div>
                      <div className="space-y-8 relative z-10">
                         <div className="w-16 h-16 bg-white/10 text-emerald-400 rounded-3xl flex items-center justify-center shadow-lg"><Briefcase size={32} /></div>
                         <h4 className="text-3xl font-bold leading-tight">Proyeksi Pendapatan Akhir Tahun</h4>
                         <p className="text-emerald-100/60 text-lg leading-relaxed">Berdasarkan tren pertumbuhan saat ini (+{stats.growth}%), Homestay Hilal diproyeksikan mencapai target tahunan lebih cepat 2 bulan.</p>
                      </div>
                      <div className="pt-12 relative z-10">
                         <h3 className="text-6xl font-black text-white tracking-tighter">Rp 520<span className="text-2xl text-emerald-400 italic">.8JT</span></h3>
                         <button className="mt-10 flex items-center gap-3 bg-white/10 border border-white/20 px-8 py-4 rounded-2xl font-bold text-sm hover:bg-white/20 transition-all">Lihat Valuasi Lengkap <ArrowRight size={20} /></button>
                      </div>
                   </div>
                </div>

                <div className="bg-white rounded-[48px] border border-slate-200 shadow-sm overflow-hidden">
                   <div className="p-10 border-b border-slate-100 flex justify-between items-center">
                      <h4 className="text-xl font-bold text-slate-900">Histori Transaksi Terakhir</h4>
                      <button className="text-sharia font-bold text-sm hover:underline">Download CSV</button>
                   </div>
                   <div className="overflow-x-auto">
                      <table className="w-full text-left">
                         <thead className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
                            <tr>
                               <th className="px-10 py-6">Tanggal</th>
                               <th className="px-10 py-6">Unit Kamar</th>
                               <th className="px-10 py-6">Nama Tamu</th>
                               <th className="px-10 py-6">Status Pembayaran</th>
                               <th className="px-10 py-6 text-right">Nilai Transaksi</th>
                            </tr>
                         </thead>
                         <tbody className="divide-y divide-slate-100">
                            {bookings.slice(0, 5).map((b, i) => (
                              <tr key={i} className="hover:bg-slate-50/50 transition-colors group">
                                 <td className="px-10 py-6 text-sm font-bold text-slate-500">{b.date}</td>
                                 <td className="px-10 py-6 text-sm font-bold text-sharia">{b.roomName}</td>
                                 <td className="px-10 py-6 text-sm font-bold text-slate-900">{b.guestName}</td>
                                 <td className="px-10 py-6">
                                    <span className="px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-black uppercase tracking-widest border border-emerald-100">Paid In Full</span>
                                 </td>
                                 <td className="px-10 py-6 text-right text-sm font-black text-slate-900">Rp {b.totalPrice.toLocaleString('id-ID')}</td>
                              </tr>
                            ))}
                         </tbody>
                      </table>
                   </div>
                </div>
             </div>
          )}

          {/* VIEW: OCCUPANCY TREN */}
          {activeTab === 'occupancy' && (
             <div className="space-y-12 animate-in fade-in duration-500">
                <div className="grid lg:grid-cols-3 gap-12">
                   <div className="lg:col-span-2 bg-white p-12 rounded-[48px] border border-slate-200 shadow-sm space-y-12">
                      <div className="flex justify-between items-center">
                         <h4 className="text-2xl font-bold text-slate-900">Pergerakan Trafik Tamu</h4>
                         <div className="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest">Live Flow Tracking</div>
                      </div>
                      <div className="h-[350px]">
                         <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={trendData}>
                               <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                               <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                               <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                               <Tooltip />
                               <Line type="monotone" dataKey="guests" stroke="#60a5fa" strokeWidth={5} dot={{fill: '#60a5fa', strokeWidth: 3, r: 6}} activeDot={{r: 8, strokeWidth: 0}} />
                            </LineChart>
                         </ResponsiveContainer>
                      </div>
                   </div>

                   <div className="bg-white p-12 rounded-[48px] border border-slate-200 shadow-sm flex flex-col justify-between">
                      <div className="space-y-6">
                         <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center shadow-inner"><Users size={32} /></div>
                         <h4 className="text-2xl font-bold text-slate-900 leading-tight">Analisis Kapasitas Tersedia</h4>
                         <p className="text-slate-500 text-sm leading-relaxed">Okupansi rata-rata mencapai titik puncak pada akhir pekan. Disarankan untuk memaksimalkan promosi di hari kerja (Senin-Kamis).</p>
                      </div>
                      <div className="space-y-6 pt-10">
                         <div className="flex justify-between items-end">
                            <span className="text-[10px] font-black uppercase text-slate-400">Status Live</span>
                            <span className="text-4xl font-black text-sharia">{stats.occupiedCount}<span className="text-xl text-slate-300">/10</span></span>
                         </div>
                         <div className="grid grid-cols-5 gap-2">
                            {Array.from({length: 10}).map((_, i) => (
                              <div key={i} className={`h-3 rounded-full ${i < stats.occupiedCount ? 'bg-sharia' : 'bg-slate-100'}`}></div>
                            ))}
                         </div>
                         <p className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest italic">Update Terakhir: 1 Menit Lalu</p>
                      </div>
                   </div>
                </div>

                <div className="bg-white p-12 rounded-[48px] border border-slate-200 shadow-sm space-y-12">
                   <div className="flex justify-between items-center">
                      <h4 className="text-xl font-bold text-slate-900">Kalender Okupansi Bulanan</h4>
                      <div className="flex gap-4">
                         <div className="flex items-center gap-2"><div className="w-3 h-3 bg-red-100 border border-red-200 rounded"></div> <span className="text-[10px] font-bold text-slate-400">Rendah</span></div>
                         <div className="flex items-center gap-2"><div className="w-3 h-3 bg-emerald-300 border border-emerald-400 rounded"></div> <span className="text-[10px] font-bold text-slate-400">Medium</span></div>
                         <div className="flex items-center gap-2"><div className="w-3 h-3 bg-emerald-700 border border-emerald-900 rounded"></div> <span className="text-[10px] font-bold text-slate-400">Padat</span></div>
                      </div>
                   </div>
                   <div className="grid grid-cols-7 gap-4">
                      {Array.from({length: 28}).map((_, i) => {
                         const occ = Math.floor(Math.random() * 100);
                         const color = occ > 75 ? 'bg-emerald-700' : occ > 35 ? 'bg-emerald-300' : 'bg-red-100';
                         return (
                           <div key={i} className={`h-28 rounded-3xl ${color} flex flex-col items-center justify-center shadow-sm border border-black/5 hover:scale-110 transition-transform cursor-pointer group`}>
                              <span className={`text-[10px] font-black ${occ > 75 ? 'text-white/50' : 'text-slate-400'}`}>{i + 1} Mei</span>
                              <span className={`text-xl font-black ${occ > 75 ? 'text-white' : 'text-slate-800'}`}>{occ}%</span>
                           </div>
                         );
                      })}
                   </div>
                </div>
             </div>
          )}

          {/* VIEW: REPORTS */}
          {activeTab === 'reports' && (
             <div className="grid lg:grid-cols-4 gap-12 animate-in fade-in duration-500">
                <div className="lg:col-span-3 bg-white p-12 rounded-[48px] border border-slate-200 shadow-sm space-y-12">
                   <div className="flex justify-between items-center">
                      <h4 className="text-2xl font-bold text-slate-900">Arsip Dokumentasi Finansial</h4>
                      <div className="flex gap-4">
                         <button className="p-3 bg-slate-100 rounded-2xl text-slate-400 hover:text-sharia transition-all"><Filter size={20} /></button>
                         <button className="p-3 bg-slate-100 rounded-2xl text-slate-400 hover:text-sharia transition-all"><Printer size={20} /></button>
                      </div>
                   </div>
                   <div className="space-y-6">
                      {['Mei 2024 (Berjalan)', 'April 2024', 'Maret 2024', 'Februari 2024', 'Januari 2024'].map((item, i) => (
                         <div key={i} className="flex items-center justify-between p-8 bg-slate-50 rounded-[32px] border border-slate-100 hover:border-emerald-200 hover:bg-white hover:shadow-xl transition-all group">
                            <div className="flex items-center gap-8">
                               <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-slate-300 group-hover:text-sharia shadow-sm transition-all"><FileText size={32} /></div>
                               <div>
                                  <p className="font-bold text-slate-900 text-xl">Laporan Strategis Properti {item}</p>
                                  <p className="text-xs text-slate-400 font-medium">Lengkap dengan analisis ROI, Biaya Operasional, dan Laba Bersih.</p>
                               </div>
                            </div>
                            <button className="flex items-center gap-3 bg-sharia text-white px-8 py-4 rounded-2xl font-bold text-sm shadow-xl shadow-emerald-950/20 active:scale-95 transition-all">
                               <Download size={20} /> Export PDF
                            </button>
                         </div>
                      ))}
                   </div>
                </div>
                
                <div className="space-y-10">
                   <div className="bg-emerald-950 text-white p-10 rounded-[48px] shadow-2xl space-y-8">
                      <h5 className="text-xl font-bold">Kustomisasi Laporan</h5>
                      <div className="space-y-6">
                         <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-emerald-500">Periode Awal</label>
                            <input type="date" className="w-full bg-white/10 border border-white/20 rounded-2xl px-6 py-4 text-sm font-bold outline-none focus:ring-2 focus:ring-emerald-400 transition-all" />
                         </div>
                         <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-emerald-500">Periode Akhir</label>
                            <input type="date" className="w-full bg-white/10 border border-white/20 rounded-2xl px-6 py-4 text-sm font-bold outline-none focus:ring-2 focus:ring-emerald-400 transition-all" />
                         </div>
                         <button 
                            onClick={handleExport}
                            disabled={isExporting}
                            className="w-full bg-emerald-500 text-white py-5 rounded-[24px] font-bold shadow-xl shadow-emerald-400/20 flex items-center justify-center gap-3 mt-6 hover:bg-emerald-400 active:scale-95 transition-all disabled:opacity-50"
                         >
                            {isExporting ? <RefreshCw className="animate-spin" size={20} /> : <Download size={20} />} Generate Strategis
                         </button>
                      </div>
                   </div>

                   <div className="bg-white p-10 rounded-[48px] border border-slate-200 shadow-sm space-y-4">
                      <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center shadow-inner"><Info size={28} /></div>
                      <h4 className="font-bold text-slate-900">Audit Compliance</h4>
                      <p className="text-xs text-slate-500 leading-relaxed">Seluruh laporan yang dihasilkan telah memenuhi standar pelaporan keuangan digital dan siap untuk keperluan perpajakan atau audit eksternal.</p>
                   </div>
                </div>
             </div>
          )}

          {/* VIEW: INSIGHTS */}
          {activeTab === 'insights' && (
             <div className="space-y-12 animate-in fade-in duration-500">
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                   <div className="bg-white p-12 rounded-[48px] border border-slate-200 shadow-sm space-y-8 group hover:shadow-2xl transition-all">
                      <div className="w-16 h-16 bg-emerald-50 text-sharia rounded-3xl flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform"><TrendingUp size={32} /></div>
                      <h4 className="text-2xl font-bold text-slate-900">Optimalisasi Harga Akhir Pekan</h4>
                      <p className="text-slate-500 leading-relaxed">Okupansi Sabtu-Minggu selalu mencapai 100%. Anda disarankan menerapkan *Dynamic Pricing* dengan kenaikan <b>12%</b> pada akhir pekan untuk meningkatkan Laba Bersih.</p>
                      <div className="p-6 bg-emerald-50 rounded-3xl flex items-center justify-between text-sharia">
                         <span className="text-xs font-bold uppercase tracking-widest">Estimasi Kenaikan:</span>
                         <span className="font-black text-xl">+ Rp 2.4 JT / bln</span>
                      </div>
                   </div>

                   <div className="bg-white p-12 rounded-[48px] border border-slate-200 shadow-sm space-y-8 group hover:shadow-2xl transition-all">
                      <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform"><Users size={32} /></div>
                      <h4 className="text-2xl font-bold text-slate-900">Strategi Retensi Tamu</h4>
                      <p className="text-slate-500 leading-relaxed">Terdapat 15% tamu yang melakukan kunjungan berulang. Peluncuran *Hilal Loyalty Card* dapat meningkatkan frekuensi menginap tamu hingga 2x lipat per tahun.</p>
                      <button className="w-full py-5 text-sharia font-black border-2 border-emerald-100 rounded-2xl hover:bg-emerald-50 transition-all uppercase tracking-widest text-xs">Aktifkan Program Loyalitas</button>
                   </div>

                   <div className="bg-white p-12 rounded-[48px] border border-slate-200 shadow-sm space-y-8 group hover:shadow-2xl transition-all">
                      <div className="w-16 h-16 bg-orange-50 text-orange-600 rounded-3xl flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform"><AlertCircle size={32} /></div>
                      <h4 className="text-2xl font-bold text-slate-900">Analisis Biaya Operasional</h4>
                      <p className="text-slate-500 leading-relaxed">Biaya pemeliharaan AC meningkat 15% bulan ini. Disarankan beralih ke kontrak servis berkala tahunan untuk penghematan jangka panjang sebesar 20%.</p>
                      <div className="flex items-center gap-3 text-red-500 font-bold text-xs uppercase tracking-widest bg-red-50 p-4 rounded-2xl">
                         <TrendingDown size={18} /> High Maintenance Alert
                      </div>
                   </div>
                </div>

                <div className="bg-emerald-950 text-white p-16 rounded-[64px] shadow-2xl relative overflow-hidden flex flex-col md:flex-row gap-12 items-center">
                   <div className="absolute top-0 left-0 p-20 opacity-5 scale-150 -translate-x-1/2 -translate-y-1/2"><BarIcon size={300} /></div>
                   <div className="flex-1 space-y-6 relative z-10">
                      <h3 className="text-4xl md:text-5xl font-serif font-bold italic text-emerald-400 leading-tight">Membangun Masa Depan Hilal Syariah</h3>
                      <p className="text-emerald-100/60 text-lg leading-relaxed max-w-2xl">Seluruh wawasan yang ditampilkan adalah hasil pemrosesan data historis yang dioptimasi untuk membantu Anda mengambil keputusan strategis yang tepat dan menguntungkan.</p>
                   </div>
                   <div className="shrink-0 relative z-10">
                      <button className="bg-emerald-500 text-white px-12 py-6 rounded-[32px] font-black text-lg shadow-2xl shadow-emerald-400/20 hover:bg-emerald-400 transition-all active:scale-95 flex items-center gap-4">
                         Buka Laporan Strategis <ChevronRight size={24} />
                      </button>
                   </div>
                </div>
             </div>
          )}

        </main>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 8px; height: 8px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(6, 78, 59, 0.1); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(6, 78, 59, 0.2); }
        .no-scrollbar::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
};

export default OwnerDashboard;
