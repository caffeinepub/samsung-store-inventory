import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Shield, User, UserCheck, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { type UserInfo, UserRole } from "../backend";
import { useChangeUserRole, useListUsers } from "../hooks/useQueries";

const roleConfig = {
  [UserRole.admin]: {
    label: "Owner",
    icon: Shield,
    color: "oklch(0.52 0.22 263)",
  },
  [UserRole.user]: {
    label: "Staff",
    icon: UserCheck,
    color: "oklch(0.65 0.18 155)",
  },
  [UserRole.guest]: {
    label: "Guest",
    icon: User,
    color: "oklch(0.73 0.04 240)",
  },
};

export default function UserManagementPage() {
  const { data: users = [], isLoading } = useListUsers();
  const changeRoleMutation = useChangeUserRole();
  const [changingId, setChangingId] = useState<string | null>(null);

  const handleRoleChange = async (
    principalStr: string,
    newRole: UserRole,
    user: UserInfo,
  ) => {
    setChangingId(principalStr);
    try {
      await changeRoleMutation.mutateAsync({
        user: user.principal,
        role: newRole,
      });
      toast.success("User role updated");
    } finally {
      setChangingId(null);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div
        className="rounded-xl overflow-hidden"
        style={{
          background: "oklch(0.17 0.03 240)",
          border: "1px solid oklch(0.26 0.04 240)",
        }}
      >
        <div className="px-5 py-4 border-b border-border flex items-center gap-2">
          <Users
            className="w-4 h-4"
            style={{ color: "oklch(0.52 0.22 263)" }}
          />
          <h2 className="font-semibold text-foreground text-sm">All Users</h2>
          <span
            className="ml-auto text-xs px-2 py-0.5 rounded-full"
            style={{
              background: "oklch(0.52 0.22 263 / 0.2)",
              color: "oklch(0.7 0.15 263)",
            }}
          >
            {users.length} total
          </span>
        </div>

        {isLoading ? (
          <div className="p-5 space-y-3" data-ocid="users.loading_state">
            {["u1", "u2", "u3", "u4"].map((u) => (
              <Skeleton
                key={u}
                className="h-16 rounded-lg"
                style={{ background: "oklch(0.22 0.03 240)" }}
              />
            ))}
          </div>
        ) : users.length === 0 ? (
          <div
            className="px-4 py-12 text-center text-muted-foreground"
            data-ocid="users.empty_state"
          >
            No users found
          </div>
        ) : (
          <div className="divide-y divide-border" data-ocid="users.list">
            {users.map((user, idx) => {
              const principalStr = user.principal.toString();
              const currentRole = user.role;
              const rc = roleConfig[currentRole] ?? roleConfig[UserRole.guest];
              const RoleIcon = rc.icon;
              const displayName = user.profile?.name || "Anonymous";
              const initial = displayName.charAt(0).toUpperCase();

              return (
                <div
                  key={principalStr}
                  className="flex items-center gap-4 px-5 py-4 hover:bg-accent/20 transition-colors"
                  data-ocid={`users.item.${idx + 1}`}
                >
                  <Avatar className="w-9 h-9 shrink-0">
                    <AvatarFallback
                      className="text-sm font-bold text-white"
                      style={{ background: "oklch(0.26 0.04 240)" }}
                    >
                      {initial}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {displayName}
                    </p>
                    <p className="text-xs text-muted-foreground font-mono truncate">
                      {principalStr}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      <RoleIcon
                        className="w-3.5 h-3.5"
                        style={{ color: rc.color }}
                      />
                      <span
                        className="text-xs font-medium"
                        style={{ color: rc.color }}
                      >
                        {rc.label}
                      </span>
                    </div>
                    <Select
                      value={currentRole}
                      disabled={changingId === principalStr}
                      onValueChange={(val) =>
                        handleRoleChange(principalStr, val as UserRole, user)
                      }
                    >
                      <SelectTrigger
                        className="w-28 h-8 text-xs bg-input border-border text-foreground"
                        data-ocid={`users.select.${idx + 1}`}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent
                        style={{
                          background: "oklch(0.19 0.032 240)",
                          border: "1px solid oklch(0.26 0.04 240)",
                        }}
                      >
                        <SelectItem value={UserRole.admin}>Owner</SelectItem>
                        <SelectItem value={UserRole.user}>Staff</SelectItem>
                        <SelectItem value={UserRole.guest}>Guest</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
