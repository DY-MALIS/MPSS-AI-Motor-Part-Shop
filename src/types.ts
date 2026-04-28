/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Part {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  cost: number;
  stock: number;
  rackNo: string;
  vendorId: string;
  minThreshold: number; // JIT calculated
  avgWeeklySales: number;
  procurementDays: number;
  description: string;
  descriptionKh?: string;
  compatibleModels: string[];
  createdAt: number;
}

export interface Vendor {
  id: string;
  name: string;
  contactName: string;
  phone: string;
  email: string;
  address: string;
}

export interface Sale {
  id: string;
  partId: string;
  quantity: number;
  totalAmount: number;
  timestamp: number;
  clerkId: string;
}

export interface InvoiceItem {
  id: string;
  invoiceId: string;
  partId: string;
  partName: string;
  quantity: number;
  unitPrice: number;
}

export interface Invoice {
  id: string;
  totalAmount: number;
  itemCount: number;
  clerkId: string;
  timestamp: number;
  items?: InvoiceItem[];
}

export interface ReorderRequest {
  id: string;
  partId: string;
  quantity: number;
  status: 'pending' | 'ordered' | 'received';
  createdAt: number;
}

export interface ProcurementRequest {
  id: string;
  customerName: string;
  partName: string;
  description: string;
  estimatedDays: number;
  source: 'local' | 'international';
  status: 'pending' | 'ordered' | 'arrived';
  requestedAt: number;
}
