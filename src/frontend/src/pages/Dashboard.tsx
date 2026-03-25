import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertCircle,
  Clock,
  Package,
  Settings,
  ShoppingCart,
  TrendingUp,
  Wrench,
} from "lucide-react";
import type { InventoryStats } from "../appTypes";
import {
  useGetAgingItems,
  useGetInventoryStats,
  useGetServiceCentreStats,
} from "../hooks/useQueries";

function KpiCard({
  title,
  value,
  icon: Icon,
  color,
  badge,
}: {
  title: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
  badge?: string;
}) {
  return (
    <div
      className="rounded-xl p-5 flex flex-col gap-4 relative overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, oklch(0.17 0.03 240), oklch(0.19 0.032 240))",
        border: "1px solid oklch(0.26 0.04 240)",
        boxShadow: "0 4px 24px rgba(0,0,0,0.3)",
      }}
    >
      <div
        className="absolute top-0 right-0 w-24 h-24 rounded-bl-full opacity-10"
        style={{ background: color }}
      />
      <div className="flex items-start justify-between">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center"
          style={{ background: `${color}22` }}
        >
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
        {badge && (
          <span
            className="text-xs font-bold px-2 py-0.5 rounded-full text-white"
            style={{ background: "oklch(0.63 0.22 22)" }}
          >
            {badge}
          </span>
        )}
      </div>
      <div>
        <p className="text-3xl font-bold text-foreground">{value}</p>
        <p className="text-xs text-muted-foreground mt-1">{title}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetInventoryStats();
  const { data: agingItems, isLoading: agingLoading } = useGetAgingItems();
  const { data: scStats, isLoading: scStatsLoading } =
    useGetServiceCentreStats();

  const typedStats = stats as InventoryStats | null;
  const agedCount = agingItems?.filter(([, days]) => days > 80n).length ?? 0;
  const isLoading = statsLoading || agingLoading || scStatsLoading;

  const storeKpis = [
    {
      title: "Store — In Stock",
      value: typedStats ? Number(typedStats.inStockCount) : 0,
      icon: Package,
      color: "oklch(0.52 0.22 263)",
    },
    {
      title: "Store — Sold",
      value: typedStats ? Number(typedStats.soldCount) : 0,
      icon: ShoppingCart,
      color: "oklch(0.65 0.18 155)",
    },
    {
      title: "Return Initiated",
      value: typedStats ? Number(typedStats.returnInitiatedCount) : 0,
      icon: AlertCircle,
      color: "oklch(0.75 0.16 80)",
    },
    {
      title: "Return Completed",
      value: typedStats ? Number(typedStats.returnCompletedCount) : 0,
      icon: TrendingUp,
      color: "oklch(0.6 0.18 295)",
    },
    {
      title: "Aged > 80 Days",
      value: agedCount,
      icon: Clock,
      color: "oklch(0.63 0.22 22)",
      badge: agedCount > 0 ? "ACTION" : undefined,
    },
  ];

  const scKpis = [
    {
      title: "SC — In Stock",
      value: scStats ? Number(scStats.inStockCount) : 0,
      icon: Settings,
      color: "oklch(0.52 0.22 263)",
    },
    {
      title: "SC — Sold",
      value: scStats ? Number(scStats.soldCount) : 0,
      icon: Wrench,
      color: "oklch(0.65 0.18 155)",
    },
    {
      title: "SC — Damaged",
      value: scStats ? Number(scStats.damagedCount) : 0,
      icon: AlertCircle,
      color: "oklch(0.63 0.22 22)",
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Store KPIs */}
      <div>
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Samsung Store
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
          {isLoading
            ? ["k1", "k2", "k3", "k4", "k5"].map((k) => (
                <Skeleton
                  key={k}
                  className="h-36 rounded-xl"
                  style={{ background: "oklch(0.17 0.03 240)" }}
                />
              ))
            : storeKpis.map((kpi) => <KpiCard key={kpi.title} {...kpi} />)}
        </div>
      </div>

      {/* SC KPIs */}
      <div>
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Service Centre
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {isLoading
            ? ["s1", "s2", "s3"].map((k) => (
                <Skeleton
                  key={k}
                  className="h-36 rounded-xl"
                  style={{ background: "oklch(0.17 0.03 240)" }}
                />
              ))
            : scKpis.map((kpi) => <KpiCard key={kpi.title} {...kpi} />)}
        </div>
      </div>

      {/* Aging Alert */}
      {agedCount > 0 && (
        <div
          className="rounded-xl p-4 flex items-center gap-3"
          style={{
            background: "oklch(0.63 0.22 22 / 0.12)",
            border: "1px solid oklch(0.63 0.22 22 / 0.4)",
          }}
          data-ocid="dashboard.error_state"
        >
          <Clock
            className="w-5 h-5 shrink-0"
            style={{ color: "oklch(0.63 0.22 22)" }}
          />
          <div>
            <p
              className="text-sm font-semibold"
              style={{ color: "oklch(0.63 0.22 22)" }}
            >
              {agedCount} item{agedCount > 1 ? "s" : ""} aged over 80 days —
              Return deadline approaching!
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Items must be returned to Samsung within 90 days of inward date.
            </p>
          </div>
        </div>
      )}

      {/* Aging items table */}
      {!isLoading && agingItems && agingItems.length > 0 && (
        <div
          className="rounded-xl overflow-hidden"
          style={{
            background: "oklch(0.17 0.03 240)",
            border: "1px solid oklch(0.26 0.04 240)",
          }}
        >
          <div className="px-5 py-4 border-b border-border flex items-center gap-2">
            <TrendingUp
              className="w-4 h-4"
              style={{ color: "oklch(0.52 0.22 263)" }}
            />
            <h2 className="font-semibold text-foreground text-sm">
              Store Inventory Aging
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm" data-ocid="dashboard.table">
              <thead>
                <tr style={{ borderBottom: "1px solid oklch(0.22 0.04 240)" }}>
                  {[
                    "Model Name",
                    "IMEI",
                    "Inward Date",
                    "Days Aged",
                    "Status",
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-5 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {agingItems.map(([item, days], idx) => {
                  const isOld = days > 80n;
                  return (
                    <tr
                      key={item.id.toString()}
                      className="transition-colors hover:bg-accent/30"
                      style={{
                        borderBottom: "1px solid oklch(0.22 0.04 240)",
                        background: isOld
                          ? "oklch(0.63 0.22 22 / 0.08)"
                          : undefined,
                      }}
                      data-ocid={`dashboard.row.item.${idx + 1}`}
                    >
                      <td className="px-5 py-3 font-medium text-foreground">
                        {item.modelName}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground font-mono text-xs">
                        {item.imei}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {new Date(
                          Number(item.inwardDate / 1_000_000n),
                        ).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className="px-2.5 py-0.5 rounded-full text-xs font-bold"
                          style={
                            isOld
                              ? {
                                  background: "oklch(0.63 0.22 22 / 0.25)",
                                  color: "oklch(0.75 0.18 22)",
                                }
                              : {
                                  background: "oklch(0.52 0.22 263 / 0.2)",
                                  color: "oklch(0.7 0.15 263)",
                                }
                          }
                        >
                          {days.toString()} days
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <AgingStatusBadge status={item.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function AgingStatusBadge({ status }: { status: string }) {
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
