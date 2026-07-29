import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User,
  Product,
  Client,
  Sale,
  SaleItem,
  PaymentMethod,
  CreditPayment,
  CashRegisterSession,
  CashExpense,
  AuditLog,
  UserPermissions,
} from '../types';
import {
  INITIAL_USERS,
  INITIAL_PRODUCTS,
  INITIAL_CLIENTS,
  INITIAL_SALES,
  INITIAL_CASH_SESSION,
  INITIAL_AUDIT_LOGS,
} from '../data/initialData';

interface CartItem extends SaleItem {}

interface AppContextType {
  // Current user & Auth
  currentUser: User | null;
  loginWithPin: (userId: string, pin: string) => boolean;
  logout: () => void;

  // Master Data
  users: User[];
  products: Product[];
  clients: Client[];
  sales: Sale[];
  creditPayments: CreditPayment[];
  cashSession: CashRegisterSession;
  auditLogs: AuditLog[];

  // POS & Cart
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  processSale: (
    paymentMethod: PaymentMethod,
    discountAmount: number,
    clientId?: string
  ) => { success: boolean; sale?: Sale; error?: string };
  cancelSale: (saleId: string) => void;

  // Inventory Management
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  registerPurchase: (productId: string, quantityAdded: number, costPrice?: number) => void;
  adjustStock: (productId: string, newStock: number, reason: string) => void;

  // Clients & Credit
  addClient: (client: Omit<Client, 'id' | 'createdAt' | 'currentDebt' | 'isBlocked'>) => void;
  updateClient: (client: Client) => void;
  toggleClientBlock: (clientId: string) => void;
  registerCreditAbono: (
    clientId: string,
    amount: number,
    paymentMethod: 'efectivo' | 'tarjeta' | 'transferencia',
    notes?: string
  ) => { success: boolean; payment?: CreditPayment; error?: string };

  // Cash Register Control
  openCashRegister: (openingCash: number) => void;
  addCashExpense: (description: string, amount: number) => void;
  closeCashRegister: (actualCash: number) => { expectedCash: number; difference: number };

  // User Management & Permissions
  updateUserPin: (userId: string, newPin: string) => void;
  updateUserPermissions: (userId: string, newPermissions: UserPermissions) => void;

  // System
  resetToDefaults: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  CURRENT_USER: 'fereli_current_user',
  USERS: 'fereli_users_v2',
  PRODUCTS: 'fereli_products_v2',
  CLIENTS: 'fereli_clients_v2',
  SALES: 'fereli_sales_v2',
  PAYMENTS: 'fereli_payments_v2',
  CASH: 'fereli_cash_v2',
  LOGS: 'fereli_logs_v2',
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load state from localStorage or initial defaults
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return saved ? JSON.parse(saved) : null;
  });

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USERS);
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [clients, setClients] = useState<Client[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CLIENTS);
    return saved ? JSON.parse(saved) : INITIAL_CLIENTS;
  });

  const [sales, setSales] = useState<Sale[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SALES);
    return saved ? JSON.parse(saved) : INITIAL_SALES;
  });

  const [creditPayments, setCreditPayments] = useState<CreditPayment[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PAYMENTS);
    return saved ? JSON.parse(saved) : [];
  });

  const [cashSession, setCashSession] = useState<CashRegisterSession>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CASH);
    return saved ? JSON.parse(saved) : INITIAL_CASH_SESSION;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LOGS);
    return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
  });

  const [cart, setCart] = useState<CartItem[]>([]);

  // Sync to localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(creditPayments));
  }, [creditPayments]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CASH, JSON.stringify(cashSession));
  }, [cashSession]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(auditLogs));
  }, [auditLogs]);

  // Helper log activity
  const addLog = (action: string, details: string, moduleName: string) => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      userId: currentUser?.id || 'sys',
      userName: currentUser?.name || 'Sistema',
      action,
      details,
      module: moduleName,
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  // Auth functions
  const loginWithPin = (userId: string, pin: string): boolean => {
    const foundUser = users.find((u) => u.id === userId);
    if (foundUser && foundUser.pin === pin) {
      setCurrentUser(foundUser);
      addLog('Inicio de Sesión', `Acceso concedido a ${foundUser.name}`, 'Autenticación');
      return true;
    }
    return false;
  };

  const logout = () => {
    if (currentUser) {
      addLog('Cierre de Sesión', `El usuario ${currentUser.name} salió del sistema`, 'Autenticación');
    }
    setCurrentUser(null);
  };

  // Cart operations
  const addToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? {
                ...item,
                quantity: item.quantity + quantity,
                total: (item.quantity + quantity) * item.price,
              }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          sku: product.sku,
          name: product.name,
          price: product.price,
          quantity,
          total: product.price * quantity,
        },
      ];
    });
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, quantity, total: quantity * item.price }
          : item
      )
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const clearCart = () => {
    setCart([]);
  };

  // Process sale
  const processSale = (
    paymentMethod: PaymentMethod,
    discountAmount: number,
    clientId?: string
  ) => {
    if (cart.length === 0) {
      return { success: false, error: 'El carrito está vacío.' };
    }

    if (!currentUser) {
      return { success: false, error: 'Sin sesión activa.' };
    }

    let client: Client | undefined;
    if (paymentMethod === 'credito') {
      if (!clientId) {
        return { success: false, error: 'Para venta a crédito debe seleccionar un cliente.' };
      }
      client = clients.find((c) => c.id === clientId);
      if (!client) {
        return { success: false, error: 'Cliente no encontrado.' };
      }
      if (client.isBlocked) {
        return { success: false, error: `El cliente ${client.name} se encuentra BLOQUEADO para crédito por mora.` };
      }
    }

    const subtotal = cart.reduce((acc, item) => acc + item.total, 0);
    const total = Math.max(0, subtotal - discountAmount);

    if (paymentMethod === 'credito' && client) {
      if (client.currentDebt + total > client.creditLimit) {
        return {
          success: false,
          error: `Crédito insuficiente. Límite: $${client.creditLimit.toLocaleString()} | Deuda actual: $${client.currentDebt.toLocaleString()} | Intento: $${total.toLocaleString()}`,
        };
      }
    }

    // Deduct stock for refacciones
    setProducts((prev) =>
      prev.map((prod) => {
        const item = cart.find((i) => i.productId === prod.id);
        if (item && prod.category === 'refaccion') {
          return { ...prod, stock: Math.max(0, prod.stock - item.quantity) };
        }
        return prod;
      })
    );

    // Update client debt if credit
    if (paymentMethod === 'credito' && clientId) {
      setClients((prev) =>
        prev.map((c) =>
          c.id === clientId ? { ...c, currentDebt: c.currentDebt + total } : c
        )
      );
    }

    // Update cash register expected total if cash payment
    if (paymentMethod === 'efectivo' && cashSession.status === 'abierta') {
      setCashSession((prev) => ({
        ...prev,
        expectedCash: prev.expectedCash + total,
      }));
    }

    const folioNum = 1000 + sales.length + 1;
    const newSale: Sale = {
      id: `sal-${Date.now()}`,
      folio: `F-${folioNum}`,
      date: new Date().toISOString(),
      sellerId: currentUser.id,
      sellerName: currentUser.name,
      clientId: client?.id,
      clientName: client?.name,
      items: [...cart],
      subtotal,
      discount: discountAmount,
      total,
      paymentMethod,
      status: 'completada',
    };

    setSales((prev) => [newSale, ...prev]);
    clearCart();

    addLog(
      'Venta Realizada',
      `Folio ${newSale.folio} por $${total.toLocaleString()} MXN (${paymentMethod.toUpperCase()}) - ${cart.length} productos`,
      'Punto de Venta'
    );

    return { success: true, sale: newSale };
  };

  const cancelSale = (saleId: string) => {
    const sale = sales.find((s) => s.id === saleId);
    if (!sale || sale.status === 'cancelada') return;

    // Restore product stock
    setProducts((prev) =>
      prev.map((prod) => {
        const item = sale.items.find((i) => i.productId === prod.id);
        if (item && prod.category === 'refaccion') {
          return { ...prod, stock: prod.stock + item.quantity };
        }
        return prod;
      })
    );

    // Revert debt if credit
    if (sale.paymentMethod === 'credito' && sale.clientId) {
      setClients((prev) =>
        prev.map((c) =>
          c.id === sale.clientId
            ? { ...c, currentDebt: Math.max(0, c.currentDebt - sale.total) }
            : c
        )
      );
    }

    // Mark sale as cancelled
    setSales((prev) =>
      prev.map((s) => (s.id === saleId ? { ...s, status: 'cancelada' } : s))
    );

    addLog('Cancelación de Venta', `Cancelada venta Folio ${sale.folio} por $${sale.total.toLocaleString()}`, 'Punto de Venta');
  };

  // Inventory functions
  const addProduct = (prodData: Omit<Product, 'id'>) => {
    const newProd: Product = {
      ...prodData,
      id: `prod-${Date.now()}`,
    };
    setProducts((prev) => [newProd, ...prev]);
    addLog('Alta de Producto', `Agregado producto/servicio: ${newProd.name} (SKU: ${newProd.sku})`, 'Inventario');
  };

  const updateProduct = (updated: Product) => {
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    addLog('Edición de Producto', `Modificado: ${updated.name}`, 'Inventario');
  };

  const deleteProduct = (productId: string) => {
    const prod = products.find((p) => p.id === productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    if (prod) {
      addLog('Baja de Producto', `Eliminado: ${prod.name}`, 'Inventario');
    }
  };

  const registerPurchase = (productId: string, quantityAdded: number, costPrice?: number) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === productId) {
          return {
            ...p,
            stock: p.stock + quantityAdded,
            cost: costPrice !== undefined ? costPrice : p.cost,
          };
        }
        return p;
      })
    );
    const prod = products.find((p) => p.id === productId);
    addLog('Entrada de Mercancía', `+${quantityAdded} unidades registradas para ${prod?.name || productId}`, 'Inventario');
  };

  const adjustStock = (productId: string, newStock: number, reason: string) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    const oldStock = prod.stock;
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, stock: newStock } : p))
    );
    addLog('Ajuste de Inventario', `Ajuste en ${prod.name}: ${oldStock} ➔ ${newStock} units. Motivo: ${reason}`, 'Inventario');
  };

  // Client & Credit operations
  const addClient = (cData: Omit<Client, 'id' | 'createdAt' | 'currentDebt' | 'isBlocked'>) => {
    const newC: Client = {
      ...cData,
      id: `cli-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      currentDebt: 0,
      isBlocked: false,
    };
    setClients((prev) => [newC, ...prev]);
    addLog('Alta de Cliente', `Creado cliente: ${newC.name} con límite de $${newC.creditLimit.toLocaleString()}`, 'Clientes');
  };

  const updateClient = (updated: Client) => {
    setClients((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    addLog('Edición de Cliente', `Actualizada ficha de: ${updated.name}`, 'Clientes');
  };

  const toggleClientBlock = (clientId: string) => {
    setClients((prev) =>
      prev.map((c) => {
        if (c.id === clientId) {
          const nextBlocked = !c.isBlocked;
          addLog('Bloqueo de Crédito', `${nextBlocked ? 'BLOQUEADO' : 'DESBLOQUEADO'} crédito para cliente: ${c.name}`, 'Clientes');
          return { ...c, isBlocked: nextBlocked };
        }
        return c;
      })
    );
  };

  const registerCreditAbono = (
    clientId: string,
    amount: number,
    paymentMethod: 'efectivo' | 'tarjeta' | 'transferencia',
    notes?: string
  ) => {
    const client = clients.find((c) => c.id === clientId);
    if (!client) {
      return { success: false, error: 'Cliente no encontrado' };
    }

    if (amount <= 0) {
      return { success: false, error: 'El monto del abono debe ser mayor a cero' };
    }

    // Reduce client debt
    setClients((prev) =>
      prev.map((c) =>
        c.id === clientId ? { ...c, currentDebt: Math.max(0, c.currentDebt - amount) } : c
      )
    );

    // Increase cash session if payment in cash
    if (paymentMethod === 'efectivo' && cashSession.status === 'abierta') {
      setCashSession((prev) => ({
        ...prev,
        expectedCash: prev.expectedCash + amount,
      }));
    }

    const folioNum = 500 + creditPayments.length + 1;
    const newPayment: CreditPayment = {
      id: `pay-${Date.now()}`,
      folio: `AB-${folioNum}`,
      clientId: client.id,
      clientName: client.name,
      date: new Date().toISOString(),
      amount,
      paymentMethod,
      sellerName: currentUser?.name || 'Vendedor',
      notes,
    };

    setCreditPayments((prev) => [newPayment, ...prev]);
    addLog('Recepción de Abono', `Abono de $${amount.toLocaleString()} a deuda de ${client.name} (Folio ${newPayment.folio})`, 'Créditos');

    return { success: true, payment: newPayment };
  };

  // Cash Register Operations
  const openCashRegister = (openingCash: number) => {
    setCashSession({
      id: `cash-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      openedAt: new Date().toISOString(),
      openingCash,
      status: 'abierta',
      openedBy: currentUser?.name || 'Vendedor',
      expenses: [],
      expectedCash: openingCash,
    });
    addLog('Apertura de Caja', `Caja abierta con fondo inicial de $${openingCash.toLocaleString()} MXN`, 'Punto de Venta');
  };

  const addCashExpense = (description: string, amount: number) => {
    const newExpense: CashExpense = {
      id: `exp-${Date.now()}`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      description,
      amount,
      registeredBy: currentUser?.name || 'Empleado',
    };

    setCashSession((prev) => ({
      ...prev,
      expenses: [newExpense, ...prev.expenses],
      expectedCash: prev.expectedCash - amount,
    }));

    addLog('Salida de Efectivo', `Retiro de caja por $${amount.toLocaleString()}: ${description}`, 'Punto de Venta');
  };

  const closeCashRegister = (actualCash: number) => {
    const expected = cashSession.expectedCash;
    const diff = actualCash - expected;

    setCashSession((prev) => ({
      ...prev,
      status: 'cerrada',
      closedAt: new Date().toISOString(),
      closedBy: currentUser?.name || 'Administrador',
      actualCash,
      difference: diff,
    }));

    addLog(
      'Cierre de Caja (Arqueo)',
      `Cierre realizado. Esperado: $${expected.toLocaleString()} | Físico: $${actualCash.toLocaleString()} | Dif: $${diff.toLocaleString()}`,
      'Punto de Venta'
    );

    return { expectedCash: expected, difference: diff };
  };

  // User & permissions
  const updateUserPin = (userId: string, newPin: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, pin: newPin } : u))
    );
    addLog('Cambio de PIN', `Modificada clave PIN de acceso para usuario ${userId}`, 'Configuración');
  };

  const updateUserPermissions = (userId: string, newPermissions: UserPermissions) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, permissions: newPermissions } : u))
    );
    addLog('Modificación de Permisos', `Actualizados permisos de seguridad para usuario ${userId}`, 'Configuración');
  };

  const resetToDefaults = () => {
    setUsers(INITIAL_USERS);
    setProducts(INITIAL_PRODUCTS);
    setClients(INITIAL_CLIENTS);
    setSales(INITIAL_SALES);
    setCreditPayments([]);
    setCashSession(INITIAL_CASH_SESSION);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setCurrentUser(null);
    localStorage.clear();
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        loginWithPin,
        logout,
        users,
        products,
        clients,
        sales,
        creditPayments,
        cashSession,
        auditLogs,
        cart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        processSale,
        cancelSale,
        addProduct,
        updateProduct,
        deleteProduct,
        registerPurchase,
        adjustStock,
        addClient,
        updateClient,
        toggleClientBlock,
        registerCreditAbono,
        openCashRegister,
        addCashExpense,
        closeCashRegister,
        updateUserPin,
        updateUserPermissions,
        resetToDefaults,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
