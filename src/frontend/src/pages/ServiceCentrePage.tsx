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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  DamagedStatus,
  PartStatus,
  type ServiceCentreItem,
  type ServiceCentreItemInput,
  type ServiceCentreItemUpdate,
} from "../appTypes";
import {
  fromTime,
  toTime,
  useAddServiceCentreItem,
  useDeleteServiceCentreItem,
  useGetAllServiceCentreItems,
  useUpdateServiceCentreItem,
} from "../hooks/useQueries";
import { STAFF_NAMES } from "./StorePage";

function StatusBadge({ status }: { status: PartStatus }) {
  if (status === PartStatus.sold) {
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
  }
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

function DamagedBadge({ status }: { status?: DamagedStatus }) {
  if (!status) return <span className="text-muted-foreground text-xs">—</span>;
  const labels: Record<DamagedStatus, string> = {
    [DamagedStatus.takenByCustomer]: "Taken by Customer",
    [DamagedStatus.inStockDamaged]: "In Stock (Damaged)",
    [DamagedStatus.sentForDisposal]: "Sent for Disposal",
  };
  const colors: Record<DamagedStatus, { bg: string; color: string }> = {
    [DamagedStatus.takenByCustomer]: {
      bg: "oklch(0.75 0.16 80 / 0.2)",
      color: "oklch(0.8 0.14 80)",
    },
    [DamagedStatus.inStockDamaged]: {
      bg: "oklch(0.63 0.22 22 / 0.2)",
      color: "oklch(0.78 0.18 22)",
    },
    [DamagedStatus.sentForDisposal]: {
      bg: "oklch(0.5 0 0 / 0.2)",
      color: "oklch(0.65 0 0)",
    },
  };
  const c = colors[status];
  return (
    <span
      className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
      style={{ background: c.bg, color: c.color }}
    >
      {labels[status]}
    </span>
  );
}

interface SCFormProps {
  open: boolean;
  onClose: () => void;
  item?: ServiceCentreItem | null;
  isAdmin: boolean;
  onAdd?: (input: ServiceCentreItemInput) => Promise<void>;
  onEdit?: (id: bigint, update: ServiceCentreItemUpdate) => Promise<void>;
  isPending?: boolean;
}

function SCForm({
  open,
  onClose,
  item,
  onAdd,
  onEdit,
  isPending,
}: SCFormProps) {
  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);
  const [model, setModel] = useState("");
  const [partName, setPartName] = useState("");
  const [partCode, setPartCode] = useState("");
  const [purchaseDate, setPurchaseDate] = useState(today);
  const [status, setStatus] = useState<PartStatus>(PartStatus.inStock);
  const [staffName, setStaffName] = useState(STAFF_NAMES[0]);
  const [invoiceNo, setInvoiceNo] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [damagedStatus, setDamagedStatus] = useState<string>("none");
  const [disposalDate, setDisposalDate] = useState("");

  useEffect(() => {
    if (item) {
      setDate(fromTime(item.date).toISOString().split("T")[0]);
      setModel(item.model);
      setPartName(item.partName);
      setPartCode(item.partCode);
      setPurchaseDate(fromTime(item.purchaseDate).toISOString().split("T")[0]);
      setStatus(item.status);
      setStaffName(item.staffName || STAFF_NAMES[0]);
      setInvoiceNo(item.invoiceNo || "");
      setInvoiceDate(
        item.invoiceDate
          ? fromTime(item.invoiceDate).toISOString().split("T")[0]
          : "",
      );
      setDamagedStatus(item.damagedStatus || "none");
      setDisposalDate(
        item.disposalDate
          ? fromTime(item.disposalDate).toISOString().split("T")[0]
          : "",
      );
    } else {
      setDate(today);
      setModel("");
      setPartName("");
      setPartCode("");
      setPurchaseDate(today);
      setStatus(PartStatus.inStock);
      setStaffName(STAFF_NAMES[0]);
      setInvoiceNo("");
      setInvoiceDate("");
      setDamagedStatus("none");
      setDisposalDate("");
    }
  }, [item, today]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const base: ServiceCentreItemInput = {
      date: toTime(new Date(date)),
      model,
      partName,
      partCode,
      purchaseDate: toTime(new Date(purchaseDate)),
      status,
      staffName,
      invoiceNo:
        status === PartStatus.sold ? invoiceNo || undefined : undefined,
      invoiceDate:
        status === PartStatus.sold && invoiceDate
          ? toTime(new Date(invoiceDate))
          : undefined,
      damagedStatus:
        damagedStatus !== "none" ? (damagedStatus as DamagedStatus) : undefined,
      disposalDate:
        damagedStatus === DamagedStatus.sentForDisposal && disposalDate
          ? toTime(new Date(disposalDate))
          : undefined,
    };
    if (item && onEdit) await onEdit(item.id, base);
    else if (onAdd) await onAdd(base);
    onClose();
  };

  const isEdit = !!item;
  const selectContentStyle = {
    background: "oklch(0.19 0.032 240)",
    border: "1px solid oklch(0.26 0.04 240)",
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        className="max-w-lg max-h-[90vh] overflow-y-auto"
        style={{
          background: "oklch(0.17 0.03 240)",
          border: "1px solid oklch(0.26 0.04 240)",
        }}
        data-ocid="sc.dialog"
      >
        <DialogHeader>
          <DialogTitle className="text-foreground">
            {isEdit ? "Edit Part" : "Add Part"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-muted-foreground text-xs">Date *</Label>
              <Input
                required
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="bg-input border-border text-foreground"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-muted-foreground text-xs">
                Purchase Date *
              </Label>
              <Input
                required
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="bg-input border-border text-foreground"
              />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label className="text-muted-foreground text-xs">Model *</Label>
              <Input
                required
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="Samsung Galaxy S24"
                className="bg-input border-border text-foreground"
                data-ocid="sc.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-muted-foreground text-xs">
                Part Name *
              </Label>
              <Input
                required
                value={partName}
                onChange={(e) => setPartName(e.target.value)}
                placeholder="Display Assembly"
                className="bg-input border-border text-foreground"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-muted-foreground text-xs">
                Part Code *
              </Label>
              <Input
                required
                value={partCode}
                onChange={(e) => setPartCode(e.target.value)}
                placeholder="GH96-XXXXX"
                className="bg-input border-border text-foreground"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-muted-foreground text-xs">Status *</Label>
              <Select
                value={status}
                onValueChange={(val) => setStatus(val as PartStatus)}
              >
                <SelectTrigger
                  className="bg-input border-border text-foreground"
                  data-ocid="sc.select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent style={selectContentStyle}>
                  <SelectItem value={PartStatus.inStock}>In Stock</SelectItem>
                  <SelectItem value={PartStatus.sold}>Sold</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-muted-foreground text-xs">
                Staff Name *
              </Label>
              <Select value={staffName} onValueChange={setStaffName}>
                <SelectTrigger
                  className="bg-input border-border text-foreground"
                  data-ocid="sc.select"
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
            {status === PartStatus.sold && (
              <>
                <div className="space-y-1.5">
                  <Label className="text-muted-foreground text-xs">
                    Invoice No
                  </Label>
                  <Input
                    value={invoiceNo}
                    onChange={(e) => setInvoiceNo(e.target.value)}
                    placeholder="INV-XXXXX"
                    className="bg-input border-border text-foreground"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-muted-foreground text-xs">
                    Invoice Date
                  </Label>
                  <Input
                    type="date"
                    value={invoiceDate}
                    onChange={(e) => setInvoiceDate(e.target.value)}
                    className="bg-input border-border text-foreground"
                  />
                </div>
              </>
            )}
          </div>

          {/* Damaged Parts Section */}
          <div
            className="rounded-lg p-4 space-y-3"
            style={{
              background: "oklch(0.14 0.025 240)",
              border: "1px solid oklch(0.24 0.04 240)",
            }}
          >
            <Label
              className="text-xs font-semibold"
              style={{ color: "oklch(0.78 0.18 22)" }}
            >
              Damaged Part Status
            </Label>
            <RadioGroup
              value={damagedStatus}
              onValueChange={setDamagedStatus}
              className="space-y-2"
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="none" id="dmg-none" />
                <Label
                  htmlFor="dmg-none"
                  className="text-sm text-foreground cursor-pointer"
                >
                  Not Damaged
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem
                  value={DamagedStatus.takenByCustomer}
                  id="dmg-customer"
                />
                <Label
                  htmlFor="dmg-customer"
                  className="text-sm text-foreground cursor-pointer"
                >
                  Taken by Customer
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem
                  value={DamagedStatus.inStockDamaged}
                  id="dmg-stock"
                />
                <Label
                  htmlFor="dmg-stock"
                  className="text-sm text-foreground cursor-pointer"
                >
                  In Stock (Damaged)
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem
                  value={DamagedStatus.sentForDisposal}
                  id="dmg-disposal"
                />
                <Label
                  htmlFor="dmg-disposal"
                  className="text-sm text-foreground cursor-pointer"
                >
                  Sent to Company for Disposal
                </Label>
              </div>
            </RadioGroup>
            {damagedStatus === DamagedStatus.sentForDisposal && (
              <div className="space-y-1.5 pt-1">
                <Label className="text-muted-foreground text-xs">
                  Disposal Date *
                </Label>
                <Input
                  required
                  type="date"
                  value={disposalDate}
                  onChange={(e) => setDisposalDate(e.target.value)}
                  className="bg-input border-border text-foreground"
                />
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="text-muted-foreground"
              data-ocid="sc.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              style={{ background: "oklch(0.52 0.22 263)", color: "white" }}
              data-ocid="sc.submit_button"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                </>
              ) : isEdit ? (
                "Save Changes"
              ) : (
                "Add Part"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface ServiceCentrePageProps {
  isAdmin: boolean;
}

export default function ServiceCentrePage({ isAdmin }: ServiceCentrePageProps) {
  const { data: items = [], isLoading } = useGetAllServiceCentreItems();
  const addMutation = useAddServiceCentreItem();
  const updateMutation = useUpdateServiceCentreItem();
  const deleteMutation = useDeleteServiceCentreItem();

  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<ServiceCentreItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<ServiceCentreItem | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [staffFilter, setStaffFilter] = useState("all");

  const filtered = items.filter((item) => {
    const matchStatus = statusFilter === "all" || item.status === statusFilter;
    const matchStaff = staffFilter === "all" || item.staffName === staffFilter;
    return matchStatus && matchStaff;
  });

  const handleAdd = async (input: ServiceCentreItemInput) => {
    await addMutation.mutateAsync(input);
    toast.success("Part added");
  };

  const handleEdit = async (id: bigint, update: ServiceCentreItemUpdate) => {
    await updateMutation.mutateAsync({ id, update });
    toast.success("Part updated");
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
    await deleteMutation.mutateAsync(deleteItem.id);
    toast.success("Part deleted");
    setDeleteItem(null);
  };

  const skeletonRows = ["r1", "r2", "r3", "r4"];
  const skeletonCols = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9"];
  const selectContentStyle = {
    background: "oklch(0.19 0.032 240)",
    border: "1px solid oklch(0.26 0.04 240)",
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger
            className="w-40 bg-input border-border text-foreground"
            data-ocid="sc.select"
          >
            <SelectValue placeholder="Filter Status" />
          </SelectTrigger>
          <SelectContent style={selectContentStyle}>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value={PartStatus.inStock}>In Stock</SelectItem>
            <SelectItem value={PartStatus.sold}>Sold</SelectItem>
          </SelectContent>
        </Select>
        <Select value={staffFilter} onValueChange={setStaffFilter}>
          <SelectTrigger
            className="w-40 bg-input border-border text-foreground"
            data-ocid="sc.select"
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
          className="ml-auto"
          data-ocid="sc.primary_button"
        >
          <Plus className="w-4 h-4 mr-2" /> Add Part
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
          <table className="w-full text-sm" data-ocid="sc.table">
            <thead>
              <tr style={{ borderBottom: "1px solid oklch(0.22 0.04 240)" }}>
                {[
                  "#",
                  "Date",
                  "Model",
                  "Part Name",
                  "Part Code",
                  "Purchase Date",
                  "Age",
                  "Status",
                  "Staff",
                  "Invoice No",
                  "Damaged",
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
                    colSpan={12}
                    className="px-4 py-12 text-center text-muted-foreground"
                    data-ocid="sc.empty_state"
                  >
                    No parts found
                  </td>
                </tr>
              )}
              {!isLoading &&
                filtered.map((item, idx) => {
                  const daysAged = Math.floor(
                    (Date.now() - Number(item.purchaseDate / 1_000_000n)) /
                      (1000 * 60 * 60 * 24),
                  );
                  const isOld =
                    item.status === PartStatus.inStock && daysAged > 50;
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
                      data-ocid={`sc.item.${idx + 1}`}
                    >
                      <td className="px-4 py-3 text-muted-foreground text-xs">
                        {idx + 1}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                        {fromTime(item.date).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 font-medium text-foreground whitespace-nowrap">
                        {item.model}
                      </td>
                      <td className="px-4 py-3 text-foreground whitespace-nowrap">
                        {item.partName}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground font-mono text-xs">
                        {item.partCode}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                        {fromTime(item.purchaseDate).toLocaleDateString()}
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
                        {item.staffName}
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-muted-foreground">
                        {item.invoiceNo || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <DamagedBadge status={item.damagedStatus} />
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
                            data-ocid={`sc.edit_button.${idx + 1}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => setDeleteItem(item)}
                              className="p-1.5 rounded hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-colors"
                              data-ocid={`sc.delete_button.${idx + 1}`}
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
          {filtered.length} part{filtered.length !== 1 ? "s" : ""}
          {items.length !== filtered.length
            ? ` (filtered from ${items.length})`
            : ""}
        </div>
      </div>

      <SCForm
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
          data-ocid="sc.dialog"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">
              Delete Part
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Are you sure you want to delete{" "}
              <strong>{deleteItem?.partName}</strong>? This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              className="bg-secondary text-secondary-foreground hover:bg-secondary/80"
              data-ocid="sc.cancel_button"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="sc.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
