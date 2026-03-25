# Samsung Store Inventory

## Current State
- Single inventory module (Samsung Store) with fields: Model Name, IMEI, Serial Number, Inward Date, Status (In Stock, Sold, Return Initiated), SR Number, SR Received Date, Cost Price, Sale Price.
- Navigation: Dashboard, Inventory, Pending SR, Reports, User Management.
- Aging highlight: rows > 80 days in red.
- Role-based access: Owner (admin) and Staff.
- No Service Centre module, no Staff Name field, no Return Completed status.

## Requested Changes (Diff)

### Add
- `staffName` field (dropdown: Harsh, Vishal, Inzamam, Dhruv, Chetan, Store) on every form and stored on every entry.
- **Store Tab** new status: `returnCompleted` (Return Completed).
- **Service Centre module** (new tab) with:
  - Part record fields: date, model, partName, partCode, purchaseDate, staffName.
  - Status: `inStock` or `sold`; if sold show invoiceNo and invoiceDate.
  - Aging: highlight red if In Stock and (today - purchaseDate) > 50 days (60-day policy).
  - Damaged Parts field: 3-way choice — `takenByCustomer`, `inStockDamaged`, `sentForDisposal` (if disposal, require disposalDate).
- **Reports Tab** redesign:
  - Combined table of all entries (Store + Service Centre).
  - Filter by Staff Name and Status.
  - Download as Excel button.
- Navigation tabs: Store Dashboard, Service Centre Dashboard, Reports.

### Modify
- `InventoryItemStatus` to include `returnCompleted`.
- `InventoryItem` and `InventoryItemInput` to include `staffName: Text`.
- Reports page to show combined data with new filters and Excel export.
- Navigation/Layout to reflect new tab structure.

### Remove
- Pending SR page is replaced by the updated Store Dashboard.
- Cost Price / Sale Price / profit analytics removed from scope of this request (can keep on backend but simplify UI).

## Implementation Plan
1. Update backend: add `returnCompleted` to status variants, add `staffName` to InventoryItem types, add full ServiceCentreItem type with CRUD.
2. Regenerate frontend bindings.
3. Update frontend:
   - Add `staffName` dropdown to Store add/edit form.
   - Add `returnCompleted` to status options with proper display.
   - Build Service Centre page with add/edit form and table (aging highlight + damaged parts).
   - Update Navigation to show Store, Service Centre, Reports tabs.
   - Update Reports page: combined table, staff/status filters, Excel export using SheetJS or CSV download.
