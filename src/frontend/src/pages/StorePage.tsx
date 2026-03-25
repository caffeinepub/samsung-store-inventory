import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Loader2,
  Pencil,
  Plus,
  ScanLine,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type {
  InventoryItemExt,
  InventoryItemInputExt,
  InventoryItemUpdateExt,
} from "../appTypes";
import {
  calcDaysAged,
  fromTime,
  toTime,
  useAddInventoryItem,
  useDeleteInventoryItem,
  useGetAllInventoryItems,
  useUpdateInventoryItem,
} from "../hooks/useQueries";
import { useQRScanner } from "../qr-code/useQRScanner";

export const STAFF_NAMES = [
  "Harsh",
  "Vishal",
  "Inzamam",
  "Dhruv",
  "Chetan",
  "Store",
];

const STATUS_OPTIONS = [
  { value: "inStock", label: "In Stock" },
  { value: "sold", label: "Sold" },
  { value: "returnInitiated", label: "Return Initiated" },
  { value: "returnCompleted", label: "Return Completed" },
];

type ScanTarget = "imei" | "serialNumber" | null;

function StatusBadge({ status }: { status: string }) {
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

function ScannerDialog({
  open,
  onClose,
  onScanned,
}: { open: boolean; onClose: () => void; onScanned: (data: string) => void }) {
  const {
    qrResults,
    isScanning,
    isLoading,
    error,
    canStartScanning,
    startScanning,
    stopScanning,
    videoRef,
    canvasRef,
  } = useQRScanner({
    facingMode: "environment",
    scanInterval: 150,
    maxResults: 5,
  });
  const hasHandled = useRef(false);
  const handleClose = useCallback(() => onClose(), [onClose]);

  useEffect(() => {
    if (open) {
      hasHandled.current = false;
      startScanning();
    } else stopScanning();
  }, [open, startScanning, stopScanning]);

  useEffect(() => {
    if (qrResults.length > 0 && !hasHandled.current) {
      hasHandled.current = true;
      onScanned(qrResults[0].data);
      handleClose();
    }
  }, [qrResults, onScanned, handleClose]);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="max-w-sm"
        style={{
          background: "oklch(0.13 0.025 240)",
          border: "1px solid oklch(0.26 0.04 240)",
        }}
      >
        <DialogHeader>
          <DialogTitle className="text-foreground flex items-center gap-2">
            <ScanLine
              className="w-4 h-4"
              style={{ color: "oklch(0.65 0.22 263)" }}
            />
            Scan IMEI / Serial Number
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div
            className="relative rounded-lg overflow-hidden bg-black"
            style={{
              aspectRatio: "4/3",
              border: "1px solid oklch(0.26 0.04 240)",
            }}
          >
            <video
              ref={videoRef}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
              playsInline
              muted
            />
            <canvas ref={canvasRef} style={{ display: "none" }} />
            {isScanning && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div
                  className="w-48 h-32 border-2 rounded"
                  style={{ borderColor: "oklch(0.65 0.22 263)" }}
                >
                  <div
                    className="w-full h-0.5 animate-bounce"
                    style={{ background: "oklch(0.65 0.22 263)" }}
                  />
                </div>
              </div>
            )}
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                <Loader2
                  className="w-8 h-8 animate-spin"
                  style={{ color: "oklch(0.65 0.22 263)" }}
                />
              </div>
            )}
          </div>
          {error && (
            <p className="text-xs text-destructive">
              {error.message || "Camera error. Please allow camera access."}
            </p>
          )}
          {!isScanning && !isLoading && canStartScanning && (
            <Button
              onClick={() => startScanning()}
              className="w-full"
              style={{ background: "oklch(0.52 0.22 263)", color: "white" }}
            >
              Start Camera
            </Button>
          )}
          <p className="text-xs text-center text-muted-foreground">
            Point camera at barcode or QR code
          </p>
        </div>
        <DialogFooter>
          <Button
            variant="ghost"
            onClick={onClose}
            className="text-muted-foreground"
          >
            <X className="w-4 h-4 mr-1" /> Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface StoreFormProps {
  open: boolean;
  onClose: () => void;
  item?: InventoryItemExt | null;
  isAdmin: boolean;
  onAdd?: (input: InventoryItemInputExt) => Promise<void>;
  onEdit?: (id: bigint, update: InventoryItemUpdateExt) => Promise<void>;
  isPending?: boolean;
}

function StoreForm({
  open,
  onClose,
  item,
  isAdmin,
  onAdd,
  onEdit,
  isPending,
}: StoreFormProps) {
  const [modelName, setModelName] = useState("");
  const [imei, setImei] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [inwardDate, setInwardDate] = useState("");
  const [status, setStatus] = useState("inStock");
  const [staffName, setStaffName] = useState(STAFF_NAMES[0]);
  const [srNumber, setSrNumber] = useState("");
  const [srReceivedDate, setSrReceivedDate] = useState("");
  const [costPrice, setCostPrice] = useState("");
  const [salePrice, setSalePrice] = useState("");
  const [notes, setNotes] = useState("");
  const [scanTarget, setScanTarget] = useState<ScanTarget>(null);

  useEffect(() => {
    if (item) {
      setModelName(item.modelName);
      setImei(item.imei);
      setSerialNumber(item.serialNumber);
      setInwardDate(fromTime(item.inwardDate).toISOString().split("T")[0]);
      setStatus(item.status);
      setStaffName(item.staffName || STAFF_NAMES[0]);
      setSrNumber(item.srNumber || "");
      setSrReceivedDate(
        item.srReceivedDate
          ? fromTime(item.srReceivedDate).toISOString().split("T")[0]
          : "",
      );
      setCostPrice(item.costPrice?.toString() || "");
      setSalePrice(item.salePrice?.toString() || "");
      setNotes(item.notes || "");
    } else {
      setModelName("");
      setImei("");
      setSerialNumber("");
      setInwardDate(new Date().toISOString().split("T")[0]);
      setStatus("inStock");
      setStaffName(STAFF_NAMES[0]);
      setSrNumber("");
      setSrReceivedDate("");
      setCostPrice("");
      setSalePrice("");
      setNotes("");
    }
  }, [item]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const srDateValue = srReceivedDate
      ? toTime(new Date(srReceivedDate))
      : undefined;
    const base: InventoryItemInputExt = {
      modelName,
      imei,
      serialNumber,
      inwardDate: toTime(new Date(inwardDate)),
      status,
      staffName,
      srNumber: srNumber || undefined,
      srReceivedDate: srDateValue,
      costPrice: costPrice ? Number.parseFloat(costPrice) : undefined,
      salePrice: salePrice ? Number.parseFloat(salePrice) : undefined,
      notes: notes || undefined,
    };
    if (item && onEdit) await onEdit(item.id, base);
    else if (onAdd) await onAdd(base);
    onClose();
  };

  const showSR = status === "returnInitiated" || status === "returnCompleted";
  const showSrReceivedDate = showSR && !!srNumber.trim();
  const isEdit = !!item;
  const selectContentStyle = {
    background: "oklch(0.19 0.032 240)",
    border: "1px solid oklch(0.26 0.04 240)",
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent
          className="max-w-lg max-h-[90vh] overflow-y-auto"
          style={{
            background: "oklch(0.17 0.03 240)",
            border: "1px solid oklch(0.26 0.04 240)",
          }}
          data-ocid="store.dialog"
        >
          <DialogHeader>
            <DialogTitle className="text-foreground">
              {isEdit ? "Edit Store Item" : "Add Stock"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 space-y-1.5">
                <Label className="text-muted-foreground text-xs">
                  Model Name *
                </Label>
                <Input
                  required
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  placeholder="Samsung Galaxy S24"
                  className="bg-input border-border text-foreground"
                  data-ocid="store.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-muted-foreground text-xs">IMEI *</Label>
                <div className="flex items-center gap-1.5">
                  <Input
                    required
                    value={imei}
                    onChange={(e) => setImei(e.target.value)}
                    placeholder="356XXXXXXXXXXXX"
                    className="bg-input border-border text-foreground flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => setScanTarget("imei")}
                    className="h-9 w-9 flex items-center justify-center rounded border transition-colors shrink-0"
                    style={{
                      background: "oklch(0.22 0.04 240)",
                      borderColor: "oklch(0.32 0.06 263)",
                      color: "oklch(0.65 0.22 263)",
                    }}
                    title="Scan IMEI"
                    data-ocid="store.upload_button"
                  >
                    <ScanLine className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-muted-foreground text-xs">
                  Serial Number *
                </Label>
                <div className="flex items-center gap-1.5">
                  <Input
                    required
                    value={serialNumber}
                    onChange={(e) => setSerialNumber(e.target.value)}
                    placeholder="RZ8TXXXX"
                    className="bg-input border-border text-foreground flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => setScanTarget("serialNumber")}
                    className="h-9 w-9 flex items-center justify-center rounded border transition-colors shrink-0"
                    style={{
                      background: "oklch(0.22 0.04 240)",
                      borderColor: "oklch(0.32 0.06 263)",
                      color: "oklch(0.65 0.22 263)",
                    }}
                    title="Scan Serial"
                    data-ocid="store.canvas_target"
                  >
                    <ScanLine className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-muted-foreground text-xs">
                  Inward Date *
                </Label>
                <Input
                  required
                  type="date"
                  value={inwardDate}
                  onChange={(e) => setInwardDate(e.target.value)}
                  className="bg-input border-border text-foreground"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-muted-foreground text-xs">
                  Status *
                </Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger
                    className="bg-input border-border text-foreground"
                    data-ocid="store.select"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent style={selectContentStyle}>
                    {STATUS_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label className="text-muted-foreground text-xs">
                  Staff Name *
                </Label>
                <Select value={staffName} onValueChange={setStaffName}>
                  <SelectTrigger
                    className="bg-input border-border text-foreground"
                    data-ocid="store.select"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent style={selectContentStyle}>
                    {STAFF_NAMES.map((n) => (
                      <SelectItem key={n} value={n}>
                        {n}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {showSR && (
                <div className="col-span-2 space-y-1.5">
                  <Label className="text-muted-foreground text-xs">
                    SR Number
                  </Label>
                  <Input
                    value={srNumber}
                    onChange={(e) => setSrNumber(e.target.value)}
                    placeholder="SR-XXXXXXXX"
                    className="bg-input border-border text-foreground"
                  />
                </div>
              )}
              {showSrReceivedDate && (
                <div className="col-span-2 space-y-1.5">
                  <Label className="text-muted-foreground text-xs">
                    SR Received Date
                  </Label>
                  <Input
                    type="date"
                    value={srReceivedDate}
                    onChange={(e) => setSrReceivedDate(e.target.value)}
                    className="bg-input border-border text-foreground"
                  />
                </div>
              )}
              {isAdmin && (
                <>
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground text-xs">
                      Cost Price (₹)
                    </Label>
                    <Input
                      type="number"
                      value={costPrice}
                      onChange={(e) => setCostPrice(e.target.value)}
                      placeholder="0.00"
                      className="bg-input border-border text-foreground"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground text-xs">
                      Sale Price (₹)
                    </Label>
                    <Input
                      type="number"
                      value={salePrice}
                      onChange={(e) => setSalePrice(e.target.value)}
                      placeholder="0.00"
                      className="bg-input border-border text-foreground"
                    />
                  </div>
                </>
              )}
              <div className="col-span-2 space-y-1.5">
                <Label className="text-muted-foreground text-xs">Notes</Label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Additional notes..."
                  className="bg-input border-border text-foreground resize-none"
                  rows={3}
                  data-ocid="store.textarea"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={onClose}
                className="text-muted-foreground"
                data-ocid="store.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isPending}
                style={{ background: "oklch(0.52 0.22 263)", color: "white" }}
                data-ocid="store.submit_button"
              >
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                  </>
                ) : isEdit ? (
                  "Save Changes"
                ) : (
                  "Add Item"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <ScannerDialog
        open={scanTarget !== null}
        onClose={() => setScanTarget(null)}
        onScanned={(data) => {
          if (scanTarget === "imei") setImei(data);
          else if (scanTarget === "serialNumber") setSerialNumber(data);
          setScanTarget(null);
        }}
      />
    </>
  );
}

interface StorePageProps {
  isAdmin: boolean;
}

export default function StorePage({ isAdmin }: StorePageProps) {
  const { data: rawItems = [], isLoading } = useGetAllInventoryItems();
  const items = rawItems as InventoryItemExt[];
  const addMutation = useAddInventoryItem();
  const updateMutation = useUpdateInventoryItem();
  const deleteMutation = useDeleteInventoryItem();

  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<InventoryItemExt | null>(null);
  const [deleteItem, setDeleteItem] = useState<InventoryItemExt | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [staffFilter, setStaffFilter] = useState("all");

  const filtered = items.filter((item) => {
    const matchSearch =
      !searchQuery ||
      item.modelName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.imei.includes(searchQuery) ||
      item.serialNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === "all" || item.status === statusFilter;
    const matchStaff = staffFilter === "all" || item.staffName === staffFilter;
    return matchSearch && matchStatus && matchStaff;
  });

  const handleAdd = async (input: InventoryItemInputExt) => {
    await addMutation.mutateAsync(input as any);
    toast.success("Item added to store inventory");
  };

  const handleEdit = async (id: bigint, update: InventoryItemUpdateExt) => {
    await updateMutation.mutateAsync({ id, update: update as any });
    toast.success("Item updated");
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
    await deleteMutation.mutateAsync(deleteItem.id);
    toast.success("Item deleted");
    setDeleteItem(null);
  };

  const skeletonRows = ["r1", "r2", "r3", "r4", "r5"];
  const skeletonCols = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9"];
  const selectContentStyle = {
    background: "oklch(0.19 0.032 240)",
    border: "1px solid oklch(0.26 0.04 240)",
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search model, IMEI, serial..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-input border-border text-foreground"
            data-ocid="store.search_input"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger
            className="w-44 bg-input border-border text-foreground"
            data-ocid="store.select"
          >
            <SelectValue placeholder="Filter Status" />
          </SelectTrigger>
          <SelectContent style={selectContentStyle}>
            <SelectItem value="all">All Status</SelectItem>
            {STATUS_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={staffFilter} onValueChange={setStaffFilter}>
          <SelectTrigger
            className="w-40 bg-input border-border text-foreground"
            data-ocid="store.select"
          >
            <SelectValue placeholder="Staff" />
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
        <Button
          onClick={() => {
            setEditItem(null);
            setModalOpen(true);
          }}
          style={{ background: "oklch(0.52 0.22 263)", color: "white" }}
          data-ocid="store.primary_button"
        >
          <Plus className="w-4 h-4 mr-2" /> Add Stock
        </Button>
      </div>

      {/* Table */}
      <div
        className="rounded-xl overflow-hidden"
        style={{
          background: "oklch(0.17 0.03 240)",
          border: "1px solid oklch(0.26 0.04 240)",
        }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-ocid="store.table">
            <thead>
              <tr style={{ borderBottom: "1px solid oklch(0.22 0.04 240)" }}>
                {[
                  "#",
                  "Model Name",
                  "IMEI",
                  "Serial No",
                  "Inward Date",
                  "Age",
                  "Status",
                  "Staff",
                  "SR No",
                  "Actions",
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
                    style={{ borderBottom: "1px solid oklch(0.22 0.04 240)" }}
                  >
                    {skeletonCols.map((c) => (
                      <td key={c} className="px-4 py-3">
                        <Skeleton
                          className="h-4 w-full"
                          style={{ background: "oklch(0.22 0.03 240)" }}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              {!isLoading && filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={10}
                    className="px-4 py-12 text-center text-muted-foreground"
                    data-ocid="store.empty_state"
                  >
                    No items found
                  </td>
                </tr>
              )}
              {!isLoading &&
                filtered.map((item, idx) => {
                  const daysAged = calcDaysAged(item.inwardDate);
                  const isOld = item.status === "inStock" && daysAged > 80;
                  return (
                    <tr
                      key={item.id.toString()}
                      className="transition-colors hover:bg-accent/20 group"
                      style={{
                        borderBottom: "1px solid oklch(0.22 0.04 240)",
                        background: isOld
                          ? "oklch(0.63 0.22 22 / 0.1)"
                          : undefined,
                      }}
                      data-ocid={`store.item.${idx + 1}`}
                    >
                      <td className="px-4 py-3 text-muted-foreground text-xs">
                        {idx + 1}
                      </td>
                      <td className="px-4 py-3 font-medium text-foreground whitespace-nowrap">
                        {item.modelName}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground font-mono text-xs">
                        {item.imei}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground font-mono text-xs">
                        {item.serialNumber}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                        {fromTime(item.inwardDate).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="px-2.5 py-0.5 rounded-full text-xs font-bold whitespace-nowrap"
                          style={
                            isOld
                              ? {
                                  background: "oklch(0.63 0.22 22 / 0.25)",
                                  color: "oklch(0.78 0.18 22)",
                                }
                              : {
                                  background: "oklch(0.52 0.22 263 / 0.15)",
                                  color: "oklch(0.7 0.15 263)",
                                }
                          }
                        >
                          {daysAged}d
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-4 py-3 text-sm text-foreground whitespace-nowrap">
                        {item.staffName || "—"}
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-muted-foreground">
                        {item.srNumber || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={() => {
                              setEditItem(item);
                              setModalOpen(true);
                            }}
                            className="p-1.5 rounded hover:bg-primary/20 text-muted-foreground hover:text-primary transition-colors"
                            data-ocid={`store.edit_button.${idx + 1}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => setDeleteItem(item)}
                              className="p-1.5 rounded hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-colors"
                              data-ocid={`store.delete_button.${idx + 1}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-border text-xs text-muted-foreground">
          {filtered.length} item{filtered.length !== 1 ? "s" : ""}
          {items.length !== filtered.length
            ? ` (filtered from ${items.length})`
            : ""}
        </div>
      </div>

      <StoreForm
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        item={editItem}
        isAdmin={isAdmin}
        onAdd={handleAdd}
        onEdit={handleEdit}
        isPending={addMutation.isPending || updateMutation.isPending}
      />

      <AlertDialog
        open={!!deleteItem}
        onOpenChange={(open) => !open && setDeleteItem(null)}
      >
        <AlertDialogContent
          style={{
            background: "oklch(0.17 0.03 240)",
            border: "1px solid oklch(0.26 0.04 240)",
          }}
          data-ocid="store.dialog"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">
              Delete Item
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Are you sure you want to delete{" "}
              <strong>{deleteItem?.modelName}</strong>? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              className="bg-secondary text-secondary-foreground hover:bg-secondary/80"
              data-ocid="store.cancel_button"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="store.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
