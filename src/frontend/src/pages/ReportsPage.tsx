import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Download } from "lucide-react";
import { useState } from "react";
import { DamagedStatus, PartStatus, type ServiceCentreItem } from "../appTypes";
import type { InventoryItemExt } from "../appTypes";
import {
  fromTime,
  useGetAllInventoryItems,
  useGetAllServiceCentreItems,
} from "../hooks/useQueries";
import { STAFF_NAMES } from "./StorePage";

type ModuleFilter = "all" | "store" | "service";

function exportCSV(
  storeItems: InventoryItemExt[],
  scItems: ServiceCentreItem[],
  staffFilter: string,
  moduleFilter: ModuleFilter,
  statusFilter: string,
) {
  const rows: string[][] = [];
  const headers = [
    "Module",
    "Date/Inward Date",
    "Model",
    "IMEI",
    "Serial No",
    "Part Name",
    "Part Code",
    "Purchase Date",
    "Status",
    "Staff Name",
    "SR Number",
    "Invoice No",
    "Invoice Date",
    "Damaged Status",
    "Disposal Date",
  ];
  rows.push(headers);

  if (moduleFilter !== "service") {
    for (const item of storeItems) {
      if (staffFilter !== "all" && item.staffName !== staffFilter) continue;
      if (statusFilter !== "all" && item.status !== statusFilter) continue;
      rows.push([
        "Store",
        fromTime(item.inwardDate).toLocaleDateString(),
        item.modelName,
        item.imei,
        item.serialNumber,
        "",
        "",
        "",
        item.status,
        item.staffName || "",
        item.srNumber || "",
        "",
        "",
        "",
        "",
      ]);
    }
  }

  if (moduleFilter !== "store") {
    const damagedLabels: Record<string, string> = {
      [DamagedStatus.takenByCustomer]: "Taken by Customer",
      [DamagedStatus.inStockDamaged]: "In Stock (Damaged)",
      [DamagedStatus.sentForDisposal]: "Sent for Disposal",
    };
    for (const item of scItems) {
      if (staffFilter !== "all" && item.staffName !== staffFilter) continue;
      if (statusFilter !== "all" && item.status !== statusFilter) continue;
      rows.push([
        "Service Centre",
        fromTime(item.date).toLocaleDateString(),
        item.model,
        "",
        "",
        item.partName,
        item.partCode,
        fromTime(item.purchaseDate).toLocaleDateString(),
        item.status,
        item.staffName,
        "",
        item.invoiceNo || "",
        item.invoiceDate ? fromTime(item.invoiceDate).toLocaleDateString() : "",
        item.damagedStatus
          ? damagedLabels[item.damagedStatus] || item.damagedStatus
          : "",
        item.disposalDate
          ? fromTime(item.disposalDate).toLocaleDateString()
          : "",
      ]);
    }
  }

  const csvContent = rows
    .map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","),
    )
    .join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `report-${new Date().toISOString().split("T")[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const { data: rawStoreItems = [], isLoading: storeLoading } =
    useGetAllInventoryItems();
  const storeItems = rawStoreItems as InventoryItemExt[];
  const { data: scItems = [], isLoading: scLoading } =
    useGetAllServiceCentreItems();
  const isLoading = storeLoading || scLoading;

  const [staffFilter, setStaffFilter] = useState("all");
  const [moduleFilter, setModuleFilter] = useState<ModuleFilter>("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredStore = storeItems.filter((item) => {
    if (moduleFilter === "service") return false;
    if (staffFilter !== "all" && item.staffName !== staffFilter) return false;
    if (statusFilter !== "all" && item.status !== statusFilter) return false;
    return true;
  });

  const filteredSC = scItems.filter((item) => {
    if (moduleFilter === "store") return false;
    if (staffFilter !== "all" && item.staffName !== staffFilter) return false;
    if (statusFilter !== "all" && item.status !== statusFilter) return false;
    return true;
  });

  const selectContentStyle = {
    background: "oklch(0.19 0.032 240)",
    border: "1px solid oklch(0.26 0.04 240)",
  };
  const tableStyle = {
    background: "oklch(0.17 0.03 240)",
    border: "1px solid oklch(0.26 0.04 240)",
  };
  const skeletonRows = ["r1", "r2", "r3"];

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Filters + Export */}
      <div
        className="rounded-xl p-4 flex flex-wrap items-end gap-3"
        style={tableStyle}
      >
        <div className="flex flex-wrap gap-3 flex-1">
          <Select value={staffFilter} onValueChange={setStaffFilter}>
            <SelectTrigger
              className="w-40 bg-input border-border text-foreground"
              data-ocid="reports.select"
            >
              <SelectValue placeholder="Staff Name" />
            </SelectTrigger>
            <SelectContent style={selectContentStyle}>
              <SelectItem value="all">All Staff</SelectItem>
              {STAFF_NAMES.map((n) => (
                <SelectItem key={n} value={n}>
                  {n}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={moduleFilter}
            onValueChange={(v) => setModuleFilter(v as ModuleFilter)}
          >
            <SelectTrigger
              className="w-44 bg-input border-border text-foreground"
              data-ocid="reports.select"
            >
              <SelectValue placeholder="Module" />
            </SelectTrigger>
            <SelectContent style={selectContentStyle}>
              <SelectItem value="all">All Modules</SelectItem>
              <SelectItem value="store">Store</SelectItem>
              <SelectItem value="service">Service Centre</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger
              className="w-44 bg-input border-border text-foreground"
              data-ocid="reports.select"
            >
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent style={selectContentStyle}>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="inStock">In Stock</SelectItem>
              <SelectItem value="sold">Sold</SelectItem>
              <SelectItem value="returnInitiated">Return Initiated</SelectItem>
              <SelectItem value="returnCompleted">Return Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button
          onClick={() =>
            exportCSV(
              storeItems,
              scItems,
              staffFilter,
              moduleFilter,
              statusFilter,
            )
          }
          variant="outline"
          className="gap-2 border-border text-foreground hover:bg-accent"
          data-ocid="reports.primary_button"
        >
          <Download className="w-4 h-4" /> Download as Excel
        </Button>
      </div>

      {/* Store Entries */}
      {moduleFilter !== "service" && (
        <section>
          <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <span
              className="inline-flex px-2 py-0.5 rounded text-xs"
              style={{
                background: "oklch(0.52 0.22 263 / 0.2)",
                color: "oklch(0.72 0.2 263)",
              }}
            >
              STORE
            </span>
            Samsung Store — Sales &amp; Inventory
          </h2>
          <div className="rounded-xl overflow-hidden" style={tableStyle}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm" data-ocid="reports.table">
                <thead>
                  <tr
                    style={{ borderBottom: "1px solid oklch(0.22 0.04 240)" }}
                  >
                    {[
                      "#",
                      "Model",
                      "IMEI",
                      "Inward Date",
                      "Status",
                      "Staff Name",
                      "SR No",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {isLoading &&
                    skeletonRows.map((r) => (
                      <tr
                        key={r}
                        style={{
                          borderBottom: "1px solid oklch(0.22 0.04 240)",
                        }}
                      >
                        {["a", "b", "c", "d", "e", "f", "g"].map((c) => (
                          <td key={c} className="px-4 py-3">
                            <Skeleton
                              className="h-4 w-full"
                              style={{ background: "oklch(0.22 0.03 240)" }}
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  {!isLoading && filteredStore.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-8 text-center text-muted-foreground"
                        data-ocid="reports.empty_state"
                      >
                        No store entries match the filters
                      </td>
                    </tr>
                  )}
                  {!isLoading &&
                    filteredStore.map((item, idx) => (
                      <tr
                        key={item.id.toString()}
                        className="hover:bg-accent/20 transition-colors"
                        style={{
                          borderBottom: "1px solid oklch(0.22 0.04 240)",
                        }}
                        data-ocid={`reports.item.${idx + 1}`}
                      >
                        <td className="px-4 py-3 text-muted-foreground text-xs">
                          {idx + 1}
                        </td>
                        <td className="px-4 py-3 font-medium text-foreground">
                          {item.modelName}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground font-mono text-xs">
                          {item.imei}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                          {fromTime(item.inwardDate).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">
                          <StoreStatusBadge status={item.status} />
                        </td>
                        <td className="px-4 py-3 text-foreground">
                          {item.staffName || "—"}
                        </td>
                        <td className="px-4 py-3 text-xs font-mono text-muted-foreground">
                          {item.srNumber || "—"}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 border-t border-border text-xs text-muted-foreground">
              {filteredStore.length} entries
            </div>
          </div>
        </section>
      )}

      {/* Service Centre Entries */}
      {moduleFilter !== "store" && (
        <section>
          <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <span
              className="inline-flex px-2 py-0.5 rounded text-xs"
              style={{
                background: "oklch(0.65 0.18 155 / 0.2)",
                color: "oklch(0.72 0.16 155)",
              }}
            >
              SERVICE
            </span>
            Service Centre — Parts Tracking
          </h2>
          <div className="rounded-xl overflow-hidden" style={tableStyle}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm" data-ocid="reports.table">
                <thead>
                  <tr
                    style={{ borderBottom: "1px solid oklch(0.22 0.04 240)" }}
                  >
                    {[
                      "#",
                      "Date",
                      "Model",
                      "Part Name",
                      "Part Code",
                      "Purchase Date",
                      "Status",
                      "Staff",
                      "Invoice No",
                      "Damaged Status",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {isLoading &&
                    skeletonRows.map((r) => (
                      <tr
                        key={r}
                        style={{
                          borderBottom: "1px solid oklch(0.22 0.04 240)",
                        }}
                      >
                        {["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"].map(
                          (c) => (
                            <td key={c} className="px-4 py-3">
                              <Skeleton
                                className="h-4 w-full"
                                style={{ background: "oklch(0.22 0.03 240)" }}
                              />
                            </td>
                          ),
                        )}
                      </tr>
                    ))}
                  {!isLoading && filteredSC.length === 0 && (
                    <tr>
                      <td
                        colSpan={10}
                        className="px-4 py-8 text-center text-muted-foreground"
                        data-ocid="reports.empty_state"
                      >
                        No service centre entries match the filters
                      </td>
                    </tr>
                  )}
                  {!isLoading &&
                    filteredSC.map((item, idx) => (
                      <tr
                        key={item.id.toString()}
                        className="hover:bg-accent/20 transition-colors"
                        style={{
                          borderBottom: "1px solid oklch(0.22 0.04 240)",
                        }}
                        data-ocid={`reports.item.${idx + 1}`}
                      >
                        <td className="px-4 py-3 text-muted-foreground text-xs">
                          {idx + 1}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                          {fromTime(item.date).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 font-medium text-foreground">
                          {item.model}
                        </td>
                        <td className="px-4 py-3 text-foreground">
                          {item.partName}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground font-mono text-xs">
                          {item.partCode}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                          {fromTime(item.purchaseDate).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">
                          <SCStatusBadge status={item.status} />
                        </td>
                        <td className="px-4 py-3 text-foreground">
                          {item.staffName}
                        </td>
                        <td className="px-4 py-3 text-xs font-mono text-muted-foreground">
                          {item.invoiceNo || "—"}
                        </td>
                        <td className="px-4 py-3">
                          <SCDamagedBadge status={item.damagedStatus} />
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 border-t border-border text-xs text-muted-foreground">
              {filteredSC.length} entries
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function StoreStatusBadge({ status }: { status: string }) {
  const config = (
    {
      inStock: {
        label: "In Stock",
        bg: "oklch(0.65 0.18 155 / 0.2)",
        color: "oklch(0.75 0.15 155)",
      },
      sold: {
        label: "Sold",
        bg: "oklch(0.45 0.18 240 / 0.2)",
        color: "oklch(0.65 0.16 240)",
      },
      returnInitiated: {
        label: "Return Initiated",
        bg: "oklch(0.75 0.16 80 / 0.2)",
        color: "oklch(0.8 0.14 80)",
      },
      returnCompleted: {
        label: "Return Completed",
        bg: "oklch(0.6 0.18 295 / 0.2)",
        color: "oklch(0.72 0.16 295)",
      },
    } as Record<string, { label: string; bg: string; color: string }>
  )[status] ?? {
    label: status,
    bg: "oklch(0.5 0 0 / 0.2)",
    color: "oklch(0.65 0 0)",
  };
  return (
    <span
      className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
      style={{ background: config.bg, color: config.color }}
    >
      {config.label}
    </span>
  );
}

function SCStatusBadge({ status }: { status: PartStatus }) {
  if (status === PartStatus.sold)
    return (
      <span
        className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
        style={{
          background: "oklch(0.45 0.18 240 / 0.2)",
          color: "oklch(0.65 0.16 240)",
        }}
      >
        Sold
      </span>
    );
  return (
    <span
      className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
      style={{
        background: "oklch(0.65 0.18 155 / 0.2)",
        color: "oklch(0.75 0.15 155)",
      }}
    >
      In Stock
    </span>
  );
}

function SCDamagedBadge({ status }: { status?: DamagedStatus }) {
  if (!status) return <span className="text-muted-foreground text-xs">—</span>;
  const labels: Record<DamagedStatus, string> = {
    [DamagedStatus.takenByCustomer]: "Taken by Customer",
    [DamagedStatus.inStockDamaged]: "In Stock (Damaged)",
    [DamagedStatus.sentForDisposal]: "Sent for Disposal",
  };
  return (
    <span
      className="px-2 py-0.5 rounded text-xs"
      style={{
        background: "oklch(0.63 0.22 22 / 0.15)",
        color: "oklch(0.78 0.18 22)",
      }}
    >
      {labels[status]}
    </span>
  );
}
