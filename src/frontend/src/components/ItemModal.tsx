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
import { Textarea } from "@/components/ui/textarea";
import { Loader2, ScanLine, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  type InventoryItem,
  type InventoryItemInput,
  InventoryItemStatus,
  type InventoryItemUpdate,
  type Time,
} from "../backend";
import { fromTime, toTime } from "../hooks/useQueries";
import { useQRScanner } from "../qr-code/useQRScanner";

type ScanTarget = "imei" | "serialNumber" | null;

// Extended types to include srReceivedDate (backend supports it)
type InventoryItemExt = InventoryItem & { srReceivedDate?: Time };
type InventoryItemInputExt = InventoryItemInput & { srReceivedDate?: Time };
type InventoryItemUpdateExt = InventoryItemUpdate & { srReceivedDate?: Time };

function ScannerDialog({
  open,
  onClose,
  onScanned,
}: {
  open: boolean;
  onClose: () => void;
  onScanned: (data: string) => void;
}) {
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
    } else {
      stopScanning();
    }
  }, [open, startScanning, stopScanning]);

  useEffect(() => {
    if (qrResults.length > 0 && !hasHandled.current) {
      hasHandled.current = true;
      const latest = qrResults[0];
      onScanned(latest.data);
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

interface ItemModalProps {
  open: boolean;
  onClose: () => void;
  item?: InventoryItemExt | null;
  isAdmin: boolean;
  onAdd?: (input: InventoryItemInputExt) => Promise<void>;
  onEdit?: (id: bigint, update: InventoryItemUpdateExt) => Promise<void>;
  isPending?: boolean;
}

export default function ItemModal({
  open,
  onClose,
  item,
  isAdmin,
  onAdd,
  onEdit,
  isPending,
}: ItemModalProps) {
  const [modelName, setModelName] = useState("");
  const [imei, setImei] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [inwardDate, setInwardDate] = useState("");
  const [status, setStatus] = useState<InventoryItemStatus>(
    InventoryItemStatus.inStock,
  );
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
      setStatus(InventoryItemStatus.inStock);
      setSrNumber("");
      setSrReceivedDate("");
      setCostPrice("");
      setSalePrice("");
      setNotes("");
    }
  }, [item]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const dateValue = new Date(inwardDate);
    const srDateValue = srReceivedDate
      ? toTime(new Date(srReceivedDate))
      : undefined;
    if (item && onEdit) {
      const update: InventoryItemUpdateExt = {
        modelName,
        imei,
        serialNumber,
        inwardDate: toTime(dateValue),
        status,
        srNumber: srNumber || undefined,
        srReceivedDate: srDateValue,
        costPrice: costPrice ? Number.parseFloat(costPrice) : undefined,
        salePrice: salePrice ? Number.parseFloat(salePrice) : undefined,
        notes: notes || undefined,
      };
      await onEdit(item.id, update);
    } else if (onAdd) {
      const input: InventoryItemInputExt = {
        modelName,
        imei,
        serialNumber,
        inwardDate: toTime(dateValue),
        status,
        srNumber: srNumber || undefined,
        srReceivedDate: srDateValue,
        costPrice: costPrice ? Number.parseFloat(costPrice) : undefined,
        salePrice: salePrice ? Number.parseFloat(salePrice) : undefined,
        notes: notes || undefined,
      };
      await onAdd(input);
    }
    onClose();
  };

  const isEdit = !!item;
  const showSrReceivedDate =
    status === InventoryItemStatus.returnInitiated && !!srNumber.trim();

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent
          className="max-w-lg max-h-[90vh] overflow-y-auto"
          style={{
            background: "oklch(0.17 0.03 240)",
            border: "1px solid oklch(0.26 0.04 240)",
          }}
          data-ocid="item.dialog"
        >
          <DialogHeader>
            <DialogTitle className="text-foreground">
              {isEdit ? "Edit Inventory Item" : "Add Stock"}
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
                  data-ocid="item.input"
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
                    data-ocid="item.upload_button"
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
                    title="Scan Serial Number"
                    data-ocid="item.canvas_target"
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
                <Select
                  value={status}
                  onValueChange={(val) => setStatus(val as InventoryItemStatus)}
                >
                  <SelectTrigger
                    className="bg-input border-border text-foreground"
                    data-ocid="item.select"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent
                    style={{
                      background: "oklch(0.19 0.032 240)",
                      border: "1px solid oklch(0.26 0.04 240)",
                    }}
                  >
                    <SelectItem value={InventoryItemStatus.inStock}>
                      In Stock
                    </SelectItem>
                    <SelectItem value={InventoryItemStatus.sold}>
                      Sold
                    </SelectItem>
                    <SelectItem value={InventoryItemStatus.returnInitiated}>
                      Return Initiated
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {status === InventoryItemStatus.returnInitiated && (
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
                  <Label className="text-muted-foreground text-xs flex items-center gap-1.5">
                    <span
                      className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium"
                      style={{
                        background: "oklch(0.65 0.18 155 / 0.15)",
                        color: "oklch(0.7 0.16 155)",
                      }}
                    >
                      SR Received
                    </span>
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
                  data-ocid="item.textarea"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={onClose}
                className="text-muted-foreground"
                data-ocid="item.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isPending}
                style={{ background: "oklch(0.52 0.22 263)", color: "white" }}
                data-ocid="item.submit_button"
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
