"use client";

import { useMemo, useState, useTransition } from "react";
import { Loader2, Lock, Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { updateRolePermissions } from "@/app/(erp)/usuarios/actions";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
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

const PROTECTED_ADMIN_CODES = new Set(["profiles.manage", "profiles.read"]);

function getModuleName(code: string) {
  const [prefix] = code.split(".");
  return prefix || "general";
}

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

  const [selected, setSelected] = useState<string[]>(() =>
    assignments
      .filter((item) => item.role_id === firstRole)
      .map((item) => item.permission_id),
  );

  const [pending, startTransition] = useTransition();

  const currentRole = roles.find((role) => role.id === roleId);

  const groupedPermissions = useMemo(() => {
    const map = new Map<string, Permission[]>();

    for (const permission of permissions) {
      const moduleKey = getModuleName(permission.code);
      const list = map.get(moduleKey) ?? [];
      list.push(permission);
      map.set(moduleKey, list);
    }

    return Array.from(map.entries());
  }, [permissions]);

  function isProtected(permission: Permission) {
    return (
      currentRole?.code === "ADMIN" &&
      PROTECTED_ADMIN_CODES.has(permission.code)
    );
  }

  function changeRole(nextRoleId: string | null) {
    if (!nextRoleId) return;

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
        ? current.includes(permissionId)
          ? current
          : [...current, permissionId]
        : current.filter((id) => id !== permissionId),
    );
  }

  function toggleModule(modulePermissions: Permission[]) {
    if (!canManage || pending) return;

    const editableIds = modulePermissions
      .filter((perm) => !isProtected(perm))
      .map((perm) => perm.id);

    if (editableIds.length === 0) return;

    const allSelected = editableIds.every((id) => selected.includes(id));

    setSelected((current) => {
      if (allSelected) {
        return current.filter((id) => !editableIds.includes(id));
      }
      const next = new Set(current);
      for (const id of editableIds) {
        next.add(id);
      }
      return Array.from(next);
    });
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
    <section className="space-y-6 rounded-xl border bg-background p-4 sm:p-6">
      <div className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-5 text-primary" />
            <h2 className="text-base font-semibold tracking-tight">
              Roles y permisos
            </h2>
          </div>

          <p className="text-sm text-muted-foreground">
            Define el alcance funcional por rol y guarda los cambios al
            terminar.
          </p>
        </div>

        <Select value={roleId} onValueChange={changeRole}>
          <SelectTrigger className="w-full sm:w-64">
            <SelectValue placeholder="Seleccionar rol">
              {currentRole?.name ?? "Seleccionar rol"}
            </SelectValue>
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

      {currentRole ? (
        <>
          <div className="flex flex-col gap-3 rounded-lg border bg-muted/40 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-medium">{currentRole.name}</span>
              <Badge variant="secondary" className="font-mono text-xs">
                {currentRole.code}
              </Badge>
            </div>

            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span>
                <strong className="font-medium text-foreground">
                  {selected.length}
                </strong>{" "}
                de {permissions.length} permisos activos
              </span>
              {!canManage && (
                <Badge variant="outline" className="gap-1">
                  <Lock className="size-3" />
                  Solo lectura
                </Badge>
              )}
            </div>
          </div>

          <div className="space-y-5">
            {groupedPermissions.map(([moduleKey, modulePermissions]) => {
              const editablePermissions = modulePermissions.filter(
                (perm) => !isProtected(perm),
              );
              const allEditableChecked =
                editablePermissions.length > 0 &&
                editablePermissions.every((perm) => selected.includes(perm.id));
              const activeInModule = modulePermissions.filter((perm) =>
                selected.includes(perm.id),
              ).length;

              return (
                <div key={moduleKey} className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {moduleKey}
                      </h3>
                      <span className="text-xs text-muted-foreground">
                        ({activeInModule}/{modulePermissions.length})
                      </span>
                    </div>

                    {canManage && editablePermissions.length > 0 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                        disabled={pending}
                        onClick={() => toggleModule(modulePermissions)}
                      >
                        {allEditableChecked
                          ? "Quitar módulo"
                          : "Activar módulo"}
                      </Button>
                    )}
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {modulePermissions.map((permission) => {
                      const checked = selected.includes(permission.id);
                      const locked = isProtected(permission);

                      return (
                        <label
                          key={permission.id}
                          className={cn(
                            "flex items-start gap-3 rounded-lg border p-3 transition-colors",
                            canManage && !locked
                              ? "cursor-pointer"
                              : "cursor-default",
                            checked
                              ? "border-primary/35 bg-primary/[0.04]"
                              : "bg-background hover:bg-muted/30",
                            locked && "opacity-80",
                          )}
                        >
                          <Checkbox
                            checked={checked}
                            disabled={!canManage || locked || pending}
                            onCheckedChange={(value) =>
                              togglePermission(permission.id, value === true)
                            }
                            className="mt-0.5"
                          />

                          <span className="min-w-0 flex-1 space-y-1">
                            <span className="flex items-center justify-between gap-2">
                              <span className="truncate font-mono text-xs font-medium">
                                {permission.code}
                              </span>

                              {locked && (
                                <Badge
                                  variant="outline"
                                  className="shrink-0 gap-1 px-1.5 py-0 text-[10px]"
                                >
                                  <Lock className="size-2.5" />
                                  Fijo
                                </Badge>
                              )}
                            </span>

                            <span className="block text-xs leading-relaxed text-muted-foreground">
                              {permission.description}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
            {currentRole.code === "ADMIN" ? (
              <p className="text-xs text-muted-foreground">
                Los permisos <code className="font-mono">profiles.manage</code>{" "}
                y <code className="font-mono">profiles.read</code> permanecen
                activos en <code className="font-mono">ADMIN</code> para evitar
                bloqueos.
              </p>
            ) : (
              <span className="text-xs text-muted-foreground">
                Los cambios aplican a nuevas verificaciones de sesión y rutas.
              </span>
            )}

            {canManage && (
              <Button onClick={save} disabled={pending} className="shrink-0">
                {pending ? (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                ) : (
                  <Save className="mr-2 size-4" />
                )}
                Guardar permisos
              </Button>
            )}
          </div>
        </>
      ) : (
        <p className="py-10 text-center text-sm text-muted-foreground">
          No hay roles disponibles.
        </p>
      )}
    </section>
  );
}
