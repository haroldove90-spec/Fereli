import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Client, CreditPayment } from '../../types';
import { TicketModal } from '../TicketModal';
import {
  CreditCard,
  PlusCircle,
  Search,
  DollarSign,
  Receipt,
  Lock,
  CheckCircle,
  AlertCircle,
  X,
  Send,
  UserCheck,
} from 'lucide-react';

export const CreditOperationsModule: React.FC = () => {
  const {
    clients,
    creditPayments,
    registerCreditAbono,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');

  // Abono Modal
  const [isAbonoModalOpen, setIsAbonoModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [abonoAmount, setAbonoAmount] = useState<number>(500);
  const [abonoPaymentMethod, setAbonoPaymentMethod] = useState<'efectivo' | 'tarjeta' | 'transferencia'>('efectivo');
  const [abonoNotes, setAbonoNotes] = useState('');
  const [abonoError, setAbonoError] = useState('');

  // Ticket Preview Modal for Abono
  const [generatedAbonoPayment, setGeneratedAbonoPayment] = useState<CreditPayment | null>(null);

  const filteredClients = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone.includes(searchTerm) ||
      c.carModel.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenAbonoModal = (client: Client) => {
    setSelectedClient(client);
    setAbonoAmount(Math.min(500, client.currentDebt || 500));
    setAbonoPaymentMethod('efectivo');
    setAbonoNotes('');
    setAbonoError('');
    setIsAbonoModalOpen(true);
  };

  const handleRegisterAbono = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient) return;

    setAbonoError('');
    const res = registerCreditAbono(
      selectedClient.id,
      Number(abonoAmount),
      abonoPaymentMethod,
      abonoNotes
    );

    if (res.success && res.payment) {
      setGeneratedAbonoPayment(res.payment);
      setIsAbonoModalOpen(false);
    } else {
      setAbonoError(res.error || 'Error al registrar abono.');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-[#111113] p-5 rounded-2xl border border-[#222224]">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <CreditCard className="w-6 h-6 text-red-500" />
          <span>Módulo Operativo de Créditos y Recepción de Abonos</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Registro de abonos parciales o totales de clientes y generación de comprobantes.
        </p>
      </div>

      {/* Search */}
      <div className="relative w-full max-w-md">
        <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar cliente para abonar..."
          className="w-full pl-10 pr-4 py-2.5 bg-[#111113] border border-[#222224] rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500"
        />
      </div>

      {/* Clients Cards Grid for Abonos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredClients.map((client) => {
          const hasDebt = client.currentDebt > 0;
          return (
            <div
              key={client.id}
              className={`p-5 rounded-2xl border transition-all ${
                client.isBlocked
                  ? 'bg-red-950/20 border-red-800/60'
                  : 'bg-[#111113] border-[#222224]'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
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
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-500 uppercase">Saldo Pendiente</span>
                  <p
                    className={`text-lg font-black ${
                      hasDebt ? 'text-amber-400' : 'text-emerald-400'
                    }`}
                  >
                    ${client.currentDebt.toLocaleString()} MXN
                  </p>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-3 border-t border-[#222224] flex justify-between items-center mt-3">
                <p className="text-[11px] text-slate-500">
                  Límite total: ${client.creditLimit.toLocaleString()}
                </p>

                <button
                  disabled={!hasDebt}
                  onClick={() => handleOpenAbonoModal(client)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-[#1A1A1C] disabled:text-slate-600 font-bold text-white rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-lg shadow-emerald-600/20"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Registrar Abono</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* HISTORIAL RECIENTE DE ABONOS */}
      <div className="bg-[#111113] border border-[#222224] rounded-2xl p-5 space-y-4">
        <h3 className="font-bold text-white text-sm flex items-center gap-2">
          <Receipt className="w-4 h-4 text-emerald-400" />
          <span>Últimos Comprobantes de Abonos Emitidos</span>
        </h3>

        {creditPayments.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-6">
            Aún no se han registrado abonos de crédito.
          </p>
        ) : (
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {creditPayments.map((pay) => (
              <div
                key={pay.id}
                className="p-3 bg-[#0A0A0B] border border-[#222224] rounded-xl flex items-center justify-between text-xs"
              >
                <div>
                  <div className="flex items-center gap-2 font-bold text-white">
                    <span>{pay.folio}</span>
                    <span className="text-slate-400 font-normal">• {pay.clientName}</span>
                  </div>
                  <p className="text-[10px] text-slate-400">
                    {new Date(pay.date).toLocaleDateString()} {new Date(pay.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {pay.paymentMethod.toUpperCase()}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-extrabold text-emerald-400">
                    +${pay.amount.toLocaleString()} MXN
                  </span>
                  <button
                    onClick={() => setGeneratedAbonoPayment(pay)}
                    className="p-1.5 bg-[#1A1A1C] hover:bg-[#222225] text-slate-300 rounded-lg border border-[#222224]"
                    title="Ver / Imprimir Comprobante"
                  >
                    <Receipt className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* REGISTER ABONO MODAL */}
      {isAbonoModalOpen && selectedClient && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#111113] border border-[#222224] rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-[#222224]">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-emerald-400" />
                <span>Recepción de Abono de Pago</span>
              </h3>
              <button
                onClick={() => setIsAbonoModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#0A0A0B] p-3 rounded-xl border border-[#222224] text-xs">
              <p className="font-bold text-white">{selectedClient.name}</p>
              <p className="text-slate-400 text-[11px] mt-0.5">
                Deuda actual a saldar:{' '}
                <span className="text-amber-400 font-bold">${selectedClient.currentDebt.toLocaleString()} MXN</span>
              </p>
            </div>

            <form onSubmit={handleRegisterAbono} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Monto a Abonar ($ MXN)</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={selectedClient.currentDebt}
                  value={abonoAmount}
                  onChange={(e) => setAbonoAmount(Number(e.target.value))}
                  className="w-full p-2.5 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white font-bold text-lg"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Forma de Pago del Abono</label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'efectivo', label: 'Efectivo', icon: DollarSign },
                      { id: 'tarjeta', label: 'Tarjeta', icon: CreditCard },
                      { id: 'transferencia', label: 'Transfer', icon: Send },
                    ] as const
                  ).map((m) => {
                    const Icon = m.icon;
                    const isSel = abonoPaymentMethod === m.id;
                    return (
                      <button
                        type="button"
                        key={m.id}
                        onClick={() => setAbonoPaymentMethod(m.id)}
                        className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 border transition-all ${
                          isSel
                            ? 'bg-red-600 text-white border-red-500 shadow-md shadow-red-600/30'
                            : 'bg-[#0A0A0B] text-slate-400 border-[#222224]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Notas u Observaciones del Pago</label>
                <input
                  type="text"
                  value={abonoNotes}
                  onChange={(e) => setAbonoNotes(e.target.value)}
                  placeholder="Ej: Pago parcial semanal entregado en mostrador"
                  className="w-full p-2.5 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white"
                />
              </div>

              {abonoError && (
                <div className="text-xs text-red-400 bg-red-950/50 p-2 rounded-lg border border-red-800/50">
                  {abonoError}
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAbonoModalOpen(false)}
                  className="flex-1 py-2.5 bg-[#1A1A1C] text-slate-300 font-semibold rounded-xl border border-[#222224]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl shadow-lg shadow-emerald-600/30"
                >
                  Emitir Recibo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TICKET MODAL FOR ABONO */}
      <TicketModal
        payment={generatedAbonoPayment}
        onClose={() => setGeneratedAbonoPayment(null)}
      />
    </div>
  );
};
