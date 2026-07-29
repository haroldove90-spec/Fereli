import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Product, CategoryType } from '../../types';
import {
  Package,
  Plus,
  Search,
  Edit2,
  Trash2,
  PlusCircle,
  SlidersHorizontal,
  AlertTriangle,
  X,
  Check,
  Tag,
  Boxes,
  ArrowUpRight,
  ShieldAlert,
} from 'lucide-react';

export const InventoryMgmtModule: React.FC = () => {
  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    registerPurchase,
    adjustStock,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<'all' | 'refaccion' | 'servicio'>('all');

  // Modals
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);
  const [selectedProductForPurchase, setSelectedProductForPurchase] = useState<Product | null>(null);
  const [purchaseQuantity, setPurchaseQuantity] = useState(1);
  const [purchaseCost, setPurchaseCost] = useState(0);

  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [selectedProductForAdjust, setSelectedProductForAdjust] = useState<Product | null>(null);
  const [adjustNewStock, setAdjustNewStock] = useState(0);
  const [adjustReason, setAdjustReason] = useState('Garantía');

  // Product Form State
  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    category: 'refaccion' as CategoryType,
    price: 0,
    cost: 0,
    stock: 0,
    minStock: 5,
    brand: '',
    compatibilities: '',
  });

  const filteredProducts = products.filter((p) => {
    const matchesCategory = filterCategory === 'all' || p.category === filterCategory;
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.compatibilities.some((c) => c.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleOpenProductModal = (prod?: Product) => {
    if (prod) {
      setEditingProduct(prod);
      setFormData({
        sku: prod.sku,
        name: prod.name,
        category: prod.category,
        price: prod.price,
        cost: prod.cost,
        stock: prod.stock,
        minStock: prod.minStock,
        brand: prod.brand,
        compatibilities: prod.compatibilities.join(', '),
      });
    } else {
      setEditingProduct(null);
      setFormData({
        sku: `REF-${Math.floor(1000 + Math.random() * 9000)}`,
        name: '',
        category: 'refaccion',
        price: 0,
        cost: 0,
        stock: 10,
        minStock: 5,
        brand: '',
        compatibilities: 'Universal',
      });
    }
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const compatList = formData.compatibilities
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingProduct) {
      updateProduct({
        ...editingProduct,
        sku: formData.sku,
        name: formData.name,
        category: formData.category,
        price: Number(formData.price),
        cost: Number(formData.cost),
        stock: Number(formData.stock),
        minStock: Number(formData.minStock),
        brand: formData.brand,
        compatibilities: compatList,
      });
    } else {
      addProduct({
        sku: formData.sku,
        name: formData.name,
        category: formData.category,
        price: Number(formData.price),
        cost: Number(formData.cost),
        stock: Number(formData.stock),
        minStock: Number(formData.minStock),
        brand: formData.brand,
        compatibilities: compatList,
      });
    }

    setIsProductModalOpen(false);
  };

  // Purchase Entry Handler
  const handleOpenPurchaseModal = (prod: Product) => {
    setSelectedProductForPurchase(prod);
    setPurchaseQuantity(5);
    setPurchaseCost(prod.cost);
    setIsPurchaseModalOpen(true);
  };

  const handleSavePurchase = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedProductForPurchase) {
      registerPurchase(selectedProductForPurchase.id, Number(purchaseQuantity), Number(purchaseCost));
    }
    setIsPurchaseModalOpen(false);
  };

  // Stock Adjust Handler
  const handleOpenAdjustModal = (prod: Product) => {
    setSelectedProductForAdjust(prod);
    setAdjustNewStock(prod.stock);
    setAdjustReason('Garantía / Merma');
    setIsAdjustModalOpen(true);
  };

  const handleSaveAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedProductForAdjust) {
      adjustStock(selectedProductForAdjust.id, Number(adjustNewStock), adjustReason);
    }
    setIsAdjustModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#111113] p-5 rounded-2xl border border-[#222224]">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Package className="w-6 h-6 text-red-500" />
            <span>Gestión Avanzada de Inventario</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Catálogo completo, registro de compras, control de stock mínimo y ajustes.
          </p>
        </div>

        <button
          onClick={() => handleOpenProductModal()}
          className="px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-xl text-xs flex items-center gap-2 transition-all shadow-lg shadow-red-600/30"
        >
          <Plus className="w-4 h-4" />
          <span>Alta de Producto / Servicio</span>
        </button>
      </div>

      {/* Filters & Search Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nombre, SKU, marca o compatibilidad..."
            className="w-full pl-10 pr-4 py-2.5 bg-[#111113] border border-[#222224] rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500"
          />
        </div>

        <div className="flex bg-[#111113] p-1 rounded-xl border border-[#222224] w-full md:w-auto justify-center">
          <button
            onClick={() => setFilterCategory('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              filterCategory === 'all' ? 'bg-red-600 text-white' : 'text-slate-400'
            }`}
          >
            Todos ({products.length})
          </button>
          <button
            onClick={() => setFilterCategory('refaccion')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              filterCategory === 'refaccion' ? 'bg-red-600 text-white' : 'text-slate-400'
            }`}
          >
            Refacciones
          </button>
          <button
            onClick={() => setFilterCategory('servicio')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              filterCategory === 'servicio' ? 'bg-red-600 text-white' : 'text-slate-400'
            }`}
          >
            Servicios
          </button>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-[#111113] border border-[#222224] rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0A0A0B] text-slate-400 font-bold uppercase tracking-wider border-b border-[#222224]">
              <tr>
                <th className="p-4">SKU / Producto</th>
                <th className="p-4">Categoría</th>
                <th className="p-4">Precio Público</th>
                <th className="p-4">Costo Neto</th>
                <th className="p-4">Stock Actual</th>
                <th className="p-4">Compatibilidades</th>
                <th className="p-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#222224] text-slate-300">
              {filteredProducts.map((prod) => {
                const isLowStock = prod.category === 'refaccion' && prod.stock <= prod.minStock;
                return (
                  <tr key={prod.id} className="hover:bg-[#1A1A1C] transition-colors">
                    <td className="p-4">
                      <p className="font-bold text-white text-sm">{prod.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="font-mono text-[10px] text-red-400 bg-red-950/60 px-2 py-0.5 rounded border border-red-800/50">
                          {prod.sku}
                        </span>
                        {prod.brand && (
                          <span className="text-[10px] text-slate-400">{prod.brand}</span>
                        )}
                      </div>
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                          prod.category === 'refaccion'
                            ? 'bg-indigo-950 text-indigo-400 border border-indigo-800/50'
                            : 'bg-emerald-950 text-emerald-400 border border-emerald-800/50'
                        }`}
                      >
                        {prod.category}
                      </span>
                    </td>

                    <td className="p-4 font-bold text-white text-sm">
                      ${prod.price.toLocaleString()} MXN
                    </td>

                    <td className="p-4 text-slate-400">
                      ${prod.cost.toLocaleString()} MXN
                    </td>

                    <td className="p-4">
                      {prod.category === 'servicio' ? (
                        <span className="text-slate-500 font-medium">Servicio Continuo</span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-black text-sm ${
                              isLowStock ? 'text-red-400' : 'text-emerald-400'
                            }`}
                          >
                            {prod.stock} un.
                          </span>
                          {isLowStock && (
                            <span className="flex items-center gap-1 text-[10px] bg-red-950 border border-red-800 text-red-400 px-2 py-0.5 rounded-full font-bold">
                              <AlertTriangle className="w-3 h-3" /> Mín. {prod.minStock}
                            </span>
                          )}
                        </div>
                      )}
                    </td>

                    <td className="p-4 max-w-xs">
                      <p className="text-[11px] text-slate-400 line-clamp-2">
                        {prod.compatibilities.join(', ')}
                      </p>
                    </td>

                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {prod.category === 'refaccion' && (
                          <>
                            <button
                              onClick={() => handleOpenPurchaseModal(prod)}
                              title="Registrar Compra / Entrada de Stock"
                              className="p-1.5 bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-400 rounded-lg transition-colors"
                            >
                              <PlusCircle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleOpenAdjustModal(prod)}
                              title="Ajuste Manual de Inventario"
                              className="p-1.5 bg-amber-950 hover:bg-amber-900 border border-amber-800 text-amber-400 rounded-lg transition-colors"
                            >
                              <SlidersHorizontal className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => handleOpenProductModal(prod)}
                          title="Editar Ficha"
                          className="p-1.5 bg-[#1A1A1C] hover:bg-[#222225] text-slate-300 rounded-lg transition-colors border border-[#222224]"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteProduct(prod.id)}
                          title="Eliminar"
                          className="p-1.5 bg-[#1A1A1C] hover:bg-red-900/50 text-slate-400 hover:text-red-400 rounded-lg transition-colors border border-[#222224]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE / EDIT PRODUCT MODAL */}
      {isProductModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#111113] border border-[#222224] rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-[#222224]">
              <h3 className="text-base font-bold text-white">
                {editingProduct ? 'Editar Producto / Servicio' : 'Nuevo Producto o Servicio'}
              </h3>
              <button
                onClick={() => setIsProductModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">SKU / Código</label>
                  <input
                    type="text"
                    required
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    className="w-full p-2.5 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Categoría</label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value as CategoryType })
                    }
                    className="w-full p-2.5 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white"
                  >
                    <option value="refaccion">Refacción / Refaccionamiento</option>
                    <option value="servicio">Servicio / Mano de Obra</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Nombre Descripción</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ej: Aceite Sintético 5W-30 Mobil 1L"
                  className="w-full p-2.5 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Precio Venta ($)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                    className="w-full p-2.5 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Costo Proveedor ($)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formData.cost}
                    onChange={(e) => setFormData({ ...formData, cost: Number(e.target.value) })}
                    className="w-full p-2.5 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white"
                  />
                </div>
              </div>

              {formData.category === 'refaccion' && (
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Stock Inicial</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                      className="w-full p-2.5 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Stock Mínimo</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={formData.minStock}
                      onChange={(e) =>
                        setFormData({ ...formData, minStock: Number(e.target.value) })
                      }
                      className="w-full p-2.5 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white text-red-400 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Marca</label>
                    <input
                      type="text"
                      value={formData.brand}
                      onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                      placeholder="Ej: Mobil"
                      className="w-full p-2.5 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-slate-400 mb-1">
                  Compatibilidades (Separadas por coma)
                </label>
                <input
                  type="text"
                  value={formData.compatibilities}
                  onChange={(e) => setFormData({ ...formData, compatibilities: e.target.value })}
                  placeholder="Nissan Versa 2012-2022, Nissan March, Toyota Corolla"
                  className="w-full p-2.5 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white"
                />
              </div>

              <div className="flex gap-2 pt-3 border-t border-[#222224]">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="flex-1 py-2.5 bg-[#1A1A1C] hover:bg-[#222225] text-slate-300 font-semibold rounded-xl border border-[#222224]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-xl shadow-lg shadow-red-600/30"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REGISTER PURCHASE / ENTRADAS MODAL */}
      {isPurchaseModalOpen && selectedProductForPurchase && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#111113] border border-[#222224] rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-[#222224]">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-emerald-400" />
                <span>Entrada por Compra a Proveedor</span>
              </h3>
              <button
                onClick={() => setIsPurchaseModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#0A0A0B] p-3 rounded-xl border border-[#222224] text-xs">
              <p className="font-bold text-white">{selectedProductForPurchase.name}</p>
              <p className="text-slate-400 text-[11px] mt-0.5">
                Stock actual: <span className="text-white font-bold">{selectedProductForPurchase.stock} un.</span>
              </p>
            </div>

            <form onSubmit={handleSavePurchase} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Cantidad Ingresada (+)</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={purchaseQuantity}
                  onChange={(e) => setPurchaseQuantity(Number(e.target.value))}
                  className="w-full p-2.5 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white font-bold text-base"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Costo Unitario Compra ($)</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={purchaseCost}
                  onChange={(e) => setPurchaseCost(Number(e.target.value))}
                  className="w-full p-2.5 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white font-mono"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPurchaseModalOpen(false)}
                  className="flex-1 py-2.5 bg-[#1A1A1C] hover:bg-[#222225] text-slate-300 font-semibold rounded-xl border border-[#222224]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl shadow-lg shadow-emerald-600/30"
                >
                  Confirmar Entrada
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADJUST STOCK MODAL */}
      {isAdjustModalOpen && selectedProductForAdjust && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#111113] border border-[#222224] rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-[#222224]">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-amber-400" />
                <span>Ajuste Manual de Inventario</span>
              </h3>
              <button
                onClick={() => setIsAdjustModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#0A0A0B] p-3 rounded-xl border border-[#222224] text-xs">
              <p className="font-bold text-white">{selectedProductForAdjust.name}</p>
              <p className="text-slate-400 text-[11px] mt-0.5">
                Stock anterior: <span className="text-amber-400 font-bold">{selectedProductForAdjust.stock} un.</span>
              </p>
            </div>

            <form onSubmit={handleSaveAdjust} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Nuevo Stock Real Correcto</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={adjustNewStock}
                  onChange={(e) => setAdjustNewStock(Number(e.target.value))}
                  className="w-full p-2.5 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white font-bold text-base"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Motivo del Ajuste</label>
                <select
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  className="w-full p-2.5 bg-[#0A0A0B] border border-[#222224] rounded-xl text-white"
                >
                  <option value="Merma por daño o ruptura">Merma por daño o ruptura</option>
                  <option value="Garantía de cliente sustituida">Garantía de cliente sustituida</option>
                  <option value="Discrepancia en conteo físico">Discrepancia en conteo físico</option>
                  <option value="Devolución de proveedor">Devolución de proveedor</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAdjustModalOpen(false)}
                  className="flex-1 py-2.5 bg-[#1A1A1C] hover:bg-[#222225] text-slate-300 font-semibold rounded-xl border border-[#222224]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-xl shadow-lg shadow-amber-600/30"
                >
                  Aplicar Ajuste
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
