import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Search, Car, AlertTriangle, CheckCircle, Package } from 'lucide-react';

export const InventoryLookupModule: React.FC = () => {
  const { products } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrandFilter, setSelectedBrandFilter] = useState<string>('all');

  // Extract unique car brand keywords
  const brandsList = Array.from(
    new Set(products.map((p) => p.brand).filter(Boolean))
  );

  const filteredProducts = products.filter((p) => {
    const matchesBrand =
      selectedBrandFilter === 'all' ||
      p.brand.toLowerCase() === selectedBrandFilter.toLowerCase();
    const matchesQuery =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.compatibilities.some((c) => c.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesBrand && matchesQuery;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-[#111113] p-5 rounded-2xl border border-[#222224]">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Search className="w-6 h-6 text-red-500" />
          <span>Consulta de Inventario y Compatibilidad</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Búsqueda ultrarrápida de existencias, precios al público y marcas/modelos compatibles.
        </p>
      </div>

      {/* Search & Brand Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Escriba modelo de auto (ej. Nissan Versa, Jetta, Aveo) o nombre de refacción..."
            className="w-full pl-10 pr-4 py-3 bg-[#111113] border border-[#222224] rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500"
          />
        </div>

        <select
          value={selectedBrandFilter}
          onChange={(e) => setSelectedBrandFilter(e.target.value)}
          className="p-3 bg-[#111113] border border-[#222224] rounded-xl text-xs text-white font-medium"
        >
          <option value="all">Todas las Marcas de Refacciones</option>
          {brandsList.map((brand, idx) => (
            <option key={idx} value={brand}>
              {brand}
            </option>
          ))}
        </select>
      </div>

      {/* Results Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProducts.map((product) => {
          const isLow = product.category === 'refaccion' && product.stock <= product.minStock;
          const isOut = product.category === 'refaccion' && product.stock <= 0;

          return (
            <div
              key={product.id}
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                isOut
                  ? 'bg-[#0A0A0B]/60 border-[#222224] opacity-60'
                  : isLow
                  ? 'bg-[#111113] border-red-800/40'
                  : 'bg-[#111113] border-[#222224]'
              }`}
            >
              <div>
                <div className="flex justify-between items-start mb-2">
                  <span className="font-mono text-[10px] text-red-400 bg-red-950/60 px-2 py-0.5 rounded border border-red-800/50">
                    {product.sku}
                  </span>
                  {product.brand && (
                    <span className="text-[10px] bg-[#1A1A1C] text-slate-300 font-bold px-2 py-0.5 rounded border border-[#222224]">
                      {product.brand}
                    </span>
                  )}
                </div>

                <h3 className="font-bold text-white text-sm line-clamp-2">{product.name}</h3>

                {/* Compatibility tags */}
                <div className="mt-3 bg-[#0A0A0B] p-3 rounded-xl border border-[#222224]">
                  <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1 mb-1.5">
                    <Car className="w-3.5 h-3.5 text-red-400" /> Compatibilidad Garantizada:
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {product.compatibilities.map((comp, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] bg-[#111113] text-slate-300 px-2 py-0.5 rounded-md border border-[#222224]"
                      >
                        {comp}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-end mt-4 pt-3 border-t border-[#222224]">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase">Existencias</span>
                  {product.category === 'servicio' ? (
                    <p className="text-xs font-bold text-emerald-400">Servicio Disponible</p>
                  ) : (
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span
                        className={`text-base font-black ${
                          isOut ? 'text-red-400' : isLow ? 'text-amber-400' : 'text-emerald-400'
                        }`}
                      >
                        {product.stock} un.
                      </span>
                      {isLow && (
                        <span className="text-[10px] bg-red-950 border border-red-800 text-red-400 px-1.5 py-0.5 rounded font-bold">
                          Stock Bajo
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-500 uppercase">Precio Público</span>
                  <p className="text-lg font-black text-white">
                    ${product.price.toLocaleString()} <span className="text-xs font-normal text-slate-400">MXN</span>
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
