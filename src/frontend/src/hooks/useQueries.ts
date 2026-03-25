import type { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  InventoryStats,
  ServiceCentreItem,
  ServiceCentreItemInput,
  ServiceCentreItemUpdate,
  ServiceCentreStats,
} from "../appTypes";
import {
  type InventoryItem,
  type InventoryItemInput,
  InventoryItemStatus,
  type InventoryItemUpdate,
  type UserProfile,
  type UserRole,
} from "../backend";
import { useActor } from "./useActor";

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isCallerAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCallerUserRole() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["callerUserRole"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetInventoryStats() {
  const { actor, isFetching } = useActor();
  return useQuery<InventoryStats | null>({
    queryKey: ["inventoryStats"],
    queryFn: async () => {
      if (!actor) return null;
      return (actor as any).getInventoryStats() as Promise<InventoryStats>;
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAgingItems() {
  const { actor, isFetching } = useActor();
  return useQuery<Array<[InventoryItem, bigint]>>({
    queryKey: ["agingItems"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAgingOfInventoryItems();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllInventoryItems() {
  const { actor, isFetching } = useActor();
  return useQuery<InventoryItem[]>({
    queryKey: ["allInventoryItems"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllInventoryItems();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetPendingSRItems() {
  const { actor, isFetching } = useActor();
  return useQuery<InventoryItem[]>({
    queryKey: ["pendingSRItems"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPendingSRItems();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetInventoryItemsByStatus(status: InventoryItemStatus) {
  const { actor, isFetching } = useActor();
  return useQuery<InventoryItem[]>({
    queryKey: ["inventoryByStatus", status],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getInventoryItemsByStatus(status);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetInventoryItemsByDateRange(
  startDate: bigint,
  endDate: bigint,
  enabled: boolean,
) {
  const { actor, isFetching } = useActor();
  return useQuery<InventoryItem[]>({
    queryKey: [
      "inventoryByDateRange",
      startDate.toString(),
      endDate.toString(),
    ],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getInventoryItemsByDateRange(startDate, endDate);
    },
    enabled: !!actor && !isFetching && enabled,
  });
}

export function useGetSalesSummary(
  startDate: bigint,
  endDate: bigint,
  enabled: boolean,
) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["salesSummary", startDate.toString(), endDate.toString()],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getSalesSummary(startDate, endDate);
    },
    enabled: !!actor && !isFetching && enabled,
  });
}

export function useListUsers() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["listUsers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listUsers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddInventoryItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: InventoryItemInput) => {
      if (!actor) throw new Error("Actor not available");
      return (actor as any).addInventoryItem(input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allInventoryItems"] });
      queryClient.invalidateQueries({ queryKey: ["inventoryStats"] });
      queryClient.invalidateQueries({ queryKey: ["agingItems"] });
      queryClient.invalidateQueries({ queryKey: ["pendingSRItems"] });
      queryClient.invalidateQueries({ queryKey: ["inventoryByStatus"] });
    },
  });
}

export function useUpdateInventoryItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      update,
    }: { id: bigint; update: InventoryItemUpdate }) => {
      if (!actor) throw new Error("Actor not available");
      return (actor as any).updateInventoryItem(id, update);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allInventoryItems"] });
      queryClient.invalidateQueries({ queryKey: ["inventoryStats"] });
      queryClient.invalidateQueries({ queryKey: ["agingItems"] });
      queryClient.invalidateQueries({ queryKey: ["pendingSRItems"] });
      queryClient.invalidateQueries({ queryKey: ["inventoryByStatus"] });
    },
  });
}

export function useDeleteInventoryItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteInventoryItem(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allInventoryItems"] });
      queryClient.invalidateQueries({ queryKey: ["inventoryStats"] });
      queryClient.invalidateQueries({ queryKey: ["agingItems"] });
      queryClient.invalidateQueries({ queryKey: ["pendingSRItems"] });
      queryClient.invalidateQueries({ queryKey: ["inventoryByStatus"] });
    },
  });
}

// ── Service Centre hooks ──

export function useGetAllServiceCentreItems() {
  const { actor, isFetching } = useActor();
  return useQuery<ServiceCentreItem[]>({
    queryKey: ["allServiceCentreItems"],
    queryFn: async () => {
      if (!actor) return [];
      return (actor as any).getAllServiceCentreItems() as Promise<
        ServiceCentreItem[]
      >;
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetServiceCentreStats() {
  const { actor, isFetching } = useActor();
  return useQuery<ServiceCentreStats | null>({
    queryKey: ["serviceCentreStats"],
    queryFn: async () => {
      if (!actor) return null;
      return (
        actor as any
      ).getServiceCentreStats() as Promise<ServiceCentreStats>;
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddServiceCentreItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: ServiceCentreItemInput) => {
      if (!actor) throw new Error("Actor not available");
      return (actor as any).addServiceCentreItem(input) as Promise<bigint>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allServiceCentreItems"] });
      queryClient.invalidateQueries({ queryKey: ["serviceCentreStats"] });
    },
  });
}

export function useUpdateServiceCentreItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      update,
    }: { id: bigint; update: ServiceCentreItemUpdate }) => {
      if (!actor) throw new Error("Actor not available");
      return (actor as any).updateServiceCentreItem(
        id,
        update,
      ) as Promise<void>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allServiceCentreItems"] });
      queryClient.invalidateQueries({ queryKey: ["serviceCentreStats"] });
    },
  });
}

export function useDeleteServiceCentreItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return (actor as any).deleteServiceCentreItem(id) as Promise<void>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allServiceCentreItems"] });
      queryClient.invalidateQueries({ queryKey: ["serviceCentreStats"] });
    },
  });
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Actor not available");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

export function useChangeUserRole() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ user, role }: { user: Principal; role: UserRole }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.changeUserRole(user, role);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["listUsers"] });
    },
  });
}

export function calcDaysAged(inwardDate: bigint): number {
  return Math.floor(
    (Date.now() - Number(inwardDate / 1_000_000n)) / (1000 * 60 * 60 * 24),
  );
}

export function toTime(date: Date): bigint {
  return BigInt(date.getTime()) * 1_000_000n;
}

export function fromTime(time: bigint): Date {
  return new Date(Number(time / 1_000_000n));
}

export { InventoryItemStatus };
