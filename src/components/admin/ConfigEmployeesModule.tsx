import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { User, UserPermissions } from '../../types';
import {
  ShieldCheck,
  KeyRound,
  Lock,
  Search,
  Activity,
  UserCog,
  Check,
  X,
  RefreshCw,
  Sliders,
  RotateCcw,
} from 'lucide-react';

export const ConfigEmployeesModule: React.FC = () => {
  const {
    users,
    updateUserPin,
    updateUserPermissions,
    auditLogs,
    resetToDefaults,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'usuarios' | 'bitacora'>('usuarios');
  const [logSearch, setLogSearch] = useState('');

  // PIN editing
  const [editingPinUserId, setEditingPinUserId] = useState<string | null>(null);
  const [newPinInput, setNewPinInput] = useState('');

  const handleSavePin = (userId: string) => {
    if (newPinInput.length >= 4) {
      updateUserPin(userId, newPinInput);
      setEditingPinUserId(null);
      setNewPinInput('');
    }
  };

  const handleTogglePermission = (
    user: User,
    permissionKey: keyof UserPermissions
  ) => {
    const updated = {
      ...user.permissions,
      [permissionKey]: !user.permissions[permissionKey],
    };
    updateUserPermissions(user.id, updated);
  };

  const filteredLogs = auditLogs.filter(
    (log) =>
      log.action.toLowerCase().includes(logSearch.toLowerCase()) ||
      log.userName.toLowerCase().includes(logSearch.toLowerCase()) ||
      log.details.toLowerCase().includes(logSearch.toLowerCase()) ||
      log.module.toLowerCase().includes(logSearch.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#111113] p-5 rounded-2xl border border-[#222224]">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <UserCog className="w-6 h-6 text-red-500" />
            <span>Configuración y Control de Empleados</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Gestión de credenciales PIN, matriz de permisos de seguridad y bitácora de auditoría.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-[#0A0A0B] p-1 rounded-xl border border-[#222224]">
          <button
            onClick={() => setActiveTab('usuarios')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'usuarios'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Usuarios y Permisos
          </button>
          <button
            onClick={() => setActiveTab('bitacora')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'bitacora'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Bitácora de Actividades ({auditLogs.length})
          </button>
        </div>
      </div>

      {activeTab === 'usuarios' ? (
        <div className="space-y-4">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Personal Operativo Registrado (2 Empleados + Admin)
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {users.map((user) => (
              <div
                key={user.id}
                className="bg-[#111113] border border-[#222224] p-5 rounded-2xl space-y-4 flex flex-col justify-between shadow-lg"
              >
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-white text-base">{user.name}</h3>
                      <p className="text-xs text-slate-400">{user.roleTitle}</p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                        user.role === 'admin'
                          ? 'bg-amber-950 text-amber-400 border border-amber-800'
                          : 'bg-red-950/60 text-red-400 border border-red-800/80'
                      }`}
                    >
                      {user.role}
                    </span>
                  </div>

                  {/* PIN Control Box */}
                  <div className="bg-[#0A0A0B] p-3 rounded-xl border border-[#222224] my-3">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400 flex items-center gap-1">
                        <KeyRound className="w-3.5 h-3.5 text-red-400" /> Clave PIN:
                      </span>
                      {editingPinUserId === user.id ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            maxLength={6}
                            value={newPinInput}
                            onChange={(e) => setNewPinInput(e.target.value)}
                            placeholder="Nuevo PIN"
                            className="w-20 px-2 py-1 bg-[#111113] border border-[#222224] rounded text-white text-xs font-mono font-bold"
                          />
                          <button
                            onClick={() => handleSavePin(user.id)}
                            className="p-1 bg-emerald-600 text-white rounded hover:bg-emerald-500"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-white text-sm">
                            {user.pin}
                          </span>
                          <button
                            onClick={() => {
                              setEditingPinUserId(user.id);
                              setNewPinInput(user.pin);
                            }}
                            className="text-[10px] text-red-400 hover:underline"
                          >
                            Cambiar
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Permissions Toggle Matrix */}
                  <div className="space-y-2 pt-2 border-t border-[#222224]">
                    <p className="text-[11px] font-bold text-slate-400 uppercase">
                      Permisos Operativos
                    </p>

                    <label className="flex items-center justify-between p-2 rounded-lg bg-[#0A0A0B]/60 hover:bg-[#0A0A0B] text-xs cursor-pointer border border-[#222224]/50">
                      <span className="text-slate-300">Aplicar Descuentos</span>
                      <input
                        type="checkbox"
                        disabled={user.role === 'admin'}
                        checked={user.permissions.allowDiscounts}
                        onChange={() => handleTogglePermission(user, 'allowDiscounts')}
                        className="w-4 h-4 rounded accent-red-600"
                      />
                    </label>

                    <label className="flex items-center justify-between p-2 rounded-lg bg-[#0A0A0B]/60 hover:bg-[#0A0A0B] text-xs cursor-pointer border border-[#222224]/50">
                      <span className="text-slate-300">Cancelar Ventas</span>
                      <input
                        type="checkbox"
                        disabled={user.role === 'admin'}
                        checked={user.permissions.allowCancelSale}
                        onChange={() => handleTogglePermission(user, 'allowCancelSale')}
                        className="w-4 h-4 rounded accent-red-600"
                      />
                    </label>

                    <label className="flex items-center justify-between p-2 rounded-lg bg-[#0A0A0B]/60 hover:bg-[#0A0A0B] text-xs cursor-pointer border border-[#222224]/50">
                      <span className="text-slate-300">Ajustar Inventario</span>
                      <input
                        type="checkbox"
                        disabled={user.role === 'admin'}
                        checked={user.permissions.allowStockAdjustment}
                        onChange={() => handleTogglePermission(user, 'allowStockAdjustment')}
                        className="w-4 h-4 rounded accent-red-600"
                      />
                    </label>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-6 border-t border-[#222224] flex justify-end">
            <button
              onClick={resetToDefaults}
              className="px-4 py-2.5 bg-[#111113] hover:bg-red-950 border border-[#222224] hover:border-red-800/50 text-slate-400 hover:text-red-400 font-semibold rounded-xl text-xs flex items-center gap-2 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Restablecer Datos Demo de Fábrica</span>
            </button>
          </div>
        </div>
      ) : (
        /* BITÁCORA DE ACTIVIDADES (AUDIT LOG) */
        <div className="space-y-4">
          <div className="relative w-full max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              value={logSearch}
              onChange={(e) => setLogSearch(e.target.value)}
              placeholder="Filtrar bitácora por empleado, acción o módulo..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#111113] border border-[#222224] rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500"
            />
          </div>

          <div className="bg-[#111113] border border-[#222224] rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0A0A0B] text-slate-400 font-bold uppercase tracking-wider border-b border-[#222224]">
                  <tr>
                    <th className="p-4">Fecha y Hora</th>
                    <th className="p-4">Usuario</th>
                    <th className="p-4">Módulo</th>
                    <th className="p-4">Acción Realizada</th>
                    <th className="p-4">Detalles</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#222224] text-slate-300">
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#1A1A1C]/60 transition-colors">
                      <td className="p-4 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleDateString()}{' '}
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="p-4 font-bold text-white">{log.userName}</td>
                      <td className="p-4">
                        <span className="bg-[#0A0A0B] text-red-400 px-2 py-0.5 rounded border border-[#222224] text-[10px] font-semibold">
                          {log.module}
                        </span>
                      </td>
                      <td className="p-4 font-semibold text-slate-200">{log.action}</td>
                      <td className="p-4 text-slate-400">{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
