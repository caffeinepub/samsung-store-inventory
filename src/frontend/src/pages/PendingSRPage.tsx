import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { InventoryItemUpdate, Time } from "../backend";
import {
  calcDaysAged,
  toTime,
  useGetPendingSRItems,
  useUpdateInventoryItem,
} from "../hooks/useQueries";

type InventoryItemUpdateExt = InventoryItemUpdate & { srReceivedDate?: Time };

export default function PendingSRPage() {
  const { data: items = [], isLoading } = useGetPendingSRItems();
  const updateMutation = useUpdateInventoryItem();
  const [srInputs, setSrInputs] = useState<Record<string, string>>({});
  const [srDateInputs, setSrDateInputs] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const handleSaveSR = async (id: bigint) => {
    const key = id.toString();
    const srNum = srInputs[key]?.trim();
    if (!srNum) return;
    const srDateStr = srDateInputs[key]?.trim();
    const srReceivedDate = srDateStr ? toTime(new Date(srDateStr)) : undefined;
    const update: InventoryItemUpdateExt = { srNumber: srNum, srReceivedDate };
    setSavingId(key);
    try {
      await updateMutation.mutateAsync({
        id,
        update: update as InventoryItemUpdate,
      });
      toast.success("SR Number saved");
      setSrInputs((prev) => ({ ...prev, [key]: "" }));
      setSrDateInputs((prev) => ({ ...prev, [key]: "" }));
    } finally {
      setSavingId(null);
    }
  };

  const skeletonRows = ["r1", "r2", "r3"];
  const skeletonCols = ["c1", "c2", "c3", "c4", "c5", "c6"];

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Alert banner */}
      {items.length > 0 && (
        <div
          className="rounded-xl p-4 flex items-center gap-3"
          style={{
            background: "oklch(0.75 0.16 80 / 0.1)",
            border: "1px solid oklch(0.75 0.16 80 / 0.35)",
          }}
        >
          <AlertCircle
            className="w-5 h-5 shrink-0"
            style={{ color: "oklch(0.75 0.16 80)" }}
          />
          <p className="text-sm" style={{ color: "oklch(0.82 0.12 80)" }}>
            <strong>{items.length}</strong> item{items.length > 1 ? "s" : ""}{" "}
            with Return Initiated status are missing SR numbers.
          </p>
        </div>
      )}

      {/* Table */}
      <div
        className="rounded-xl overflow-hidden"
        style={{
          background: "oklch(0.17 0.03 240)",
          border: "1px solid oklch(0.26 0.04 240)",
        }}
      >
        <div className="px-5 py-4 border-b border-border">
          <h2 className="font-semibold text-foreground text-sm">
            Items Pending SR Number
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Add SR numbers to complete the return process.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-ocid="pending-sr.table">
            <thead>
              <tr style={{ borderBottom: "1px solid oklch(0.22 0.04 240)" }}>
                {[
                  "Model Name",
                  "IMEI",
                  "Serial Number",
                  "Inward Date",
                  "Days Aged",
                  "SR Number & Received Date",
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
              {!isLoading && items.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-muted-foreground"
                    data-ocid="pending-sr.empty_state"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <Check
                        className="w-8 h-8"
                        style={{ color: "oklch(0.65 0.18 155)" }}
                      />
                      <span>All returns have SR numbers assigned!</span>
                    </div>
                  </td>
                </tr>
              )}
              {!isLoading &&
                items.map((item, idx) => {
                  const daysAged = calcDaysAged(item.inwardDate);
                  const isOld = daysAged > 80;
                  const key = item.id.toString();
                  return (
                    <tr
                      key={key}
                      className="transition-colors hover:bg-accent/20"
                      style={{
                        borderBottom: "1px solid oklch(0.22 0.04 240)",
                        background: isOld
                          ? "oklch(0.63 0.22 22 / 0.07)"
                          : undefined,
                      }}
                      data-ocid={`pending-sr.item.${idx + 1}`}
                    >
                      <td className="px-4 py-3 font-medium text-foreground">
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
                          className="px-2.5 py-0.5 rounded-full text-xs font-bold"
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
                        <div className="flex flex-wrap items-center gap-2">
                          <Input
                            placeholder="SR-XXXXXXXX"
                            value={srInputs[key] || ""}
                            onChange={(e) =>
                              setSrInputs((prev) => ({
                                ...prev,
                                [key]: e.target.value,
                              }))
                            }
                            className="h-8 text-xs w-32 bg-input border-border text-foreground"
                            onKeyDown={(e) =>
                              e.key === "Enter" && handleSaveSR(item.id)
                            }
                            data-ocid="pending-sr.input"
                          />
                          <Input
                            type="date"
                            value={srDateInputs[key] || ""}
                            onChange={(e) =>
                              setSrDateInputs((prev) => ({
                                ...prev,
                                [key]: e.target.value,
                              }))
                            }
                            className="h-8 text-xs w-36 bg-input border-border text-foreground"
                            title="SR Received Date"
                            data-ocid="pending-sr.select"
                          />
                          <Button
                            size="sm"
                            disabled={
                              !srInputs[key]?.trim() || savingId === key
                            }
                            onClick={() => handleSaveSR(item.id)}
                            className="h-8 text-xs"
                            style={{
                              background: "oklch(0.52 0.22 263)",
                              color: "white",
                            }}
                            data-ocid={`pending-sr.save_button.${idx + 1}`}
                          >
                            Save
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
