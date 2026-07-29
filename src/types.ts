export type RoleType = 'admin' | 'vendedor';

export interface UserPermissions {
  allowDiscounts: boolean;
  allowCancelSale: boolean;
  allowStockAdjustment: boolean;
}

export interface User {
  id: string;
  name: string;
  role: RoleType;
  roleTitle: string;
  pin: string;
  avatarIcon: string;
  permissions: UserPermissions;
}

export type CategoryType = 'refaccion' | 'servicio';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: CategoryType;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  brand: string;
  compatibilities: string[];
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  carModel: string;
  creditLimit: number;
  currentDebt: number;
  isBlocked: boolean;
  notes?: string;
  createdAt: string;
}

export interface SaleItem {
  productId: string;
  sku: string;
  name: string;
  price: number;
  quantity: number;
  total: number;
}

export type PaymentMethod = 'efectivo' | 'tarjeta' | 'transferencia' | 'credito';

export interface Sale {
  id: string;
  folio: string;
  date: string;
  sellerId: string;
  sellerName: string;
  clientId?: string;
  clientName?: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: 'completada' | 'cancelada';
}

export interface CreditPayment {
  id: string;
  folio: string;
  clientId: string;
  clientName: string;
  date: string;
  amount: number;
  paymentMethod: 'efectivo' | 'tarjeta' | 'transferencia';
  sellerName: string;
  notes?: string;
}

export interface CashExpense {
  id: string;
  time: string;
  description: string;
  amount: number;
  registeredBy: string;
}

export interface CashRegisterSession {
  id: string;
  date: string;
  openedAt: string;
  closedAt?: string;
  openingCash: number;
  status: 'abierta' | 'cerrada';
  openedBy: string;
  closedBy?: string;
  expenses: CashExpense[];
  expectedCash: number;
  actualCash?: number;
  difference?: number;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  action: string;
  details: string;
  module: string;
}
