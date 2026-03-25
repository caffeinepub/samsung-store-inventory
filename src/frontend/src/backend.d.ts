import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;

// ── Inventory (Store) ──
export interface InventoryItem {
    id: bigint;
    status: InventoryItemStatus;
    srNumber?: string;
    srReceivedDate?: Time;
    inwardDate: Time;
    imei: string;
    serialNumber: string;
    staffName: string;
    addedBy: Principal;
    notes?: string;
    modelName: string;
    salePrice?: number;
    costPrice?: number;
}
export interface InventoryItemInput {
    status: InventoryItemStatus;
    srNumber?: string;
    srReceivedDate?: Time;
    inwardDate: Time;
    imei: string;
    serialNumber: string;
    staffName: string;
    notes?: string;
    modelName: string;
    salePrice?: number;
    costPrice?: number;
}
export interface InventoryItemUpdate {
    status?: InventoryItemStatus;
    srNumber?: string;
    srReceivedDate?: Time;
    inwardDate?: Time;
    imei?: string;
    serialNumber?: string;
    staffName?: string;
    notes?: string;
    modelName?: string;
    salePrice?: number;
    costPrice?: number;
}
export interface SalesSummary {
    totalProfit: number;
    totalItemsSold: bigint;
    totalRevenue: number;
}
export interface InventoryStats {
    returnInitiatedCount: bigint;
    returnCompletedCount: bigint;
    inStockCount: bigint;
    soldCount: bigint;
}
export enum InventoryItemStatus {
    inStock = "inStock",
    sold = "sold",
    returnInitiated = "returnInitiated",
    returnCompleted = "returnCompleted"
}

// ── Service Centre (Parts) ──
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
export interface ServiceCentreItemUpdate {
    date?: Time;
    model?: string;
    partName?: string;
    partCode?: string;
    purchaseDate?: Time;
    status?: PartStatus;
    invoiceNo?: string;
    invoiceDate?: Time;
    staffName?: string;
    damagedStatus?: DamagedStatus;
    disposalDate?: Time;
}
export interface ServiceCentreStats {
    inStockCount: bigint;
    soldCount: bigint;
    damagedCount: bigint;
}
export enum PartStatus {
    inStock = "inStock",
    sold = "sold"
}
export enum DamagedStatus {
    takenByCustomer = "takenByCustomer",
    inStockDamaged = "inStockDamaged",
    sentForDisposal = "sentForDisposal"
}

// ── Users ──
export interface UserInfo {
    principal: Principal;
    role: UserRole;
    profile?: UserProfile;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}

export interface backendInterface {
    // Store
    addInventoryItem(input: InventoryItemInput): Promise<bigint>;
    updateInventoryItem(id: bigint, update: InventoryItemUpdate): Promise<void>;
    deleteInventoryItem(id: bigint): Promise<void>;
    getInventoryItem(id: bigint): Promise<InventoryItem>;
    getAllInventoryItems(): Promise<Array<InventoryItem>>;
    getInventoryItemsByStatus(status: InventoryItemStatus): Promise<Array<InventoryItem>>;
    getInventoryItemsByDateRange(startDate: Time, endDate: Time): Promise<Array<InventoryItem>>;
    getPendingSRItems(): Promise<Array<InventoryItem>>;
    getAgingOfInventoryItems(): Promise<Array<[InventoryItem, bigint]>>;
    getInventoryStats(): Promise<InventoryStats>;
    getSalesSummary(startDate: Time, endDate: Time): Promise<SalesSummary>;
    // Service Centre
    addServiceCentreItem(input: ServiceCentreItemInput): Promise<bigint>;
    updateServiceCentreItem(id: bigint, update: ServiceCentreItemUpdate): Promise<void>;
    deleteServiceCentreItem(id: bigint): Promise<void>;
    getServiceCentreItem(id: bigint): Promise<ServiceCentreItem>;
    getAllServiceCentreItems(): Promise<Array<ServiceCentreItem>>;
    getServiceCentreItemsByStatus(status: PartStatus): Promise<Array<ServiceCentreItem>>;
    getServiceCentreStats(): Promise<ServiceCentreStats>;
    getServiceCentreAgingItems(): Promise<Array<[ServiceCentreItem, bigint]>>;
    // Users
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    changeUserRole(user: Principal, role: UserRole): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listUsers(): Promise<Array<UserInfo>>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
