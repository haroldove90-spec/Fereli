import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { User } from '../types';
import { Crown, Wrench, UserCheck, ShieldCheck, KeyRound, Lock, AlertCircle } from 'lucide-react';

export const HomeRoleSelector: React.FC = () => {
  const { users, loginWithPin } = useApp();
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const getRoleIcon = (user: User) => {
    if (user.role === 'admin') {
      return <Crown className="w-10 h-10 text-amber-500" />;
    }
    if (user.id === 'usr-2') {
      return <Wrench className="w-10 h-10 text-blue-500" />;
    }
    return <UserCheck className="w-10 h-10 text-emerald-500" />;
  };

  const handleSelectUser = (user: User) => {
    setSelectedUser(user);
    setPin('');
    setError('');
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    const success = loginWithPin(selectedUser.id, pin);
    if (!success) {
      setError('PIN incorrecto. Intente de nuevo.');
      setPin('');
    }
  };

  return (
    <div className="min-h-screen bg-black text-slate-100 flex flex-col justify-center items-center p-6 relative overflow-hidden">
      {/* Main Container - Minimalist, Center Logo + Role Cards */}
      <div className="w-full max-w-xl mx-auto flex flex-col items-center gap-10 z-10">
        
        {/* LOGO AREA */}
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-20 h-20 rounded-2xl bg-red-600 flex items-center justify-center shadow-2xl shadow-red-600/30 border border-red-500/30">
            <Wrench className="w-10 h-10 text-white transform -rotate-12" />
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white uppercase">
            Servicio Automotriz <span className="text-red-500">Fereli</span>
          </h1>
          <div className="h-0.5 w-16 bg-red-600/80 rounded-full" />
        </div>

        {/* ROLE CARDS CONTAINER - ONLY ICON & NAME */}
        <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-4">
          {users.map((user) => (
            <button
              key={user.id}
              onClick={() => handleSelectUser(user)}
              className="group relative flex flex-col items-center justify-center p-6 bg-[#111113] hover:bg-[#1A1A1C] border border-[#222224] hover:border-red-500/50 rounded-2xl transition-all duration-200 active:scale-95 shadow-lg hover:shadow-red-500/10 cursor-pointer"
            >
              <div className="p-4 rounded-full bg-[#1A1A1C] border border-[#222224] group-hover:bg-[#222226] transition-colors mb-3">
                {getRoleIcon(user)}
              </div>
              <span className="text-base font-bold text-slate-100 group-hover:text-red-400 text-center line-clamp-1">
                {user.name}
              </span>
              <span className="text-xs text-slate-400 font-medium mt-1">
                {user.role === 'admin' ? 'Administrador' : 'Vendedor'}
              </span>
            </button>
          ))}
        </div>

      </div>

      {/* PIN ENTRY MODAL */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-[#111113] border border-[#222224] rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex flex-col items-center text-center gap-2 mb-6">
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-full text-red-400">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">{selectedUser.name}</h3>
              <p className="text-xs text-slate-400">Ingrese su clave PIN de acceso</p>
              <p className="text-[11px] text-red-400 font-mono bg-red-950/50 px-2.5 py-1 rounded-md border border-red-800/50 mt-1">
                PIN Demo: <span className="font-bold text-white">{selectedUser.pin}</span>
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <input
                  type="password"
                  maxLength={6}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="••••"
                  autoFocus
                  className="w-full text-center text-2xl tracking-[0.5em] font-mono py-3 bg-[#0A0A0B] border border-[#222224] rounded-xl focus:outline-none focus:border-red-500 text-white placeholder:text-slate-600 placeholder:tracking-normal"
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 text-xs text-red-400 bg-red-950/40 p-2.5 rounded-lg border border-red-800/30">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="flex-1 py-2.5 bg-[#1A1A1C] hover:bg-[#222225] text-slate-300 font-medium rounded-xl text-sm transition-colors border border-[#222224]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white font-medium rounded-xl text-sm transition-colors shadow-lg shadow-red-600/30"
                >
                  Acceder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
