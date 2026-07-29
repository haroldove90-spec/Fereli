import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  DollarSign,
  CreditCard,
  AlertTriangle,
  TrendingUp,
  Award,
  Calendar,
  Layers,
  ArrowUpRight,
  UserX,
  FileSpreadsheet,
} from 'lucide-react';

export const ReportsModule: React.FC = () => {
  const { sales, products, clients, creditPayments } = useApp();
  const [period, setPeriod] = useState<'diario' | 'semanal' | 'mensual'>('diario');

  // Calculated Metrics
  const todayStr = new Date().toISOString().split('T')[0];

  const todaySales = sales
    .filter((s) => s.status === 'completada' && s.date.startsWith(todayStr))
    .reduce((acc, s) => acc + s.total, 0);

  const totalDebtToCollect = clients.reduce((acc, c) => acc + c.currentDebt, 0);

  const lowStockProducts = products.filter(
    (p) => p.category === 'refaccion' && p.stock <= p.minStock
  );

  // Income by Period
  const now = new Date();
  const getPeriodSales = () => {
    return sales.filter((s) => {
      if (s.status !== 'completada') return false;
      const saleDate = new Date(s.date);
      if (period === 'diario') {
        return saleDate.toDateString() === now.toDateString();
      } else if (period === 'semanal') {
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 3600 * 1000);
        return saleDate >= sevenDaysAgo;
      } else {
        return (
          saleDate.getMonth() === now.getMonth() &&
          saleDate.getFullYear() === now.getFullYear()
        );
      }
    });
  };

  const currentPeriodSalesList = getPeriodSales();
  const periodTotalIncome = currentPeriodSalesList.reduce((acc, s) => acc + s.total, 0);

  // Top Selling Items (Rotation)
  const productSalesMap: { [key: string]: { name: string; category: string; count: number; total: number } } = {};
  sales.forEach((sale) => {
    if (sale.status === 'completada') {
      sale.items.forEach((item) => {
        if (!productSalesMap[item.productId]) {
          productSalesMap[item.productId] = {
            name: item.name,
            category: item.sku.startsWith('SRV') ? 'Servicio' : 'Refacción',
            count: 0,
            total: 0,
          };
        }
        productSalesMap[item.productId].count += item.quantity;
        productSalesMap[item.productId].total += item.total;
      });
    }
  });

  const topSellingList = Object.values(productSalesMap).sort((a, b) => b.count - a.count);

  // Cartera Vencida Summary
  const blockedClientsList = clients.filter((c) => c.isBlocked || c.currentDebt > c.creditLimit * 0.8);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#111113] p-5 rounded-2xl border border-[#222224]">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-red-500" />
            <span>Módulo de Reportes y Analítica</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Supervisión estratégica de ventas, cartera de crédito e inventarios para Osvaldo Arellano.
          </p>
        </div>

        {/* Period Selector */}
        <div className="flex bg-[#0A0A0B] p-1 rounded-xl border border-[#222224]">
          {(['diario', 'semanal', 'mensual'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
                period === p
                  ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* 1. TABLERO GENERAL (KPi Cards) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Today Sales */}
        <div className="bg-[#111113] border border-[#222224] p-5 rounded-2xl relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Ventas del Día
              </p>
              <h3 className="text-2xl font-black text-white mt-2">
                ${todaySales.toLocaleString()} <span className="text-xs text-slate-400 font-normal">MXN</span>
              </h3>
            </div>
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-3 flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
            <span>Actualizado en tiempo real</span>
          </p>
        </div>

        {/* Total Debts to Collect */}
        <div className="bg-[#111113] border border-[#222224] p-5 rounded-2xl relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Deudas por Cobrar
              </p>
              <h3 className="text-2xl font-black text-amber-400 mt-2">
                ${totalDebtToCollect.toLocaleString()} <span className="text-xs text-slate-400 font-normal">MXN</span>
              </h3>
            </div>
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl">
              <CreditCard className="w-6 h-6" />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-3">
            Total en créditos otorgados a clientes
          </p>
        </div>

        {/* Low Stock Alert */}
        <div className="bg-[#111113] border border-[#222224] p-5 rounded-2xl relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Stock Bajo
              </p>
              <h3 className="text-2xl font-black text-red-400 mt-2">
                {lowStockProducts.length} <span className="text-xs text-slate-400 font-normal">Productos</span>
              </h3>
            </div>
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl">
              <AlertTriangle className="w-6 h-6" />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-3">
            Refacciones por debajo del stock mínimo
          </p>
        </div>
      </div>

      {/* 2. REPORTES FINANCIEROS Y DE CARTERA */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Desglose de Ingresos por Período */}
        <div className="bg-[#111113] border border-[#222224] rounded-2xl p-5 space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-[#222224]">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-red-400" />
              <span>Desglose Financiero ({period.toUpperCase()})</span>
            </h3>
            <span className="text-xs font-bold text-red-400 bg-red-950/60 px-2.5 py-1 rounded-lg border border-red-800/40">
              Total: ${periodTotalIncome.toLocaleString()} MXN
            </span>
          </div>

          {currentPeriodSalesList.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-8">
              No hay ventas registradas en este período.
            </p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {currentPeriodSalesList.map((sale) => (
                <div
                  key={sale.id}
                  className="flex items-center justify-between p-3 bg-[#0A0A0B] border border-[#222224] rounded-xl text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2 font-bold text-slate-200">
                      <span>{sale.folio}</span>
                      <span className="text-[10px] text-slate-400 font-normal">
                        ({sale.sellerName})
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400">
                      {new Date(sale.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {sale.paymentMethod.toUpperCase()}
                    </p>
                  </div>
                  <div className="text-right font-bold text-emerald-400">
                    ${sale.total.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Reporte de Lo Más Vendido */}
        <div className="bg-[#111113] border border-[#222224] rounded-2xl p-5 space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-[#222224]">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" />
              <span>Lo Más Vendido (Mayor Rotación)</span>
            </h3>
          </div>

          {topSellingList.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-8">Sin historial de rotación.</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {topSellingList.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 bg-[#0A0A0B] border border-[#222224] rounded-xl text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-lg bg-[#1A1A1C] text-red-400 font-bold flex items-center justify-center text-xs border border-[#222224]">
                      #{idx + 1}
                    </span>
                    <div>
                      <p className="font-bold text-slate-200">{item.name}</p>
                      <span className="text-[10px] text-slate-400">{item.category}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-black text-white">{item.count} un.</span>
                    <p className="text-[10px] text-emerald-400 font-medium">
                      ${item.total.toLocaleString()} MXN
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* 3. REPORTE DE CARTERA VENCIDA */}
      <div className="bg-[#111113] border border-[#222224] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 pb-3 border-b border-[#222224]">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <UserX className="w-4 h-4 text-red-400" />
              <span>Reporte de Cartera Vencida y Riesgo de Crédito</span>
            </h3>
            <p className="text-xs text-slate-400">
              Clientes en estado moroso o con sobregiro de límite autorizado.
            </p>
          </div>
          <div className="text-xs font-bold text-red-400 bg-red-950/60 px-3 py-1.5 rounded-xl border border-red-800/40">
            Total Cartera Vencida: ${totalDebtToCollect.toLocaleString()} MXN
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {clients.map((client) => {
            const percentage = Math.min(100, Math.round((client.currentDebt / client.creditLimit) * 100));
            return (
              <div
                key={client.id}
                className={`p-4 rounded-xl border transition-all ${
                  client.isBlocked
                    ? 'bg-red-950/30 border-red-800/50'
                    : 'bg-[#0A0A0B] border-[#222224]'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-slate-200 text-sm">{client.name}</p>
                      {client.isBlocked && (
                        <span className="text-[10px] bg-red-600 text-white font-extrabold px-2 py-0.5 rounded-full uppercase">
                          Bloqueado
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">{client.carModel}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-extrabold text-amber-400">
                      ${client.currentDebt.toLocaleString()} MXN
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Límite: ${client.creditLimit.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-[#1A1A1C] h-1.5 rounded-full mt-3 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      client.isBlocked
                        ? 'bg-red-500'
                        : percentage > 80
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
