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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type {
  InventoryItem,
  InventoryItemInput,
  InventoryItemUpdate,
  Time,
} from "../backend";
import ItemModal from "../components/ItemModal";
import {
  InventoryItemStatus,
  calcDaysAged,
  fromTime,
  useAddInventoryItem,
  useDeleteInventoryItem,
  useGetAllInventoryItems,
  useUpdateInventoryItem,
} from "../hooks/useQueries";

// Extended type to include srReceivedDate
type InventoryItemExt = InventoryItem & { srReceivedDate?: Time };

function StatusBadge({ status }: { status: string }) {
  const config = {
    inStock: {
      label: "In Stock",
      bg: "oklch(0.65 0.18 155 / 0.2)",
      color: "oklch(0.75 0.15 155)",
    },
    sold: {
      label: "Sold",
      bg: "oklch(0.5 0 0 / 0.2)",
      color: "oklch(0.65 0 0)",
    },
    returnInitiated: {
      label: "Return Initiated",
      bg: "oklch(0.75 0.16 80 / 0.2)",
      color: "oklch(0.8 0.14 80)",
    },
  }[status] ?? {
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

function SRStatusCell({ item }: { item: InventoryItemExt }) {
  if (!item.srNumber) {
    return (
      <span
        className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
        style={{
          background: "oklch(0.75 0.16 80 / 0.15)",
          color: "oklch(0.78 0.14 65)",
        }}
      >
        Not Received
      </span>
    );
  }
  return (
    <div className="space-y-1">
      <span
        className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
        style={{
          background: "oklch(0.65 0.18 155 / 0.2)",
          color: "oklch(0.72 0.16 155)",
        }}
      >
        Received
      </span>
      <div className="font-mono text-xs text-muted-foreground">
        {item.srNumber}
      </div>
      {item.srReceivedDate && (
        <div className="text-xs" style={{ color: "oklch(0.55 0.05 240)" }}>
          {fromTime(item.srReceivedDate).toLocaleDateString()}
        </div>
      )}
    </div>
  );
}

interface InventoryPageProps {
  isAdmin: boolean;
}

export default function InventoryPage({ isAdmin }: InventoryPageProps) {
  const { data: items = [], isLoading } = useGetAllInventoryItems();
  const addMutation = useAddInventoryItem();
  const updateMutation = useUpdateInventoryItem();
  const deleteMutation = useDeleteInventoryItem();

  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<InventoryItemExt | null>(null);
  const [deleteItem, setDeleteItem] = useState<InventoryItem | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filtered = (items as InventoryItemExt[]).filter((item) => {
    const matchSearch =
      !searchQuery ||
      item.modelName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.imei.includes(searchQuery) ||
      item.serialNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === "all" || item.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleAdd = async (input: InventoryItemInput) => {
    await addMutation.mutateAsync(input);
    toast.success("Item added to inventory");
  };

  const handleEdit = async (id: bigint, update: InventoryItemUpdate) => {
    await updateMutation.mutateAsync({ id, update });
    toast.success("Item updated");
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
    await deleteMutation.mutateAsync(deleteItem.id);
    toast.success("Item deleted");
    setDeleteItem(null);
  };

  const handleStatusUpdate = async (
    item: InventoryItem,
    newStatus: InventoryItemStatus,
  ) => {
    await updateMutation.mutateAsync({
      id: item.id,
      update: { status: newStatus },
    });
    toast.success("Status updated");
  };

  const skeletonRows = ["r1", "r2", "r3", "r4", "r5"];
  const skeletonCols = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8"];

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
            data-ocid="inventory.search_input"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger
            className="w-44 bg-input border-border text-foreground"
            data-ocid="inventory.select"
          >
            <SelectValue placeholder="Filter Status" />
          </SelectTrigger>
          <SelectContent
            style={{
              background: "oklch(0.19 0.032 240)",
              border: "1px solid oklch(0.26 0.04 240)",
            }}
          >
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value={InventoryItemStatus.inStock}>
              In Stock
            </SelectItem>
            <SelectItem value={InventoryItemStatus.sold}>Sold</SelectItem>
            <SelectItem value={InventoryItemStatus.returnInitiated}>
              Return Initiated
            </SelectItem>
          </SelectContent>
        </Select>
        <Button
          onClick={() => {
            setEditItem(null);
            setModalOpen(true);
          }}
          style={{ background: "oklch(0.52 0.22 263)", color: "white" }}
          data-ocid="inventory.primary_button"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Stock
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
          <table className="w-full text-sm" data-ocid="inventory.table">
            <thead>
              <tr style={{ borderBottom: "1px solid oklch(0.22 0.04 240)" }}>
                {[
                  "Model Name",
                  "IMEI",
                  "Serial Number",
                  "Inward Date",
                  "Days Aged",
                  "Status",
                  "SR Status",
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
                    colSpan={8}
                    className="px-4 py-12 text-center text-muted-foreground"
                    data-ocid="inventory.empty_state"
                  >
                    No items found
                  </td>
                </tr>
              )}
              {!isLoading &&
                filtered.map((item, idx) => {
                  const daysAged = calcDaysAged(item.inwardDate);
                  const isOld = daysAged > 80;
                  return (
                    <tr
                      key={item.id.toString()}
                      className="transition-colors hover:bg-accent/20 group"
                      style={{
                        borderBottom: "1px solid oklch(0.22 0.04 240)",
                        background: isOld
                          ? "oklch(0.63 0.22 22 / 0.07)"
                          : undefined,
                      }}
                      data-ocid={`inventory.item.${idx + 1}`}
                    >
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
                        {new Date(
                          Number(item.inwardDate / 1_000_000n),
                        ).toLocaleDateString()}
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
                        {!isAdmin ? (
                          <Select
                            value={item.status}
                            onValueChange={(val) =>
                              handleStatusUpdate(
                                item,
                                val as InventoryItemStatus,
                              )
                            }
                          >
                            <SelectTrigger className="h-7 text-xs w-40 bg-transparent border-0 p-0">
                              <StatusBadge status={item.status} />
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
                              <SelectItem
                                value={InventoryItemStatus.returnInitiated}
                              >
                                Return Initiated
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        ) : (
                          <StatusBadge status={item.status} />
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <SRStatusCell item={item} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          {isAdmin && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditItem(item);
                                  setModalOpen(true);
                                }}
                                className="p-1.5 rounded hover:bg-primary/20 text-muted-foreground hover:text-primary transition-colors"
                                data-ocid={`inventory.edit_button.${idx + 1}`}
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteItem(item)}
                                className="p-1.5 rounded hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-colors"
                                data-ocid={`inventory.delete_button.${idx + 1}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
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

      <ItemModal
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
          data-ocid="inventory.dialog"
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
              data-ocid="inventory.cancel_button"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="inventory.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
