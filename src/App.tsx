import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { HomeRoleSelector } from './components/HomeRoleSelector';
import { Navigation, NavTab } from './components/Navigation';

// Admin Modules
import { ReportsModule } from './components/admin/ReportsModule';
import { InventoryMgmtModule } from './components/admin/InventoryMgmtModule';
import { ClientsCreditModule } from './components/admin/ClientsCreditModule';
import { ConfigEmployeesModule } from './components/admin/ConfigEmployeesModule';

// Vendor Modules
import { POSModule } from './components/vendor/POSModule';
import { InventoryLookupModule } from './components/vendor/InventoryLookupModule';
import { CreditOperationsModule } from './components/vendor/CreditOperationsModule';

function MainLayout() {
  const { currentUser } = useApp();

  // Active tab state
  const [activeTab, setActiveTab] = useState<NavTab>(() => {
    return currentUser?.role === 'admin' ? 'reportes' : 'pos';
  });

  // If no active user, show minimal Home Role Selector (NO HEADER, only logo & role cards)
  if (!currentUser) {
    return <HomeRoleSelector />;
  }

  return (
    <div className="min-h-screen bg-black text-slate-100 flex flex-col font-sans selection:bg-red-600 selection:text-white">
      {/* Top Header & Navigation Bar (Left Sidebar on Desktop, Bottom Bar on Mobile/Tablet) */}
      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <main className="flex-1 md:pl-64 p-4 md:p-8 max-w-7xl w-full mx-auto pb-20 md:pb-8 bg-black">
        {activeTab === 'reportes' && <ReportsModule />}
        {activeTab === 'inventario-admin' && <InventoryMgmtModule />}
        {activeTab === 'clientes-admin' && <ClientsCreditModule />}
        {activeTab === 'config-admin' && <ConfigEmployeesModule />}
        {activeTab === 'pos' && <POSModule />}
        {activeTab === 'inventario-consulta' && <InventoryLookupModule />}
        {activeTab === 'creditos-abonos' && <CreditOperationsModule />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
