import type { Principal } from "@icp-sdk/core/principal";
/**
 * Extended types that supplement the auto-generated backend.ts.
 * These match the backend.d.ts declarations and the actual Motoko canister.
 */
import type {
  InventoryItem,
  InventoryItemInput,
  InventoryItemUpdate,
  Time,
} from "./backend";

// ── Extended Inventory types (backend.ts is missing these fields) ──

export interface InventoryItemExt extends Omit<InventoryItem, "status"> {
  status: string; // includes returnCompleted
  staffName: string;
  srReceivedDate?: Time;
}

export interface InventoryItemInputExt
  extends Omit<InventoryItemInput, "status"> {
  status: string;
  staffName: string;
  srReceivedDate?: Time;
}

export interface InventoryItemUpdateExt
  extends Omit<InventoryItemUpdate, "status"> {
  status?: string;
  staffName?: string;
  srReceivedDate?: Time;
}

// ── Service Centre types ──

export enum PartStatus {
  inStock = "inStock",
  sold = "sold",
}

export enum DamagedStatus {
  takenByCustomer = "takenByCustomer",
  inStockDamaged = "inStockDamaged",
  sentForDisposal = "sentForDisposal",
}

export interface ServiceCentreItem {
  id: bigint;
  date: Time;
  model: string;
  partName: string;
  partCode: string;
  purchaseDate: Time;
  status: PartStatus;
  invoiceNo?: string;
  invoiceDate?: Time;
  staffName: string;
  damagedStatus?: DamagedStatus;
  disposalDate?: Time;
  addedBy: Principal;
}

export interface ServiceCentreItemInput {
  date: Time;
  model: string;
  partName: string;
  partCode: string;
  purchaseDate: Time;
  status: PartStatus;
  invoiceNo?: string;
  invoiceDate?: Time;
  staffName: string;
  damagedStatus?: DamagedStatus;
  disposalDate?: Time;
}

export type ServiceCentreItemUpdate = Partial<ServiceCentreItemInput>;

export interface ServiceCentreStats {
  inStockCount: bigint;
  soldCount: bigint;
  damagedCount: bigint;
}

export interface InventoryStats {
  inStockCount: bigint;
  soldCount: bigint;
  returnInitiatedCount: bigint;
  returnCompletedCount: bigint;
}
