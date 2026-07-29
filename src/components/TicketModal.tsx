import React from 'react';
import { Sale, CreditPayment } from '../types';
import { Printer, Download, X, CheckCircle, Wrench } from 'lucide-react';

interface TicketModalProps {
  sale?: Sale | null;
  payment?: CreditPayment | null;
  onClose: () => void;
}

export const TicketModal: React.FC<TicketModalProps> = ({ sale, payment, onClose }) => {
  if (!sale && !payment) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-[#111113] border border-[#222224] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="p-4 bg-[#0A0A0B] border-b border-[#222224] flex items-center justify-between">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
            <CheckCircle className="w-5 h-5" />
            <span>Comprobante Generado</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white bg-[#1A1A1C] hover:bg-[#222224] rounded-lg transition-colors border border-[#222224]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Ticket Thermal Receipt Preview */}
        <div className="p-6 overflow-y-auto max-h-[70vh] bg-amber-50/90 text-slate-900 font-mono text-xs rounded-b-xl shadow-inner border-y border-amber-200/50">
          <div className="text-center space-y-1 pb-3 border-b border-dashed border-slate-400">
            <div className="flex justify-center mb-1">
              <Wrench className="w-6 h-6 text-slate-800" />
            </div>
            <p className="font-extrabold text-sm uppercase tracking-wider text-slate-950">
              SERVICIO AUTOMOTRIZ FERELI
            </p>
            <p className="text-[10px] text-slate-700">Mantenimiento Mecánico y Refacciones</p>
            <p className="text-[10px] text-slate-700">Tel: (55) 4123-9876 | RFC: SAF-881012-K91</p>
            <p className="text-[10px] text-slate-600">Av. Las Torres #450, Col. Centro</p>
          </div>

          {/* Details */}
          {sale && (
            <div className="py-3 border-b border-dashed border-slate-400 space-y-1">
              <div className="flex justify-between font-bold">
                <span>FOLIO: {sale.folio}</span>
                <span>{new Date(sale.date).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Hora: {new Date(sale.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                <span>Atendido: {sale.sellerName}</span>
              </div>
              {sale.clientName && (
                <div className="text-slate-800 pt-1 font-semibold">
                  Cliente: {sale.clientName}
                </div>
              )}
            </div>
          )}

          {payment && (
            <div className="py-3 border-b border-dashed border-slate-400 space-y-1">
              <div className="flex justify-between font-bold">
                <span>RECIBO DE ABONO: {payment.folio}</span>
                <span>{new Date(payment.date).toLocaleDateString()}</span>
              </div>
              <p className="text-slate-800 pt-1 font-semibold">
                Cliente: {payment.clientName}
              </p>
              <p className="text-slate-700">
                Atendió: {payment.sellerName}
              </p>
            </div>
          )}

          {/* Items if Sale */}
          {sale && (
            <div className="py-3 border-b border-dashed border-slate-400 space-y-2">
              <div className="grid grid-cols-12 font-bold text-[10px] uppercase border-b border-slate-300 pb-1">
                <span className="col-span-6">Concepto</span>
                <span className="col-span-2 text-center">Cant</span>
                <span className="col-span-4 text-right">Total</span>
              </div>
              {sale.items.map((item, idx) => (
                <div key={idx} className="grid grid-cols-12 text-[11px] leading-tight">
                  <span className="col-span-6 font-medium line-clamp-2">{item.name}</span>
                  <span className="col-span-2 text-center">{item.quantity}</span>
                  <span className="col-span-4 text-right">${item.total.toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}

          {/* Payment breakdown */}
          {sale && (
            <div className="py-3 space-y-1 text-right">
              <div className="flex justify-between text-slate-700">
                <span>Subtotal:</span>
                <span>${sale.subtotal.toLocaleString()} MXN</span>
              </div>
              {sale.discount > 0 && (
                <div className="flex justify-between text-red-600 font-bold">
                  <span>Descuento:</span>
                  <span>-${sale.discount.toLocaleString()} MXN</span>
                </div>
              )}
              <div className="flex justify-between font-extrabold text-sm text-slate-950 pt-1 border-t border-slate-400">
                <span>TOTAL:</span>
                <span>${sale.total.toLocaleString()} MXN</span>
              </div>
              <div className="flex justify-between text-[11px] text-slate-600 pt-1 uppercase">
                <span>Forma de Pago:</span>
                <span className="font-bold text-slate-800">{sale.paymentMethod}</span>
              </div>
            </div>
          )}

          {payment && (
            <div className="py-3 space-y-2 text-right">
              <div className="flex justify-between font-extrabold text-sm text-slate-950 pt-1 border-t border-slate-400">
                <span>MONTO ABONADO:</span>
                <span>${payment.amount.toLocaleString()} MXN</span>
              </div>
              <div className="flex justify-between text-[11px] text-slate-600 uppercase">
                <span>Forma de Pago:</span>
                <span className="font-bold text-slate-800">{payment.paymentMethod}</span>
              </div>
              {payment.notes && (
                <p className="text-[10px] text-slate-600 italic text-left pt-1">
                  Nota: {payment.notes}
                </p>
              )}
            </div>
          )}

          <div className="text-center pt-3 border-t border-dashed border-slate-400 text-[10px] text-slate-600 space-y-0.5">
            <p className="font-bold text-slate-800">¡Gracias por su preferencia!</p>
            <p>Conserve este comprobante para cualquier aclaración o garantía.</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-4 bg-[#0A0A0B] border-t border-[#222224] flex gap-3">
          <button
            onClick={handlePrint}
            className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition-colors shadow-lg shadow-red-600/30"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir Ticket</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2.5 bg-[#1A1A1C] hover:bg-[#222224] text-slate-300 font-medium rounded-xl text-xs transition-colors border border-[#222224]"
          >
            Cerrar
          </button>
        </div>

      </div>
    </div>
  );
};
