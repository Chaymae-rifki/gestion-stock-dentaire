
export interface Material {
  id: string;
  name: string;
  category: string;
  currentStock: number;
  alertThreshold: number;
  expiryDate?: Date;
  barcode?: string;
  image?: string;
  supplier: Supplier;
  lastUpdated: Date;
  status: 'ok' | 'low' | 'out' | 'expiring';
}

export interface Supplier {
  id: string;
  name: string;
  email: string;
  phone: string;
  address?: string;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  color: string;
}

export interface StockMovement {
  id: string;
  materialId: string;
  type: 'consumption' | 'addition' | 'expired' | 'adjustment';
  quantity: number;
  date: Date;
  reason?: string;
  userId: string;
}

export interface Alert {
  id: string;
  materialId: string;
  type: 'low_stock' | 'out_of_stock' | 'expiring' | 'expired';
  message: string;
  createdAt: Date;
  isRead: boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface Order {
  id: string;
  supplierId: string;
  items: OrderItem[];
  status: 'draft' | 'sent' | 'confirmed' | 'received';
  createdAt: Date;
  sentAt?: Date;
  expectedDelivery?: Date;
}

export interface OrderItem {
  materialId: string;
  quantity: number;
  unitPrice?: number;
}
