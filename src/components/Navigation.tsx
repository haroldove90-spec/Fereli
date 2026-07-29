import React from 'react';
import { useApp } from '../context/AppContext';
import {
  BarChart3,
  Package,
  Users,
  Settings,
  ShoppingBag,
  Search,
  CreditCard,
  LogOut,
  Wrench,
  ShieldAlert,
  Menu,
} from 'lucide-react';

export type NavTab =
  | 'reportes'
  | 'inventario-admin'
  | 'clientes-admin'
  | 'config-admin'
  | 'pos'
  | 'inventario-consulta'
  | 'creditos-abonos';

interface NavigationProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ activeTab, setActiveTab }) => {
  const { currentUser, logout, cashSession } = useApp();

  if (!currentUser) return null;

  const isAdmin = currentUser.role === 'admin';

  // Navigation Items according to role
  const adminNavItems = [
    { id: 'reportes' as NavTab, label: 'Reportes', icon: BarChart3 },
    { id: 'inventario-admin' as NavTab, label: 'Inventario', icon: Package },
    { id: 'clientes-admin' as NavTab, label: 'Créditos & Clientes', icon: Users },
    { id: 'config-admin' as NavTab, label: 'Empleados & Config', icon: Settings },
    { id: 'pos' as NavTab, label: 'Punto de Venta', icon: ShoppingBag },
  ];

  const vendorNavItems = [
    { id: 'pos' as NavTab, label: 'Punto de Venta', icon: ShoppingBag },
    { id: 'inventario-consulta' as NavTab, label: 'Consultar Stock', icon: Search },
    { id: 'creditos-abonos' as NavTab, label: 'Créditos & Abonos', icon: CreditCard },
  ];

  const navItems = isAdmin ? adminNavItems : vendorNavItems;

  return (
    <>
      {/* TOP HEADER BAR */}
      <header className="bg-[#111113] border-b border-[#222224] text-slate-100 h-16 px-4 md:px-6 flex items-center justify-between sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-red-600 flex items-center justify-center shadow-md shadow-red-600/30">
            <Wrench className="w-5 h-5 text-white transform -rotate-12" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white tracking-tight leading-none uppercase">
              Fereli <span className="text-red-500 font-normal">Automotriz</span>
            </h1>
            <span className="text-[11px] text-slate-400">
              {isAdmin ? 'Módulo Administración' : 'Módulo Operativo'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Cash Register status pill */}
          <div
            className={`hidden sm:flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border ${
              cashSession.status === 'abierta'
                ? 'bg-emerald-950/60 border-emerald-800/60 text-emerald-400'
                : 'bg-amber-950/60 border-amber-800/60 text-amber-400'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                cashSession.status === 'abierta' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
              }`}
            />
            <span>Caja {cashSession.status === 'abierta' ? 'Abierta' : 'Cerrada'}</span>
          </div>

          {/* User Profile Badge */}
          <div className="flex items-center gap-2 pl-3 border-l border-[#222224]">
            <div className="text-right hidden md:block">
              <p className="text-xs font-bold text-slate-200">{currentUser.name}</p>
              <p className="text-[10px] text-slate-400 font-medium">
                {currentUser.roleTitle}
              </p>
            </div>

            <button
              onClick={logout}
              title="Cambiar de Rol / Salir"
              className="p-2 bg-[#1A1A1C] hover:bg-[#222225] text-slate-300 hover:text-red-400 rounded-xl transition-colors flex items-center gap-1.5 text-xs font-medium border border-[#222224]"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      {/* DESKTOP SIDEBAR (Left Navigation Bar for Fullscreen Desktop) */}
      <aside className="hidden md:flex flex-col w-64 bg-[#111113] border-r border-[#222224] fixed left-0 top-16 bottom-0 z-20 p-4 justify-between">
        <div className="space-y-1">
          <p className="px-3 text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-3">
            Módulos del Sistema
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold transition-all duration-150 ${
                  isActive
                    ? 'bg-red-600 text-white shadow-lg shadow-red-600/25 border border-red-500/50'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-[#1A1A1C]'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Minimal Bottom Info */}
        <div className="p-3 bg-[#0A0A0B] border border-[#222224] rounded-xl text-xs text-slate-400">
          <p className="font-bold text-slate-300">Servicio Automotriz Fereli</p>
          <p className="text-[10px] text-slate-500 mt-0.5">Control de Taller v2.0</p>
        </div>
      </aside>

      {/* MOBILE & TABLET BOTTOM NAVIGATION BAR (Tipo Aplicación Móvil) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#111113]/95 backdrop-blur-lg border-t border-[#222224] z-40 px-2 py-1.5 flex items-center justify-around shadow-2xl">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1.5 px-2 rounded-xl text-[10px] font-medium transition-all ${
                isActive
                  ? 'text-red-400 font-bold bg-red-950/50 border border-red-800/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'text-red-400 scale-110' : ''}`} />
              <span className="line-clamp-1">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
