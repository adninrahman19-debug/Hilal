
import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { ArrowLeft, Lock, User as UserIcon, Eye, EyeOff, Mail, Phone } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isRegisterMode) {
      // Simulate registration success
      alert("Pendaftaran berhasil! Silakan gunakan akun demo untuk login sementara.");
      setIsRegisterMode(false);
      return;
    }

    // Simplified Auth Logic based on requirements
    if (username === 'operator_hilal' && password === 'Operator@123') {
      onLoginSuccess({ id: '1', username: 'operator_hilal', name: 'System Operator', role: UserRole.OPERATOR });
    } else if (username === 'owner_hilal' && password === 'Owner@123') {
      onLoginSuccess({ id: '2', username: 'owner_hilal', name: 'Pemilik Hilal', role: UserRole.OWNER });
    } else if (username === 'admin_hilal' && password === 'Admin@123') {
      onLoginSuccess({ id: '3', username: 'admin_hilal', name: 'Resepsionis Utama', role: UserRole.ADMIN });
    } else if (username === 'guest_hilal' && password === 'Guest@123') {
      onLoginSuccess({ id: '4', username: 'guest_hilal', name: 'Tamu Terhormat', role: UserRole.GUEST });
    } else {
      setError('Username atau password salah.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row overflow-hidden">
      {/* Visual Side */}
      <div className="hidden md:flex md:w-1/2 bg-emerald-950 relative overflow-hidden items-center justify-center p-20 text-white">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1551882547-ff43c63fedfe?auto=format&fit=crop&q=80&w=1200" 
            className="w-full h-full object-cover opacity-30" 
            alt="Background"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-950 via-emerald-900/40 to-emerald-800/20"></div>
        </div>
        <div className="relative z-10 space-y-8 max-w-md">
          <h2 className="text-6xl font-serif font-bold">
            {isRegisterMode ? "Mulai Perjalanan Anda." : "Kembali ke Rumah."}
          </h2>
          <p className="text-xl text-emerald-100/80 leading-relaxed font-light">
            {isRegisterMode 
              ? "Daftarkan diri Anda untuk menikmati kemudahan reservasi dan layanan eksklusif di Homestay Hilal Syariah."
              : "Akses panel manajemen Anda untuk memberikan pelayanan terbaik bagi tamu Hilal Syariah."}
          </p>
          <div className="pt-8 grid grid-cols-2 gap-4">
            <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm border border-white/10">
              <p className="text-3xl font-bold">4.8</p>
              <p className="text-xs text-emerald-300 font-bold uppercase tracking-widest mt-1">Google Rating</p>
            </div>
            <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm border border-white/10">
              <p className="text-3xl font-bold">24h</p>
              <p className="text-xs text-emerald-300 font-bold uppercase tracking-widest mt-1">Check-in</p>
            </div>
          </div>
        </div>
      </div>

      {/* Form Side */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-white overflow-y-auto">
        <div className="w-full max-w-md space-y-10 py-10">
          <button 
            onClick={() => window.location.hash = 'home'}
            className="flex items-center gap-2 text-slate-400 hover:text-sharia transition-colors group"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> 
            <span className="font-semibold">Kembali ke Beranda</span>
          </button>

          <div className="space-y-3">
            <h3 className="text-3xl font-bold text-slate-900">
              {isRegisterMode ? "Daftar Akun Baru" : "Selamat Datang"}
            </h3>
            <p className="text-slate-500">
              {isRegisterMode 
                ? "Lengkapi data di bawah ini untuk bergabung." 
                : "Silakan masukkan akun anda untuk melanjutkan."}
            </p>
          </div>

          <form onSubmit={handleAuth} className="space-y-6">
            <div className="space-y-4">
              {isRegisterMode && (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Nama Lengkap</label>
                    <div className="relative">
                      <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                      <input 
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                        placeholder="Contoh: Ahmad Maulana"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                      <input 
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                        placeholder="ahmad@example.com"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Nomor Telepon (WhatsApp)</label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                      <input 
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                        placeholder="+62 8..."
                        required
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Username</label>
                <div className="relative">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <input 
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    placeholder="Contoh: guest_hilal"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <input 
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-12 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    placeholder="••••••••"
                    required
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-sharia"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>
            </div>

            {error && <p className="text-red-500 text-sm font-semibold">{error}</p>}

            <button 
              type="submit"
              className="w-full sharia-green text-white py-4 rounded-2xl font-bold text-lg hover:opacity-90 transition-all shadow-xl shadow-emerald-950/20"
            >
              {isRegisterMode ? "Daftar Akun Sekarang" : "Masuk Sekarang"}
            </button>

            <div className="text-center pt-4">
              <p className="text-slate-500 text-sm">
                {isRegisterMode ? "Sudah punya akun?" : "Belum memiliki akun?"}{" "}
                <button 
                  type="button"
                  onClick={() => {
                    setIsRegisterMode(!isRegisterMode);
                    setError('');
                  }}
                  className="text-sharia font-bold hover:underline"
                >
                  {isRegisterMode ? "Login di sini" : "Daftar sekarang"}
                </button>
              </p>
            </div>

            {!isRegisterMode && (
              <div className="pt-4 border-t border-slate-100">
                 <div className="p-4 bg-emerald-50 rounded-xl space-y-2">
                   <p className="text-xs font-bold text-emerald-800 uppercase tracking-widest">Demo Akun Tersedia:</p>
                   <div className="grid grid-cols-2 gap-2 text-[10px] text-emerald-700">
                     <div>Operator: <b>operator_hilal</b> / <b>Operator@123</b></div>
                     <div>Owner: <b>owner_hilal</b> / <b>Owner@123</b></div>
                     <div>Admin: <b>admin_hilal</b> / <b>Admin@123</b></div>
                     <div>Guest: <b>guest_hilal</b> / <b>Guest@123</b></div>
                   </div>
                 </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
