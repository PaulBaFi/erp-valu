"use client";

import { useState, useTransition } from "react";
import { Save, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { updateRolePermissions } from "@/app/(erp)/usuarios/actions";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Role = {
  id: string;
  code: string;
  name: string;
};

type Permission = {
  id: string;
  code: string;
  description: string;
};

type RolePermission = {
  role_id: string;
  permission_id: string;
};

type Props = {
  roles: Role[];
  permissions: Permission[];
  assignments: RolePermission[];
  canManage: boolean;
};

export function RolePermissionsManager({
  roles,
  permissions,
  assignments,
  canManage,
}: Props) {
  const firstRole = roles[0]?.id ?? "";

  const [currentAssignments, setCurrentAssignments] =
    useState<RolePermission[]>(assignments);
  const [roleId, setRoleId] = useState(firstRole);
  const [selected, setSelected] = useState<string[]>(
    assignments
      .filter((item) => item.role_id === firstRole)
      .map((item) => item.permission_id),
  );

  const [pending, startTransition] = useTransition();

  const currentRole = roles.find((role) => role.id === roleId);

  function changeRole(nextRoleId: string) {
    setRoleId(nextRoleId);

    setSelected(
      currentAssignments
        .filter((item) => item.role_id === nextRoleId)
        .map((item) => item.permission_id),
    );
  }

  function togglePermission(permissionId: string, checked: boolean) {
    setSelected((current) =>
      checked
        ? [...current, permissionId]
        : current.filter((id) => id !== permissionId),
    );
  }

  function save() {
    if (!roleId || !canManage) return;

    startTransition(async () => {
      const result = await updateRolePermissions(roleId, selected);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      setCurrentAssignments((current) => [
        ...current.filter((item) => item.role_id !== roleId),
        ...selected.map((permissionId) => ({
          role_id: roleId,
          permission_id: permissionId,
        })),
      ]);

      toast.success(result.message);
    });
  }

  return (
    <section className="space-y-5 rounded-lg border bg-background p-4 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-5" />
            <h2 className="font-semibold">Roles y permisos</h2>
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            Configura los permisos funcionales de cada rol.
          </p>
        </div>

        <Select
          value={roleId}
          onValueChange={(value) => {
            if (!value) return;
            changeRole(value);
          }}
        >
          <SelectTrigger className="w-full sm:w-56">
            <SelectValue placeholder="Seleccionar rol" />
          </SelectTrigger>

          <SelectContent>
            {roles.map((role) => (
              <SelectItem key={role.id} value={role.id}>
                {role.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {currentRole && (
        <>
          <div className="rounded-md bg-muted/50 p-3">
            <p className="font-medium">{currentRole.name}</p>
            <p className="text-xs text-muted-foreground">
              Código: {currentRole.code} · {selected.length} permisos
              seleccionados
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {permissions.map((permission) => {
              const checked = selected.includes(permission.id);

              const protectedAdminPermission =
                currentRole.code === "ADMIN" &&
                ["profiles.manage", "profiles.read"].includes(permission.code);

              return (
                <label
                  key={permission.id}
                  className="flex cursor-pointer items-start gap-3 rounded-md border p-3"
                >
                  <Checkbox
                    checked={checked}
                    disabled={!canManage || protectedAdminPermission || pending}
                    onCheckedChange={(value) =>
                      togglePermission(permission.id, value === true)
                    }
                  />

                  <span className="min-w-0">
                    <span className="block text-sm font-medium">
                      {permission.code}
                    </span>

                    <span className="block text-xs text-muted-foreground">
                      {permission.description}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>

          {currentRole.code === "ADMIN" && (
            <p className="text-xs text-muted-foreground">
              Los permisos de administración y consulta de usuarios están
              protegidos para evitar bloquear la gestión del sistema.
            </p>
          )}

          {canManage && (
            <div className="flex justify-end">
              <Button onClick={save} disabled={pending}>
                {pending ? (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                ) : (
                  <Save className="mr-2 size-4" />
                )}
                Guardar permisos
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
