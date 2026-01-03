
import React, { useState, useMemo } from 'react';
import { User, SystemLog, UserRole, AppNotification } from '../../types';
import { 
  Settings, Shield, Activity, Users, Database, LogOut, 
  Search, Bell, Menu, LayoutGrid, Check, X, Trash2, 
  ShieldCheck, RefreshCw, Download, Save, ToggleLeft, ToggleRight,
  AlertCircle, History, FileText, UserPlus, Edit, Eye, Filter,
  Layers, Palette, Globe, Lock, Cpu, HardDrive, Zap, Server, 
  ShieldAlert, Key, Terminal, CloudUpload, MousePointer2,
  ArrowRight, ChevronRight, Info, Send
} from 'lucide-react';

interface OperatorProps {
  user: User;
  onLogout: () => void;
  notifications: AppNotification[];
  onMarkAsRead: (id: string) => void;
  onAddNotification: (notif: Omit<AppNotification, 'id' | 'timestamp' | 'isRead'>) => void;
}

type TabType = 'overview' | 'users' | 'security' | 'database' | 'logs' | 'uiux';

const OperatorDashboard: React.FC<OperatorProps> = ({ 
  user, 
  onLogout, 
  notifications, 
  onMarkAsRead,
  onAddNotification 
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);
  
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [logFilter, setLogFilter] = useState<string>('all');
  const [showNotifications, setShowNotifications] = useState(false);
  const [isBroadcastOpen, setIsBroadcastOpen] = useState(false);

  // --- MOCK DATA & STATE ---
  const [users, setUsers] = useState<User[]>([
    { id: '1', username: 'operator_hilal', name: 'System Operator', role: UserRole.OPERATOR },
    { id: '2', username: 'owner_hilal', name: 'Pemilik Hilal', role: UserRole.OWNER },
    { id: '3', username: 'admin_hilal', name: 'Resepsionis Utama', role: UserRole.ADMIN },
    { id: '4', username: 'guest_hilal', name: 'Tamu Terhormat', role: UserRole.GUEST },
  ]);

  const [settings, setSettings] = useState({
    maintenanceMode: false,
    registrationOpen: true,
    aiChatEnabled: true,
    bookingOnline: true,
    autoBackup: true,
    siteTitle: 'Homestay Hilal Syariah',
    primaryColor: '#064e3b',
    maxUploadSize: 5,
    sessionTimeout: 60,
    twoFactorAuth: false
  });

  const [logs, setLogs] = useState<SystemLog[]>([
    { id: '1', timestamp: '2024-05-21 14:24', action: 'Update Konfigurasi UI', user: 'operator_hilal', severity: 'info' },
    { id: '2', timestamp: '2024-05-21 12:15', action: 'Pembaruan Harga Kamar Deluxe', user: 'owner_hilal', severity: 'warning' },
    { id: '3', timestamp: '2024-05-20 23:50', action: 'Backup Database Otomatis', user: 'System', severity: 'info' },
    { id: '4', timestamp: '2024-05-20 18:30', action: 'Gagal Login 3x', user: 'unknown_ip_231', severity: 'error' },
  ]);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const addLog = (action: string, severity: SystemLog['severity'] = 'info') => {
    const newLog: SystemLog = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleString('id-ID'),
      action,
      user: user.username,
      severity
    };
    setLogs(prev => [newLog, ...prev]);
  };

  const unreadCount = useMemo(() => notifications.filter(n => !n.isRead).length, [notifications]);

  // --- ACTIONS ---
  const toggleSetting = (key: keyof typeof settings) => {
    if (typeof settings[key] === 'boolean') {
      const newVal = !settings[key];
      setSettings(prev => ({ ...prev, [key]: newVal }));
      // FIX: Explicitly convert potential symbol key to string for template literal compatibility
      addLog(`Mengubah pengaturan ${String(key)} menjadi ${newVal ? 'AKTIF' : 'NON-AKTIF'}`, 'warning');
      // FIX: Explicitly convert potential symbol key to string for toast message
      showToast(`Pengaturan ${String(key)} berhasil diperbarui.`);
      
      // Global Notification if Maintenance
      if (key === 'maintenanceMode') {
        onAddNotification({
          userId: 'all',
          title: newVal ? 'System Maintenance Active' : 'System Online',
          message: newVal ? 'Situs akan segera masuk ke mode pemeliharaan.' : 'Situs sudah dapat diakses kembali oleh publik.',
          type: newVal ? 'warning' : 'success'
        });
      }
    }
  };

  const handleUserSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const userData = {
      name: formData.get('name') as string,
      username: formData.get('username') as string,
      role: formData.get('role') as UserRole,
    };

    if (editingUser) {
      setUsers(prev => prev.map(u => u.id === editingUser.id ? { ...u, ...userData } : u));
      addLog(`Memperbarui data pengguna: ${userData.username}`, 'info');
      showToast("Data pengguna berhasil diperbarui.");
    } else {
      const newUser = { ...userData, id: Math.random().toString(36).substr(2, 9) };
      setUsers(prev => [...prev, newUser]);
      addLog(`Menambah pengguna baru: ${userData.username}`, 'info');
      showToast("Pengguna baru berhasil ditambahkan.");
    }
    setEditingUser(null);
    setIsAddingUser(false);
  };

  const deleteUser = (id: string) => {
    if (id === user.id) return showToast("Anda tidak bisa menghapus akun sendiri!", "error");
    const userToDelete = users.find(u => u.id === id);
    setUsers(prev => prev.filter(u => u.id !== id));
    addLog(`Menghapus pengguna: ${userToDelete?.username}`, 'error');
    showToast(`Pengguna berhasil dihapus.`);
  };

  const runBackup = () => {
    showToast("Memulai proses backup database...", "info");
    setTimeout(() => {
      addLog("Manual Backup Database Berhasil", "info");
      showToast("Backup database berhasil disimpan.", "success");
    }, 2000);
  };

  const clearCache = () => {
    showToast("Membersihkan cache sistem...", "info");
    setTimeout(() => {
      addLog("System Cache Cleared", "warning");
      showToast("Cache berhasil dibersihkan.");
    }, 1500);
  };

  const handleBroadcast = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const title = formData.get('title') as string;
    const message = formData.get('message') as string;
    const type = formData.get('type') as any;

    onAddNotification({
      userId: 'all',
      title,
      message,
      type
    });

    addLog(`Broadcast Notification: ${title}`, 'info');
    showToast("Pesan broadcast berhasil dikirim ke seluruh pengguna.");
    setIsBroadcastOpen(false);
  };

  // --- FILTERS ---
  const filteredLogs = useMemo(() => {
    return logs.filter(l => {
      const matchesSearch = l.action.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          l.user.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilter = logFilter === 'all' || l.severity === logFilter;
      return matchesSearch && matchesFilter;
    });
  }, [logs, searchQuery, logFilter]);

  const filteredUsers = useMemo(() => {
    return users.filter(u => 
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      u.username.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [users, searchQuery]);

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[100] animate-in slide-in-from-top duration-300">
          <div className={`${
            toast.type === 'success' ? 'bg-emerald-900 border-emerald-500 shadow-emerald-900/40' : 
            toast.type === 'error' ? 'bg-red-900 border-red-500 shadow-red-900/40' : 'bg-blue-900 border-blue-500 shadow-blue-900/40'
          } text-white px-8 py-4 rounded-[24px] shadow-2xl flex items-center gap-4 border backdrop-blur-md`}>
            {toast.type === 'success' ? <Check size={20} /> : toast.type === 'error' ? <AlertCircle size={20} /> : <RefreshCw size={20} className="animate-spin" />}
            <p className="font-bold text-sm tracking-tight">{toast.message}</p>
          </div>
        </div>
      )}

      {/* Notification Drawer */}
      {showNotifications && (
        <div className="fixed inset-0 z-[200] flex justify-end">
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm animate-in fade-in" onClick={() => setShowNotifications(false)}></div>
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-500">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h4 className="text-2xl font-bold text-slate-900">System Feed</h4>
                <p className="text-xs text-slate-400 font-medium">Monitoring {unreadCount} pesan sistem baru.</p>
              </div>
              <button onClick={() => setShowNotifications(false)} className="p-3 hover:bg-slate-100 rounded-2xl transition-all text-slate-400"><X size={24} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar bg-slate-50/30">
              {notifications.length > 0 ? notifications.map(n => (
                <div 
                  key={n.id} 
                  className={`p-6 rounded-[28px] border transition-all cursor-pointer group hover:shadow-lg ${n.isRead ? 'bg-white opacity-60' : 'bg-white border-emerald-500/20 shadow-sm border-l-4 border-l-emerald-500'}`} 
                  onClick={() => onMarkAsRead(n.id)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <p className={`font-bold text-sm ${n.isRead ? 'text-slate-500' : 'text-emerald-900'}`}>{n.title}</p>
                    <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest shrink-0">{n.timestamp.split(',')[0]}</span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">{n.message}</p>
                  {!n.isRead && <div className="mt-3 flex justify-end"><span className="text-[10px] font-bold text-emerald-600">Mark as Logged</span></div>}
                </div>
              )) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
                  <Bell size={64} className="opacity-10" />
                  <p className="italic text-sm">Sistem dalam keadaan idle.</p>
                </div>
              )}
            </div>
            <div className="p-8 border-t border-slate-100">
              <button onClick={() => setIsBroadcastOpen(true)} className="w-full py-4 bg-emerald-950 text-white rounded-2xl font-bold shadow-lg flex items-center justify-center gap-2 hover:bg-emerald-900">
                <Send size={18} /> Global System Broadcast
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Broadcast Modal */}
      {isBroadcastOpen && (
        <div className="fixed inset-0 z-[250] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setIsBroadcastOpen(false)}></div>
          <form onSubmit={handleBroadcast} className="relative bg-white w-full max-w-md rounded-[32px] p-8 shadow-2xl animate-in zoom-in-95">
            <h3 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2"><Globe size={24} className="text-emerald-500" /> System Broadcast</h3>
            <div className="space-y-4 mb-8">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Judul Pengumuman</label>
                <input name="title" type="text" required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-sharia" placeholder="Contoh: Pemeliharaan Sistem" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Urgency Level</label>
                <select name="type" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-sharia font-bold">
                  <option value="info">Informasi (Biru)</option>
                  <option value="success">Normal (Hijau)</option>
                  <option value="warning">Penting (Oranye)</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Isi Pesan Publik</label>
                <textarea name="message" required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-sharia min-h-[100px]" placeholder="Pesan ini akan dilihat oleh seluruh pengguna aktif..."></textarea>
              </div>
            </div>
            <div className="flex gap-4">
              <button type="button" onClick={() => setIsBroadcastOpen(false)} className="flex-1 py-4 bg-slate-100 rounded-2xl font-bold text-slate-600">Batal</button>
              <button type="submit" className="flex-1 py-4 bg-emerald-950 text-white rounded-2xl font-bold shadow-lg">Kirim Broadcast</button>
            </div>
          </form>
        </div>
      )}

      {/* Sidebar Navigation */}
      <aside className="w-80 bg-emerald-950 text-white flex flex-col p-8 shadow-2xl z-30 overflow-y-auto no-scrollbar">
        <div className="flex items-center gap-4 mb-12">
          <div className="w-14 h-14 bg-emerald-500 rounded-3xl flex items-center justify-center text-white font-black text-2xl shadow-lg border border-emerald-400/20">H</div>
          <div>
            <h2 className="font-bold text-lg leading-tight tracking-tight uppercase">Control Center</h2>
            <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-[0.2em] mt-1">Super Operator</p>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          {[
            { id: 'overview', label: 'Dashboard Utama', icon: <LayoutGrid size={22} /> },
            { id: 'users', label: 'Manajemen Akun', icon: <Users size={22} /> },
            { id: 'security', label: 'Keamanan & Akses', icon: <Shield size={22} /> },
            { id: 'database', label: 'Basis Data & Aset', icon: <Database size={22} /> },
            { id: 'uiux', label: 'UI/UX Customizer', icon: <Palette size={22} /> },
            { id: 'logs', label: 'System Audit Log', icon: <Terminal size={22} /> },
          ].map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`w-full flex items-center gap-5 p-5 rounded-[24px] font-bold transition-all ${activeTab === tab.id ? 'bg-emerald-500 text-white shadow-xl shadow-emerald-900/20' : 'text-emerald-100/40 hover:text-white hover:bg-white/5'}`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </nav>

        <div className="pt-8 border-t border-white/10 space-y-6">
           <div className="p-5 bg-white/5 rounded-[28px] flex items-center gap-4 border border-white/10">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500 flex items-center justify-center font-bold text-lg shadow-inner">OP</div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm truncate">{user.name}</p>
                <div className="flex items-center gap-2 mt-1">
                   <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                   <span className="text-[9px] text-emerald-400 font-black uppercase tracking-widest">Administrator</span>
                </div>
              </div>
           </div>
           <button onClick={onLogout} className="w-full flex items-center justify-center gap-3 py-5 text-emerald-100/30 font-bold hover:text-red-400 transition-colors uppercase text-xs tracking-widest border border-white/5 rounded-[24px]">
            <LogOut size={18} /> Keluar Panel
          </button>
        </div>
      </aside>

      {/* Main Content View */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header Strip */}
        <header className="h-24 bg-white/80 backdrop-blur-md border-b border-slate-200 px-12 flex items-center justify-between z-20 sticky top-0">
          <div className="flex items-center gap-6 bg-slate-100 px-8 py-4 rounded-[24px] w-[500px] focus-within:ring-4 focus-within:ring-sharia/10 transition-all border border-transparent focus-within:border-sharia/20 group">
            <Search className="text-slate-400 group-focus-within:text-sharia transition-colors" size={22} />
            <input 
              type="text" 
              placeholder={`Cari di ${activeTab}...`} 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none outline-none text-sm w-full font-bold text-slate-800" 
            />
          </div>
          <div className="flex items-center gap-8">
            <div className="hidden lg:flex flex-col items-end">
               <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Status Server</p>
               <div className="flex items-center gap-2 mt-1">
                 <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></div>
                 <span className="text-xs font-bold text-slate-600">Meulaboh-Node-01 (Online)</span>
               </div>
            </div>
            <button 
              onClick={() => setShowNotifications(true)}
              className="relative p-4 bg-white border border-slate-200 text-slate-400 rounded-[24px] hover:text-sharia hover:border-sharia/30 transition-all shadow-sm group"
            >
              <Bell size={26} className="group-hover:rotate-12 transition-transform" />
              {unreadCount > 0 && (
                <span className="absolute top-4 right-4 w-5 h-5 bg-red-500 rounded-full border-4 border-white flex items-center justify-center text-[8px] font-black text-white">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-12 space-y-12 bg-slate-50/30 custom-scrollbar">
          
          {/* TAB: OVERVIEW */}
          {activeTab === 'overview' && (
             <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="grid md:grid-cols-4 gap-8">
                  {[
                    { label: 'Beban CPU', value: '14.2%', icon: <Cpu />, color: 'blue', trend: '-2%' },
                    { label: 'Penyimpanan', value: '1.4 / 5 GB', icon: <HardDrive />, color: 'emerald', trend: 'OK' },
                    { label: 'Sesi Aktif', value: '38 Tamu', icon: <Users />, color: 'purple', trend: '+5' },
                    { label: 'Latensi API', value: '24ms', icon: <Zap />, color: 'orange', trend: 'Fast' },
                  ].map((stat, i) => (
                    <div key={i} className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all group">
                      <div className={`w-16 h-16 bg-slate-50 text-slate-600 rounded-3xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-inner`}>{stat.icon}</div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">{stat.label}</p>
                      <h4 className="text-4xl font-bold text-slate-900">{stat.value}</h4>
                      <p className="text-xs font-bold text-emerald-600 mt-4 flex items-center gap-1.5"><ArrowRight size={14} className="-rotate-45" /> {stat.trend} Sejak 1 jam terakhir</p>
                    </div>
                  ))}
                </div>

                <div className="grid lg:grid-cols-3 gap-10">
                   <div className="lg:col-span-2 bg-white p-12 rounded-[48px] border border-slate-200 shadow-sm space-y-8">
                      <div className="flex justify-between items-center">
                         <h4 className="text-2xl font-bold text-slate-900 flex items-center gap-3"><Activity size={24} className="text-sharia" /> Aktivitas Sistem Real-time</h4>
                         <span className="px-4 py-2 bg-emerald-50 text-sharia text-[10px] font-black uppercase tracking-widest rounded-xl">Live Syncing</span>
                      </div>
                      <div className="h-[300px] flex items-end gap-3 pt-10">
                         {Array.from({length: 24}).map((_, i) => (
                           <div key={i} className="flex-1 bg-slate-100 rounded-full relative group cursor-pointer overflow-hidden">
                              <div className="bg-sharia absolute bottom-0 left-0 right-0 rounded-full group-hover:bg-emerald-400 transition-all" style={{height: `${Math.random() * 80 + 20}%`}}></div>
                              <div className="absolute top-0 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity -translate-y-full bg-slate-900 text-white text-[8px] font-bold p-1 rounded mb-1">Load {Math.floor(Math.random() * 100)}%</div>
                           </div>
                         ))}
                      </div>
                      <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] pt-4 border-t border-slate-50">
                         <span>00:00</span>
                         <span>06:00</span>
                         <span>12:00</span>
                         <span>18:00</span>
                         <span>Sekarang</span>
                      </div>
                   </div>

                   <div className="bg-emerald-950 text-white p-12 rounded-[48px] shadow-2xl space-y-8 relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:scale-125 transition-transform"><Server size={180} /></div>
                      <h4 className="text-2xl font-bold relative z-10">Kesehatan Server</h4>
                      <div className="space-y-6 relative z-10">
                         {[
                           { name: 'Database Engine', status: 'Healthy', val: 98 },
                           { name: 'Media Storage', status: 'Good', val: 72 },
                           { name: 'AI Asisten API', status: 'Healthy', val: 100 },
                           { name: 'Email SMTP', status: 'Stable', val: 85 },
                         ].map((srv, i) => (
                           <div key={i} className="space-y-2">
                              <div className="flex justify-between text-xs font-bold uppercase tracking-widest">
                                 <span className="text-emerald-400">{srv.name}</span>
                                 <span>{srv.status}</span>
                              </div>
                              <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                                 <div className="bg-emerald-500 h-full" style={{width: `${srv.val}%`}}></div>
                              </div>
                           </div>
                         ))}
                      </div>
                      <button className="w-full py-4 bg-white/10 border border-white/20 rounded-[24px] font-bold text-sm hover:bg-white/20 transition-all relative z-10">Buka System Monitor</button>
                   </div>
                </div>
             </div>
          )}

          {/* TAB: USERS */}
          {activeTab === 'users' && (
             <div className="space-y-12 animate-in fade-in duration-500">
                <div className="flex flex-col md:flex-row justify-between items-center gap-8">
                   <div className="space-y-1">
                      <h4 className="text-3xl font-bold text-slate-900">Manajemen Pengguna</h4>
                      <p className="text-slate-500 font-medium">Kelola akses dan hak istimewa akun di seluruh sistem.</p>
                   </div>
                   <button onClick={() => setIsAddingUser(true)} className="bg-sharia text-white px-10 py-5 rounded-[24px] font-bold shadow-xl shadow-emerald-950/20 flex items-center gap-3 hover:opacity-95 transition-all active:scale-95">
                      <UserPlus size={22} /> Tambah Akun Baru
                   </button>
                </div>

                <div className="bg-white rounded-[48px] border border-slate-200 shadow-sm overflow-hidden">
                   <table className="w-full text-left border-collapse">
                      <thead className="bg-slate-50 border-b border-slate-100">
                         <tr>
                            <th className="px-10 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Nama Pengguna</th>
                            <th className="px-10 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Username / ID</th>
                            <th className="px-10 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Level Akses</th>
                            <th className="px-10 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 text-right">Tindakan</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                         {filteredUsers.map(u => (
                           <tr key={u.id} className="hover:bg-slate-50/50 transition-colors group">
                              <td className="px-10 py-8">
                                 <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center font-bold text-sharia text-xl shadow-inner">{u.name.charAt(0)}</div>
                                    <p className="font-bold text-slate-800 text-lg">{u.name}</p>
                                 </div>
                              </td>
                              <td className="px-10 py-8">
                                 <p className="font-mono text-xs font-bold text-slate-400">@{u.username}</p>
                                 <p className="text-[10px] text-slate-300 mt-1 uppercase font-black">UID: {u.id}</p>
                              </td>
                              <td className="px-10 py-8">
                                 <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border ${
                                   u.role === UserRole.OPERATOR ? 'bg-red-50 text-red-600 border-red-100' :
                                   u.role === UserRole.OWNER ? 'bg-purple-50 text-purple-600 border-purple-100' :
                                   u.role === UserRole.ADMIN ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-blue-50 text-blue-600 border-blue-100'
                                 }`}>
                                    {u.role}
                                 </span>
                              </td>
                              <td className="px-10 py-8 text-right">
                                 <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => setEditingUser(u)} className="p-3 bg-white border border-slate-200 text-slate-400 hover:text-sharia hover:border-sharia/20 rounded-xl transition-all"><Edit size={18} /></button>
                                    <button onClick={() => deleteUser(u.id)} className="p-3 bg-white border border-slate-200 text-slate-400 hover:text-red-500 hover:border-red-500/20 rounded-xl transition-all"><Trash2 size={18} /></button>
                                 </div>
                              </td>
                           </tr>
                         ))}
                      </tbody>
                   </table>
                </div>
             </div>
          )}

          {/* TAB: SECURITY */}
          {activeTab === 'security' && (
             <div className="grid lg:grid-cols-2 gap-10 animate-in fade-in duration-500">
                <div className="bg-white p-12 rounded-[48px] border border-slate-200 shadow-sm space-y-12">
                   <div className="border-b border-slate-100 pb-8">
                      <h4 className="text-2xl font-bold text-slate-900 flex items-center gap-3"><ShieldCheck size={26} className="text-sharia" /> Kebijakan Akses & Autentikasi</h4>
                      <p className="text-sm text-slate-500 mt-2">Kontrol keamanan global untuk seluruh infrastruktur situs.</p>
                   </div>
                   <div className="space-y-10">
                      {[
                        { id: 'maintenanceMode', label: 'Mode Pemeliharaan (Maintenance)', desc: 'Menutup akses publik and hanya mengizinkan Operator masuk.', icon: <Settings /> },
                        { id: 'registrationOpen', label: 'Pendaftaran Tamu Terbuka', desc: 'Mengizinkan pengguna baru untuk membuat akun Tamu.', icon: <UserPlus /> },
                        { id: 'twoFactorAuth', label: 'Wajibkan 2FA untuk Admin', desc: 'Semua admin wajib menggunakan verifikasi 2 langkah.', icon: <Lock /> },
                        { id: 'aiChatEnabled', label: 'Aktifkan Asisten AI (Gemini)', desc: 'Layanan chatbot cerdas Hilal tersedia di beranda.', icon: <Zap /> },
                      ].map((pref) => (
                        <div key={pref.id} className="flex justify-between items-center group">
                           <div className="flex gap-6 items-start">
                              <div className="w-14 h-14 bg-slate-50 text-slate-400 group-hover:text-sharia rounded-[20px] flex items-center justify-center transition-all shadow-inner">{pref.icon}</div>
                              <div className="space-y-1">
                                 <h5 className="font-bold text-slate-800 text-lg leading-none">{pref.label}</h5>
                                 <p className="text-xs text-slate-400 max-w-sm">{pref.desc}</p>
                              </div>
                           </div>
                           <button onClick={() => toggleSetting(pref.id as any)} className="transition-transform active:scale-90">
                              {settings[pref.id as keyof typeof settings] ? <ToggleRight size={56} className="text-emerald-500" /> : <ToggleLeft size={56} className="text-slate-200" />}
                           </button>
                        </div>
                      ))}
                   </div>
                </div>

                <div className="space-y-10">
                   <div className="bg-red-50 p-12 rounded-[48px] border border-red-100 space-y-8">
                      <h4 className="text-2xl font-bold text-red-900 flex items-center gap-3"><ShieldAlert size={26} /> Area Risiko Tinggi</h4>
                      <div className="space-y-4">
                         <div className="p-6 bg-white rounded-3xl border border-red-100 shadow-sm flex items-center justify-between group cursor-pointer hover:bg-red-600 transition-all">
                            <div className="flex items-center gap-4">
                               <Terminal size={24} className="text-red-500 group-hover:text-white" />
                               <p className="font-bold text-red-900 group-hover:text-white">Blokir Semua IP Luar Negeri</p>
                            </div>
                            <button className="bg-red-100 text-red-600 px-4 py-2 rounded-xl text-[10px] font-black uppercase group-hover:bg-white">Aktifkan</button>
                         </div>
                         <div className="p-6 bg-white rounded-3xl border border-red-100 shadow-sm flex items-center justify-between group cursor-pointer hover:bg-red-600 transition-all">
                            <div className="flex items-center gap-4">
                               <Key size={24} className="text-red-500 group-hover:text-white" />
                               <p className="font-bold text-red-900 group-hover:text-white">Reset Semua Password User</p>
                            </div>
                            <button className="bg-red-100 text-red-600 px-4 py-2 rounded-xl text-[10px] font-black uppercase group-hover:bg-white">Jalankan</button>
                         </div>
                      </div>
                   </div>

                   <div className="bg-white p-12 rounded-[48px] border border-slate-200 shadow-sm space-y-6">
                      <h4 className="text-xl font-bold text-slate-900 flex items-center gap-3"><Activity size={22} className="text-blue-500" /> Performa Sesi</h4>
                      <div className="space-y-6">
                         <div className="space-y-3">
                            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
                               <span>Timeout Sesi (Menit)</span>
                               <span>{settings.sessionTimeout}m</span>
                            </div>
                            <input 
                              type="range" min="15" max="240" step="15" 
                              value={settings.sessionTimeout}
                              onChange={(e) => setSettings(prev => ({...prev, sessionTimeout: parseInt(e.target.value)}))}
                              className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-sharia" 
                            />
                         </div>
                         <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl text-[10px] font-bold border border-blue-100 leading-relaxed italic">
                            Sesi yang lebih singkat meningkatkan keamanan tetapi dapat mengurangi kenyamanan pengguna yang sedang mengisi form panjang.
                         </div>
                      </div>
                   </div>
                </div>
             </div>
          )}

          {/* TAB: DATABASE */}
          {activeTab === 'database' && (
             <div className="space-y-12 animate-in fade-in duration-500">
                <div className="grid lg:grid-cols-3 gap-10">
                   <div className="lg:col-span-1 bg-white p-12 rounded-[48px] border border-slate-200 shadow-sm flex flex-col justify-between space-y-10">
                      <div className="space-y-6">
                         <div className="w-20 h-20 bg-emerald-50 text-sharia rounded-[32px] flex items-center justify-center shadow-inner"><Database size={40} /></div>
                         <h4 className="text-3xl font-bold text-slate-900 leading-tight">Pengelolaan Penyimpanan</h4>
                         <p className="text-slate-500 text-sm leading-relaxed">Basis data SQL dan Media Storage saat ini berjalan secara optimal tanpa bottleneck.</p>
                      </div>
                      <div className="space-y-4">
                         <div className="flex justify-between text-xs font-bold uppercase">
                            <span className="text-slate-400">Terpakai</span>
                            <span className="text-sharia">1.4 GB / 5.0 GB</span>
                         </div>
                         <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                            <div className="bg-sharia h-full w-[28%]"></div>
                         </div>
                         <p className="text-[10px] text-slate-300 font-bold italic">Terakhir dioptimasi: 2 hari yang lalu</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                         <button onClick={runBackup} className="bg-emerald-500 text-white py-4 rounded-2xl font-bold text-sm shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 active:scale-95 transition-all"><CloudUpload size={18} /> Backup</button>
                         <button onClick={clearCache} className="bg-slate-100 text-slate-600 py-4 rounded-2xl font-bold text-sm hover:bg-slate-200 active:scale-95 transition-all flex items-center justify-center gap-2"><RefreshCw size={18} /> Purge Cache</button>
                      </div>
                   </div>

                   <div className="lg:col-span-2 bg-white p-12 rounded-[48px] border border-slate-200 shadow-sm space-y-10">
                      <div className="flex justify-between items-center">
                         <h4 className="text-2xl font-bold text-slate-900">Riwayat Snapshot & Restore</h4>
                         <button className="text-sharia font-bold text-xs hover:underline flex items-center gap-2">Lihat Semua History <ChevronRight size={16} /></button>
                      </div>
                      <div className="space-y-4">
                         {[
                           { date: '21 Mei 2024 - 00:00', size: '24.2 MB', type: 'Auto', status: 'Safe' },
                           { date: '20 Mei 2024 - 00:00', size: '23.8 MB', type: 'Auto', status: 'Safe' },
                           { date: '19 Mei 2024 - 14:30', size: '23.5 MB', type: 'Manual', status: 'Verified' },
                           { date: '19 Mei 2024 - 00:00', size: '23.4 MB', type: 'Auto', status: 'Safe' },
                         ].map((bak, i) => (
                           <div key={i} className="flex items-center justify-between p-6 bg-slate-50 rounded-3xl border border-slate-100 hover:border-emerald-200 transition-all group">
                              <div className="flex items-center gap-6">
                                 <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-slate-300 group-hover:text-sharia shadow-sm transition-all"><History size={24} /></div>
                                 <div>
                                    <p className="font-bold text-slate-800 text-lg">Snapshot_{bak.date.split(' ')[0]}</p>
                                    <p className="text-xs text-slate-400 font-medium">{bak.date} • {bak.size}</p>
                                 </div>
                              </div>
                              <div className="flex items-center gap-4">
                                 <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">{bak.status}</span>
                                 <button className="p-3 bg-white border border-slate-200 text-slate-400 hover:text-sharia rounded-xl transition-all shadow-sm"><Download size={18} /></button>
                              </div>
                           </div>
                         ))}
                      </div>
                   </div>
                </div>
             </div>
          )}

          {/* TAB: UI/UX CUSTOMIZER */}
          {activeTab === 'uiux' && (
            <div className="grid lg:grid-cols-2 gap-10 animate-in fade-in duration-500">
              <div className="bg-white p-12 rounded-[48px] border border-slate-200 shadow-sm space-y-12">
                 <div className="border-b border-slate-100 pb-8">
                    <h3 className="font-bold text-slate-900 text-2xl flex items-center gap-3"><Palette size={26} className="text-sharia" /> Branding & Visual</h3>
                    <p className="text-sm text-slate-500 mt-2">Kustomisasi elemen antarmuka situs secara real-time untuk seluruh platform.</p>
                 </div>
                 <div className="space-y-8">
                    <div className="space-y-3">
                       <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Judul Situs Utama</label>
                       <div className="relative">
                          <Globe size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input 
                            type="text" 
                            value={settings.siteTitle} 
                            onChange={(e) => setSettings(prev => ({...prev, siteTitle: e.target.value}))}
                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-14 pr-6 py-4 font-bold text-slate-800 outline-none focus:ring-2 focus:ring-sharia transition-all" 
                          />
                       </div>
                    </div>
                    <div className="grid grid-cols-2 gap-8">
                       <div className="space-y-3">
                          <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Warna Utama (Primary)</label>
                          <div className="flex items-center gap-4">
                             <input 
                                type="color" 
                                value={settings.primaryColor} 
                                onChange={(e) => setSettings(prev => ({...prev, primaryColor: e.target.value}))}
                                className="w-12 h-12 rounded-xl overflow-hidden cursor-pointer border-none shadow-sm" 
                             />
                             <span className="font-mono text-sm font-bold text-slate-500 uppercase">{settings.primaryColor}</span>
                          </div>
                       </div>
                       <div className="space-y-3">
                          <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Layout Spacing</label>
                          <select className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 font-bold text-slate-800 outline-none">
                             <option>Comfortable (Default)</option>
                             <option>Compact</option>
                             <option>High Contrast</option>
                          </select>
                       </div>
                    </div>
                    <div className="space-y-3">
                       <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Logo Platform (SVG/PNG)</label>
                       <div className="border-2 border-dashed border-slate-200 rounded-[32px] p-12 flex flex-col items-center gap-4 hover:border-sharia/30 transition-all cursor-pointer group">
                          <Download size={40} className="text-slate-300 group-hover:text-sharia group-hover:-translate-y-2 transition-all" />
                          <p className="text-xs text-slate-400 font-bold group-hover:text-sharia">Tarik file logo ke sini untuk mengunggah</p>
                       </div>
                    </div>
                 </div>
                 <div className="pt-8 border-t border-slate-100">
                    <button onClick={() => showToast("Konfigurasi visual disimpan dan dipublikasikan.")} className="w-full bg-sharia text-white py-5 rounded-[24px] font-bold shadow-xl shadow-emerald-950/20 hover:opacity-95 transition-all flex items-center justify-center gap-3"><Save size={20} /> Simpan Perubahan Visual</button>
                 </div>
              </div>

              <div className="space-y-10">
                 <div className="bg-white p-12 rounded-[48px] border border-slate-200 shadow-sm space-y-8">
                    <h4 className="font-bold text-slate-900 text-xl flex items-center gap-3"><Eye size={22} className="text-blue-500" /> Live Site Preview</h4>
                    <div className="aspect-video bg-slate-50 rounded-[32px] border-2 border-slate-100 flex flex-col items-center justify-center p-12 text-center space-y-4">
                       <div className="w-16 h-16 bg-sharia rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg" style={{backgroundColor: settings.primaryColor}}>H</div>
                       <h5 className="text-2xl font-serif font-bold text-slate-900">{settings.siteTitle}</h5>
                       <p className="text-xs text-slate-400 italic">Ini adalah pratinjau bagaimana branding Anda muncul bagi pengunjung umum.</p>
                       <div className="w-full max-w-[150px] h-3 bg-sharia rounded-full mt-4" style={{backgroundColor: settings.primaryColor}}></div>
                    </div>
                 </div>
                 <div className="bg-blue-50 border border-blue-100 p-10 rounded-[48px] flex gap-6 items-start">
                    <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-blue-500 shadow-sm shrink-0"><Info size={24} /></div>
                    <div className="space-y-2">
                       <h4 className="font-bold text-blue-900">Sinkronisasi Global</h4>
                       <p className="text-xs text-blue-700/60 leading-relaxed font-medium">Beberapa perubahan UI mungkin memerlukan waktu hingga 5 menit untuk muncul di browser pengguna lama karena faktor caching CDN.</p>
                    </div>
                 </div>
              </div>
            </div>
          )}

          {/* TAB: LOGS */}
          {activeTab === 'logs' && (
             <div className="space-y-12 animate-in fade-in duration-500">
                <div className="flex flex-col md:flex-row justify-between items-center gap-8">
                   <div className="space-y-1">
                      <h4 className="text-3xl font-bold text-slate-900">System Audit Log</h4>
                      <p className="text-slate-500 font-medium">Rekaman lengkap seluruh aktivitas teknis dan operasional sistem.</p>
                   </div>
                   <div className="flex bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
                      {['all', 'info', 'warning', 'error'].map(lvl => (
                        <button 
                          key={lvl}
                          onClick={() => setLogFilter(lvl)}
                          className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${logFilter === lvl ? 'bg-emerald-900 text-white' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                          {lvl}
                        </button>
                      ))}
                   </div>
                </div>

                <div className="bg-white rounded-[48px] border border-slate-200 shadow-sm overflow-hidden font-mono">
                   <div className="bg-slate-900 text-emerald-400 p-6 flex justify-between items-center">
                      <p className="text-xs font-bold flex items-center gap-2"><Terminal size={14} /> terminal.log_reader v1.0</p>
                      <button onClick={() => setLogs([])} className="text-xs hover:text-red-400 transition-colors">CLEAR BUFFER</button>
                   </div>
                   <div className="max-h-[600px] overflow-y-auto p-10 space-y-4 custom-scrollbar bg-slate-50/50">
                      {filteredLogs.map(log => (
                        <div key={log.id} className="flex gap-6 items-start text-xs border-b border-slate-100 pb-4 last:border-0 hover:bg-slate-100/50 transition-all rounded-xl p-2">
                           <span className="text-slate-400 shrink-0">[{log.timestamp}]</span>
                           <span className={`font-black uppercase tracking-widest shrink-0 w-20 ${
                             log.severity === 'error' ? 'text-red-600' :
                             log.severity === 'warning' ? 'text-orange-600' : 'text-blue-600'
                           }`}>{log.severity}</span>
                           <span className="text-slate-900 font-bold shrink-0">USR:{log.user}</span>
                           <span className="text-slate-600 flex-1">» {log.action}</span>
                        </div>
                      ))}
                      {filteredLogs.length === 0 && (
                        <div className="py-20 text-center space-y-4 opacity-30">
                           <Terminal size={48} className="mx-auto" />
                           <p className="font-bold">No logs found in this buffer.</p>
                        </div>
                      )}
                   </div>
                </div>
             </div>
          )}

          {/* MODALS */}
          {(isAddingUser || editingUser) && (
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-8 animate-in fade-in duration-300">
               <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-md" onClick={() => { setIsAddingUser(false); setEditingUser(null); }}></div>
               <form onSubmit={handleUserSubmit} className="relative bg-white w-full max-w-lg rounded-[48px] p-12 shadow-2xl animate-in zoom-in-95 duration-300">
                  <div className="flex justify-between items-center mb-10">
                    <h3 className="text-2xl font-bold text-slate-900">{editingUser ? 'Edit Akun Pengguna' : 'Buat Akun Sistem Baru'}</h3>
                    <button type="button" onClick={() => { setIsAddingUser(false); setEditingUser(null); }} className="p-3 hover:bg-slate-100 rounded-2xl text-slate-400"><X size={20} /></button>
                  </div>
                  <div className="space-y-6 mb-12">
                     <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Nama Lengkap</label>
                        <input name="name" type="text" defaultValue={editingUser?.name} required className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-bold outline-none focus:ring-4 focus:ring-sharia/10 transition-all" />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Username</label>
                        <input name="username" type="text" defaultValue={editingUser?.username} required className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-bold outline-none focus:ring-4 focus:ring-sharia/10 transition-all" />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Level Akses (Role)</label>
                        <select name="role" defaultValue={editingUser?.role || UserRole.GUEST} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-bold outline-none focus:ring-4 focus:ring-sharia/10 transition-all">
                           {Object.values(UserRole).map(role => <option key={role} value={role}>{role}</option>)}
                        </select>
                     </div>
                  </div>
                  <div className="flex gap-4">
                     <button type="button" onClick={() => { setIsAddingUser(false); setEditingUser(null); }} className="flex-1 py-5 text-slate-400 font-bold hover:bg-slate-50 rounded-[24px] transition-all">Batalkan</button>
                     <button type="submit" className="flex-1 py-5 bg-sharia text-white rounded-[24px] font-bold shadow-xl shadow-emerald-950/20 active:scale-95 transition-all">Simpan Data Akun</button>
                  </div>
               </form>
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
        input[type='range'] {
          -webkit-appearance: none;
        }
        input[type='range']::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 24px;
          height: 24px;
          background: #064e3b;
          border: 4px solid white;
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 4px 10px rgba(0,0,0,0.1);
        }
      `}</style>
    </div>
  );
};

export default OperatorDashboard;
