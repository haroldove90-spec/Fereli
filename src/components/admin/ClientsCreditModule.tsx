import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Client } from '../../types';
import {
  Users,
  UserPlus,
  Search,
  Lock,
  Unlock,
  Edit,
  FileText,
  AlertTriangle,
  X,
  CreditCard,
  DollarSign,
  History,
  CheckCircle,
} from 'lucide-react';

export const ClientsCreditModule: React.FC = () => {
  const { clients, addClient, updateClient, toggleClientBlock, sales, creditPayments } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClientForStatement, setSelectedClientForStatement] = useState<Client | null>(null);

  // Client Modal
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [clientForm, setClientForm] = useState({
    name: '',
    phone: '',
    carModel: '',
    creditLimit: 5000,
    notes: '',
  });

  const filteredClients = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.carModel.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone.includes(searchTerm)
  );

  const handleOpenClientModal = (client?: Client) => {
    if (client) {
      setEditingClient(client);
      setClientForm({
        name: client.name,
        phone: client.phone,
        carModel: client.carModel,
        creditLimit: client.creditLimit,
        notes: client.notes || '',
      });
    } else {
      setEditingClient(null);
      setClientForm({
        name: '',
        phone: '',
        carModel: '',
        creditLimit: 5000,
        notes: '',
      });
    }
    setIsClientModalOpen(true);
  };

  const handleSaveClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingClient) {
      updateClient({
        ...editingClient,
        name: clientForm.name,
        phone: clientForm.phone,
        carModel: clientForm.carModel,
        creditLimit: Number(clientForm.creditLimit),
        notes: clientForm.notes,
      });
    } else {
      addClient({
        name: clientForm.name,
        phone: clientForm.phone,
        carModel: clientForm.carModel,
        creditLimit: Number(clientForm.creditLimit),
        notes: clientForm.notes,
      });
    }
    setIsClientModalOpen(false);
  };

  // Get Account Statement History (Combined sales on credit & payments)
  const getAccountStatement = (clientId: string) => {
    const clientSales = sales.filter((s) => s.clientId === clientId && s.status === 'completada');
    const clientAbonos = creditPayments.filter((p) => p.clientId === clientId);

    const historyEvents = [
      ...clientSales.map((s) => ({
        type: 'sale' as const,
        date: s.date,
        folio: s.folio,
        description: `Venta a crédito (${s.items.length} ítems)`,
        amount: s.total,
        isDebit: true,
      })),
      ...clientAbonos.map((p) => ({
        type: 'abono' as const,
        date: p.date,
        folio: p.folio,
        description: `Abono de pago (${p.paymentMethod.toUpperCase()})`,
        amount: p.amount,
        isDebit: false,
      })),
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return historyEvents;
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#111113] p-5 rounded-2xl border border-[#222224]">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-red-500" />
            <span>Gestión de Créditos y Clientes</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Fichas de clientes, asignación de límites, restricciones de crédito y estados de cuenta.
          </p>
        </div>

        <button
          onClick={() => handleOpenClientModal()}
          className="px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-xl text-xs flex items-center gap-2 transition-all shadow-lg shadow-red-600/30"
        >
          <UserPlus className="w-4 h-4" />
          <span>Alta de Cliente</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative w-full max-w-md">
        <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar por nombre, teléfono o modelo de auto..."
          className="w-full pl-10 pr-4 py-2.5 bg-[#111113] border border-[#222224] rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500"
        />
      </div>

      {/* Clients Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredClients.map((client) => {
          const availableCredit = Math.max(0, client.creditLimit - client.currentDebt);
          return (
            <div
              key={client.id}
              className={`p-5 rounded-2xl border transition-all ${
                client.isBlocked
                  ? 'bg-red-950/20 border-red-800/60'
                  : 'bg-[#111113] border-[#222224]'
              }`}
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-white text-base">{client.name}</h3>
                    {client.isBlocked && (
                      <span className="text-[10px] bg-red-600 text-white font-black px-2 py-0.5 rounded-full uppercase flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Bloqueado
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{client.carModel}</p>
                  <p className="text-[11px] text-slate-500">Tel: {client.phone}</p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => toggleClientBlock(client.id)}
                    title={client.isBlocked ? 'Desbloquear Crédito' : 'Bloquear Crédito'}
                    className={`p-2 rounded-xl text-xs font-semibold transition-colors ${
                      client.isBlocked
                        ? 'bg-emerald-950 border border-emerald-800 text-emerald-400 hover:bg-emerald-900'
                        : 'bg-red-950 border border-red-800 text-red-400 hover:bg-red-900'
                    }`}
                  >
                    {client.isBlocked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                  </button>

                  <button
                    onClick={() => handleOpenClientModal(client)}
                    title="Editar Ficha"
                    className="p-2 bg-[#1A1A1C] hover:bg-[#222225] text-slate-300 rounded-xl transition-colors border border-[#222224]"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Credit Metrics Box */}
              <div className="bg-[#0A0A0B] p-3 rounded-xl border border-[#222224] grid grid-cols-3 gap-2 text-center text-xs my-3">
                <div>
                  <p className="text-[10px] text-slate-500 uppercase">Límite</p>
                  <p className="font-bold text-white mt-0.5">${client.creditLimit.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase">Deuda Actual</p>
                  <p
                    className={`font-extrabold mt-0.5 ${
                      client.currentDebt > 0 ? 'text-amber-400' : 'text-emerald-400'
                    }`}
                  >
                    ${client.currentDebt.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase">Disponible</p>
                  <p className="font-bold text-slate-300 mt-0.5">${availableCredit.toLocaleString()}</p>
                </div>
              </div>

              {client.notes && (
                <p className="text-[11px] text-slate-400 italic mb-3">
                  "{client.notes}"
                </p>
              )}

              {/* Actions */}
              <div className="pt-2 border-t border-[#222224] flex justify-end">
                <button
                  onClick={() => setSelectedClientForStatement(client)}
                  className="px-3.5 py-2 bg-[#1A1A1C] hover:bg-[#222225] text-red-400 hover:text-white font-semibold rounded-xl text-xs flex items-center gap-1.5 transition-colors border border-[#222224]"
                >
                  <FileText className="w-4 h-4" />
                  <span>Estado de Cuenta Completo</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* CREATE / EDIT CLIENT MODAL */}
      {isClientModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#111113] border border-[#222224] rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-[#222224]">
              <h3 className="text-base font-bold text-white">
                {editingClient ? 'Editar Ficha de Cliente' : 'Alta de Nuevo Cliente'}
              </h3>
              <button
                onClick={() => setIsClientModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveClient} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Nombre Completo</label>
                <input
                  type="text"
                  required
                  value={clientForm.name}
                  onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })}
                  placeholder="Ej: Roberto Gómez Estrada"
                  className="w-full p-2.5 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Teléfono</label>
                  <input
                    type="text"
                    required
                    value={clientForm.phone}
                    onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })}
                    placeholder="55 1234 5678"
                    className="w-full p-2.5 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Límite de Crédito ($)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={clientForm.creditLimit}
                    onChange={(e) => setClientForm({ ...clientForm, creditLimit: Number(e.target.value) })}
                    className="w-full p-2.5 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Vehículo / Modelo / Placas</label>
                <input
                  type="text"
                  required
                  value={clientForm.carModel}
                  onChange={(e) => setClientForm({ ...clientForm, carModel: e.target.value })}
                  placeholder="Nissan Versa 2018 (Placas HZX-481)"
                  className="w-full p-2.5 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Notas / Observaciones</label>
                <textarea
                  rows={2}
                  value={clientForm.notes}
                  onChange={(e) => setClientForm({ ...clientForm, notes: e.target.value })}
                  placeholder="Historial de pagos, acuerdos particulares, etc."
                  className="w-full p-2.5 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsClientModalOpen(false)}
                  className="flex-1 py-2.5 bg-[#1A1A1C] text-slate-300 font-semibold rounded-xl border border-[#222224]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-xl shadow-lg shadow-red-600/30"
                >
                  Guardar Ficha
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DETAILED ACCOUNT STATEMENT MODAL */}
      {selectedClientForStatement && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#111113] border border-[#222224] rounded-2xl w-full max-w-2xl p-6 shadow-2xl space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex justify-between items-center pb-3 border-b border-[#222224]">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-red-400" />
                  <span>Estado de Cuenta - {selectedClientForStatement.name}</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {selectedClientForStatement.carModel} • Tel: {selectedClientForStatement.phone}
                </p>
              </div>
              <button
                onClick={() => setSelectedClientForStatement(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Summary Box */}
            <div className="bg-[#0A0A0B] p-4 rounded-xl border border-[#222224] grid grid-cols-3 gap-3 text-center text-xs">
              <div>
                <p className="text-[10px] text-slate-500 uppercase">Límite Autorizado</p>
                <p className="text-base font-bold text-white mt-1">
                  ${selectedClientForStatement.creditLimit.toLocaleString()} MXN
                </p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500 uppercase">Saldo Deudor Actual</p>
                <p className="text-base font-black text-amber-400 mt-1">
                  ${selectedClientForStatement.currentDebt.toLocaleString()} MXN
                </p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500 uppercase">Estatus de Crédito</p>
                <span
                  className={`inline-block mt-1 font-bold px-2.5 py-0.5 rounded-full text-[10px] ${
                    selectedClientForStatement.isBlocked
                      ? 'bg-red-950 text-red-400 border border-red-800'
                      : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                  }`}
                >
                  {selectedClientForStatement.isBlocked ? 'BLOQUEADO' : 'AUTORIZADO'}
                </span>
              </div>
            </div>

            {/* Transactions Timeline */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Historial de Movimientos
              </p>
              {getAccountStatement(selectedClientForStatement.id).length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-8">
                  Sin movimientos registrados para este cliente.
                </p>
              ) : (
                getAccountStatement(selectedClientForStatement.id).map((event, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-[#0A0A0B] border border-[#222224] rounded-xl flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">{event.folio}</span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(event.date).toLocaleDateString()} {new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300 mt-0.5">{event.description}</p>
                    </div>

                    <div className="text-right">
                      <span
                        className={`font-black text-sm ${
                          event.isDebit ? 'text-amber-400' : 'text-emerald-400'
                        }`}
                      >
                        {event.isDebit ? '+' : '-'}${event.amount.toLocaleString()} MXN
                      </span>
                      <p className="text-[10px] text-slate-500 uppercase">
                        {event.isDebit ? 'Cargo' : 'Abono'}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-3 border-t border-[#222224] flex justify-end">
              <button
                onClick={() => setSelectedClientForStatement(null)}
                className="px-4 py-2 bg-[#1A1A1C] text-slate-300 font-semibold rounded-xl text-xs border border-[#222224]"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
