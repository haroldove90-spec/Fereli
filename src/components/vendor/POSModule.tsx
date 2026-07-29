import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Product, PaymentMethod, Sale } from '../../types';
import { TicketModal } from '../TicketModal';
import {
  ShoppingBag,
  Search,
  Plus,
  Minus,
  Trash2,
  DollarSign,
  CreditCard,
  Send,
  UserCheck,
  Percent,
  CheckCircle,
  AlertCircle,
  Vault,
  ArrowDownRight,
  Lock,
  Layers,
  Wrench,
  X,
} from 'lucide-react';

export const POSModule: React.FC = () => {
  const {
    products,
    clients,
    cart,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    processSale,
    cashSession,
    openCashRegister,
    addCashExpense,
    closeCashRegister,
    currentUser,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'refaccion' | 'servicio'>('all');

  // Checkout State
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('efectivo');
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [discountInput, setDiscountInput] = useState<number>(0);
  const [checkoutError, setCheckoutError] = useState<string>('');

  // Ticket Preview Modal
  const [generatedSale, setGeneratedSale] = useState<Sale | null>(null);

  // Cash Control Modals
  const [isCashModalOpen, setIsCashModalOpen] = useState(false);
  const [openingCashInput, setOpeningCashInput] = useState<number>(1500);

  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [expenseDesc, setExpenseDesc] = useState('');
  const [expenseAmount, setExpenseAmount] = useState(50);

  const [isCloseCashModalOpen, setIsCloseCashModalOpen] = useState(false);
  const [actualCashInput, setActualCashInput] = useState<number>(cashSession.expectedCash);
  const [closeResult, setCloseResult] = useState<{ expectedCash: number; difference: number } | null>(null);

  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.compatibilities.some((c) => c.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const cartSubtotal = cart.reduce((acc, item) => acc + item.total, 0);
  const cartTotal = Math.max(0, cartSubtotal - discountInput);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError('');

    if (cart.length === 0) {
      setCheckoutError('Agregue productos al carrito antes de cobrar.');
      return;
    }

    if (cashSession.status === 'cerrada' && paymentMethod === 'efectivo') {
      setCheckoutError('La caja está CERRADA. Abra la caja antes de registrar ventas en efectivo.');
      return;
    }

    const res = processSale(paymentMethod, discountInput, selectedClientId);

    if (res.success && res.sale) {
      setGeneratedSale(res.sale);
      setDiscountInput(0);
      setSelectedClientId('');
      setCheckoutError('');
    } else {
      setCheckoutError(res.error || 'Error al procesar la venta.');
    }
  };

  const handleOpenCash = (e: React.FormEvent) => {
    e.preventDefault();
    openCashRegister(Number(openingCashInput));
    setIsCashModalOpen(false);
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (expenseAmount > 0 && expenseDesc) {
      addCashExpense(expenseDesc, Number(expenseAmount));
      setExpenseDesc('');
      setExpenseAmount(50);
      setIsExpenseModalOpen(false);
    }
  };

  const handleCloseCash = (e: React.FormEvent) => {
    e.preventDefault();
    const res = closeCashRegister(Number(actualCashInput));
    setCloseResult(res);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Cash Control Panel */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#111113] p-5 rounded-2xl border border-[#222224]">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-red-500" />
            <span>Punto de Venta (POS) - Mostrador</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Captura de refacciones y servicios, cobro rápido y emisión de ticket.
          </p>
        </div>

        {/* Control de Caja Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {cashSession.status === 'cerrada' ? (
            <button
              onClick={() => setIsCashModalOpen(true)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-lg shadow-emerald-600/30"
            >
              <Vault className="w-4 h-4" />
              <span>Apertura de Caja</span>
            </button>
          ) : (
            <>
              <button
                onClick={() => setIsExpenseModalOpen(true)}
                className="px-3 py-2 bg-[#1A1A1C] hover:bg-[#222225] border border-[#222224] text-amber-400 font-semibold rounded-xl text-xs flex items-center gap-1.5 transition-colors"
              >
                <ArrowDownRight className="w-4 h-4" />
                <span>Salida / Gasto</span>
              </button>
              <button
                onClick={() => {
                  setActualCashInput(cashSession.expectedCash);
                  setIsCloseCashModalOpen(true);
                }}
                className="px-3.5 py-2 bg-[#1A1A1C] hover:bg-amber-950/50 border border-[#222224] text-slate-300 hover:text-amber-400 font-semibold rounded-xl text-xs flex items-center gap-1.5 transition-colors"
              >
                <Lock className="w-4 h-4" />
                <span>Arqueo / Cierre</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* POS MAIN LAYOUT (Left Catalog + Right Cart) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT CATALOG (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Search & Category Filter */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar refacción, servicio o compatibilidad..."
                className="w-full pl-10 pr-4 py-2.5 bg-[#111113] border border-[#222224] rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="flex bg-[#0A0A0B] p-1 rounded-xl border border-[#222224]">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  selectedCategory === 'all' ? 'bg-red-600 text-white shadow-md shadow-red-600/30' : 'text-slate-400'
                }`}
              >
                Todos
              </button>
              <button
                onClick={() => setSelectedCategory('refaccion')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  selectedCategory === 'refaccion' ? 'bg-red-600 text-white shadow-md shadow-red-600/30' : 'text-slate-400'
                }`}
              >
                Refacciones
              </button>
              <button
                onClick={() => setSelectedCategory('servicio')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  selectedCategory === 'servicio' ? 'bg-red-600 text-white shadow-md shadow-red-600/30' : 'text-slate-400'
                }`}
              >
                Servicios
              </button>
            </div>
          </div>

          {/* Product Items List Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[580px] overflow-y-auto pr-1">
            {filteredProducts.map((product) => {
              const isOutOfStock = product.category === 'refaccion' && product.stock <= 0;
              return (
                <button
                  key={product.id}
                  disabled={isOutOfStock}
                  onClick={() => addToCart(product)}
                  className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all duration-150 cursor-pointer ${
                    isOutOfStock
                      ? 'bg-[#0A0A0B]/50 border-[#222224] opacity-50 cursor-not-allowed'
                      : 'bg-[#111113] border-[#222224] hover:border-red-500/60 hover:bg-[#18181A] active:scale-98 shadow-md'
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <span className="font-mono text-[10px] text-red-400 bg-red-950/60 px-2 py-0.5 rounded border border-red-800/50">
                        {product.sku}
                      </span>
                      <span
                        className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                          product.category === 'refaccion'
                            ? 'bg-indigo-950 text-indigo-400'
                            : 'bg-emerald-950 text-emerald-400'
                        }`}
                      >
                        {product.category}
                      </span>
                    </div>

                    <h4 className="font-bold text-white text-xs line-clamp-2 mt-1">
                      {product.name}
                    </h4>

                    <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">
                      {product.compatibilities.join(', ')}
                    </p>
                  </div>

                  <div className="flex justify-between items-end mt-3 pt-2 border-t border-[#222224]">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase">Existencia</span>
                      <p
                        className={`font-extrabold text-xs ${
                          isOutOfStock
                            ? 'text-red-400'
                            : product.category === 'servicio'
                            ? 'text-slate-400'
                            : 'text-emerald-400'
                        }`}
                      >
                        {product.category === 'servicio' ? 'Disponible' : `${product.stock} un.`}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-sm font-black text-white">
                        ${product.price.toLocaleString()} MXN
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT CART & CHECKOUT PANEL (5 Cols) */}
        <div className="lg:col-span-5 bg-[#111113] border border-[#222224] rounded-2xl p-5 flex flex-col justify-between shadow-2xl">
          <div>
            <div className="flex justify-between items-center pb-3 border-b border-[#222224] mb-3">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-red-500" />
                <span>Carrito de Compra ({cart.length})</span>
              </h3>
              {cart.length > 0 && (
                <button
                  onClick={clearCart}
                  className="text-[11px] text-slate-400 hover:text-red-400 flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Vaciar
                </button>
              )}
            </div>

            {/* Cart Items List */}
            {cart.length === 0 ? (
              <div className="py-12 text-center text-slate-500 space-y-2">
                <ShoppingBag className="w-10 h-10 mx-auto opacity-30" />
                <p className="text-xs">El carrito está vacío.</p>
                <p className="text-[10px]">Haga clic en las refacciones o servicios del catálogo.</p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div
                    key={item.productId}
                    className="p-3 bg-[#0A0A0B] border border-[#222224] rounded-xl flex items-center justify-between text-xs"
                  >
                    <div className="flex-1 pr-2">
                      <p className="font-bold text-white line-clamp-1">{item.name}</p>
                      <p className="text-[10px] text-slate-400 font-mono">
                        ${item.price} c/u
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center bg-[#111113] border border-[#222224] rounded-lg">
                        <button
                          onClick={() => updateCartQuantity(item.productId, item.quantity - 1)}
                          className="p-1 hover:bg-[#1A1A1C] text-slate-300"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 font-bold text-white text-xs">{item.quantity}</span>
                        <button
                          onClick={() => updateCartQuantity(item.productId, item.quantity + 1)}
                          className="p-1 hover:bg-[#1A1A1C] text-slate-300"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="font-extrabold text-white w-16 text-right">
                        ${item.total.toLocaleString()}
                      </span>

                      <button
                        onClick={() => removeFromCart(item.productId)}
                        className="text-slate-500 hover:text-red-400 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* CHECKOUT SETTINGS FORM */}
          <form onSubmit={handleCheckout} className="space-y-3 pt-4 border-t border-[#222224] text-xs mt-4">
            {/* Payment Method Tabs */}
            <div>
              <label className="block text-slate-400 text-[11px] mb-1 font-bold">
                Forma de Pago
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: 'efectivo', label: 'Efectivo', icon: DollarSign },
                    { id: 'tarjeta', label: 'Tarjeta', icon: CreditCard },
                    { id: 'transferencia', label: 'Transferencia', icon: Send },
                    { id: 'credito', label: 'Crédito', icon: UserCheck },
                  ] as const
                ).map((m) => {
                  const Icon = m.icon;
                  const isSel = paymentMethod === m.id;
                  return (
                    <button
                      type="button"
                      key={m.id}
                      onClick={() => setPaymentMethod(m.id)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 justify-center border transition-all ${
                        isSel
                          ? 'bg-red-600 text-white border-red-500 shadow-md shadow-red-600/30'
                          : 'bg-[#0A0A0B] text-slate-400 border-[#222224] hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* If Credit selected -> Select Authorized Client */}
            {paymentMethod === 'credito' && (
              <div>
                <label className="block text-slate-400 text-[11px] mb-1 font-bold">
                  Seleccionar Cliente Autorizado a Crédito
                </label>
                <select
                  required
                  value={selectedClientId}
                  onChange={(e) => setSelectedClientId(e.target.value)}
                  className="w-full p-2.5 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white font-medium"
                >
                  <option value="">-- Seleccionar Cliente --</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id} disabled={c.isBlocked}>
                      {c.name} {c.isBlocked ? '(BLOQUEADO POR MORA)' : `(Deuda: $${c.currentDebt})`}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Discount field (Checking user permissions) */}
            {currentUser?.permissions.allowDiscounts && (
              <div>
                <label className="block text-slate-400 text-[11px] mb-1">
                  Descuento Directo ($ MXN)
                </label>
                <input
                  type="number"
                  min={0}
                  value={discountInput}
                  onChange={(e) => setDiscountInput(Number(e.target.value))}
                  placeholder="0.00"
                  className="w-full p-2 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white text-xs font-bold"
                />
              </div>
            )}

            {/* Error badge */}
            {checkoutError && (
              <div className="flex items-center gap-2 text-xs text-red-400 bg-red-950/50 p-2.5 rounded-xl border border-red-800/50">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{checkoutError}</span>
              </div>
            )}

            {/* Total breakdown */}
            <div className="bg-[#0A0A0B] p-3.5 rounded-xl border border-[#222224] space-y-1 text-right">
              <div className="flex justify-between text-slate-400 text-xs">
                <span>Subtotal:</span>
                <span>${cartSubtotal.toLocaleString()} MXN</span>
              </div>
              {discountInput > 0 && (
                <div className="flex justify-between text-red-400 text-xs font-bold">
                  <span>Descuento:</span>
                  <span>-${discountInput.toLocaleString()} MXN</span>
                </div>
              )}
              <div className="flex justify-between text-base font-black text-white pt-1 border-t border-[#222224]">
                <span>TOTAL A COBRAR:</span>
                <span className="text-emerald-400">${cartTotal.toLocaleString()} MXN</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={cart.length === 0}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-[#1A1A1C] disabled:text-slate-600 text-white font-extrabold rounded-xl text-sm flex items-center justify-center gap-2 transition-all shadow-xl shadow-emerald-600/30"
            >
              <CheckCircle className="w-5 h-5" />
              <span>Registrar Venta e Imprimir Ticket</span>
            </button>
          </form>

        </div>
      </div>

      {/* TICKET MODAL */}
      <TicketModal
        sale={generatedSale}
        onClose={() => setGeneratedSale(null)}
      />

      {/* OPEN CASH MODAL */}
      {isCashModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#111113] border border-[#222224] rounded-2xl w-full max-w-sm p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-[#222224]">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Vault className="w-5 h-5 text-emerald-400" />
                <span>Apertura de Caja Diario</span>
              </h3>
              <button
                onClick={() => setIsCashModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleOpenCash} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Fondo Inicial de Caja ($ MXN)</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={openingCashInput}
                  onChange={(e) => setOpeningCashInput(Number(e.target.value))}
                  className="w-full p-2.5 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white font-bold text-lg"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsCashModalOpen(false)}
                  className="flex-1 py-2.5 bg-[#1A1A1C] text-slate-300 font-semibold rounded-xl border border-[#222224]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl"
                >
                  Abrir Caja
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EXPENSE / SALIDA DE EFECTIVO MODAL */}
      {isExpenseModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#111113] border border-[#222224] rounded-2xl w-full max-w-sm p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-[#222224]">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ArrowDownRight className="w-5 h-5 text-amber-400" />
                <span>Registrar Salida de Efectivo</span>
              </h3>
              <button
                onClick={() => setIsExpenseModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddExpense} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Concepto o Gastos Menor</label>
                <input
                  type="text"
                  required
                  value={expenseDesc}
                  onChange={(e) => setExpenseDesc(e.target.value)}
                  placeholder="Ej: Compra de garrafón de agua"
                  className="w-full p-2.5 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Monto Retirado ($ MXN)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(Number(e.target.value))}
                  className="w-full p-2.5 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white font-bold"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsExpenseModalOpen(false)}
                  className="flex-1 py-2.5 bg-[#1A1A1C] text-slate-300 font-semibold rounded-xl border border-[#222224]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-xl"
                >
                  Registrar Salida
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ARQUEO DE CAJA Y CIERRE MODAL */}
      {isCloseCashModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#111113] border border-[#222224] rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-[#222224]">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Lock className="w-5 h-5 text-amber-400" />
                <span>Arqueo y Cierre Diario de Caja</span>
              </h3>
              <button
                onClick={() => {
                  setIsCloseCashModalOpen(false);
                  setCloseResult(null);
                }}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {closeResult ? (
              <div className="space-y-4 text-xs">
                <div className="p-4 bg-[#0A0A0B] rounded-xl border border-[#222224] text-center space-y-2">
                  <p className="text-slate-400">Arqueo Concluido</p>
                  <p className="text-xl font-bold text-white">
                    Esperado en Caja: ${closeResult.expectedCash.toLocaleString()} MXN
                  </p>
                  <div
                    className={`p-2 rounded-lg font-bold ${
                      closeResult.difference === 0
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                        : closeResult.difference > 0
                        ? 'bg-red-950 text-red-400 border border-red-800'
                        : 'bg-red-950 text-red-400 border border-red-800'
                    }`}
                  >
                    Diferencia: ${closeResult.difference.toLocaleString()} MXN
                  </div>
                </div>

                <button
                  onClick={() => {
                    setIsCloseCashModalOpen(false);
                    setCloseResult(null);
                  }}
                  className="w-full py-2.5 bg-red-600 text-white font-bold rounded-xl shadow-lg shadow-red-600/30"
                >
                  Entendido
                </button>
              </div>
            ) : (
              <form onSubmit={handleCloseCash} className="space-y-4 text-xs">
                <div className="bg-[#0A0A0B] p-3 rounded-xl border border-[#222224] space-y-1">
                  <p className="text-slate-400">Total Calculado Sistema:</p>
                  <p className="text-base font-bold text-emerald-400">
                    ${cashSession.expectedCash.toLocaleString()} MXN
                  </p>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Conteo Físico Real en Caja ($ MXN)</label>
                  <input
                    type="number"
                    required
                    value={actualCashInput}
                    onChange={(e) => setActualCashInput(Number(e.target.value))}
                    className="w-full p-2.5 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white font-bold text-lg"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsCloseCashModalOpen(false)}
                    className="flex-1 py-2.5 bg-[#1A1A1C] text-slate-300 font-semibold rounded-xl border border-[#222224]"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-xl"
                  >
                    Cerrar Caja
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
