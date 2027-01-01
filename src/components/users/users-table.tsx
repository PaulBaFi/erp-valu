"use client";

import { useTransition } from "react";
import type { ReactNode } from "react";
import { Search, ChevronLeft, ChevronRight, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { removeUserRole } from "@/app/(erp)/usuarios/actions";

import { useServerTable } from "@/hooks/use-server-table";
import { UserRowActions } from "@/components/users/user-row-actions";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Role = {
  id: string;
  name: string;
  code: string;
};

type UserRow = {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  is_active: boolean;
  created_at: string;
  roles: Role[];
};

const STATUS_LABELS: Record<string, string> = {
  all: "Todos los estados",
  active: "Activos",
  inactive: "Inactivos",
};

const SORT_LABELS: Record<string, string> = {
  newest: "Más recientes",
  oldest: "Más antiguos",
  name: "Nombre",
};

export function UsersTable({
  roles,
  toolbarAction,
}: {
  roles: Role[];
  toolbarAction?: ReactNode;
}) {
  const {
    data,
    filters,
    updateFilter,
    page,
    setPage,
    totalCount,
    hasMore,
    loading,
    refresh,
  } = useServerTable<UserRow>("/api/users");

  const [removingRole, startRoleTransition] = useTransition();

  function handleRemoveRole(userId: string, role: Role) {
    if (!window.confirm(`¿Retirar el rol ${role.name}?`)) return;

    startRoleTransition(async () => {
      const result = await removeUserRole(userId, role.id);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      refresh();
    });
  }

  const selectedRoleName =
    filters.roleId === "all"
      ? "Todos los roles"
      : (roles.find((role) => role.id === filters.roleId)?.name ??
        "Todos los roles");

  const selectedStatusLabel = STATUS_LABELS[filters.status] ?? "Todos los estados";
  const selectedSortLabel = SORT_LABELS[filters.sort] ?? "Más recientes";

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="relative w-full xl:max-w-sm">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            value={filters.q}
            onChange={(event) => updateFilter("q", event.target.value)}
            placeholder="Buscar por nombre, correo o teléfono..."
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <Select
            value={filters.status}
            onValueChange={(value) => updateFilter("status", value || "all")}
          >
            <SelectTrigger className="w-full sm:w-44">
              <SelectValue placeholder="Estado">
                <span className="truncate">{selectedStatusLabel}</span>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              <SelectItem value="active">Activos</SelectItem>
              <SelectItem value="inactive">Inactivos</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.roleId}
            onValueChange={(value) => updateFilter("roleId", value || "all")}
          >
            <SelectTrigger className="w-full sm:w-44">
              <SelectValue placeholder="Rol">
                <span className="truncate">{selectedRoleName}</span>
              </SelectValue>
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="all">Todos los roles</SelectItem>
              {roles.map((role) => (
                <SelectItem key={role.id} value={role.id}>
                  {role.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.sort}
            onValueChange={(value) => updateFilter("sort", value || "newest")}
          >
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="Ordenar">
                <span className="truncate">{selectedSortLabel}</span>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Más recientes</SelectItem>
              <SelectItem value="oldest">Más antiguos</SelectItem>
              <SelectItem value="name">Nombre</SelectItem>
            </SelectContent>
          </Select>

          {toolbarAction}
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border bg-background">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="text-sm text-muted-foreground">
            {totalCount} usuarios registrados
          </p>

          {loading && (
            <Loader2 className="size-4 animate-spin text-muted-foreground" />
          )}
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuario</TableHead>
                <TableHead>Contacto</TableHead>
                <TableHead>Roles</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Registro</TableHead>
                <TableHead className="min-w-56">Administración</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {data.length === 0 && loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center">
                    <Loader2 className="mx-auto size-5 animate-spin" />
                    <span className="mt-2 block text-sm text-muted-foreground">
                      Cargando usuarios...
                    </span>
                  </TableCell>
                </TableRow>
              ) : data.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="h-32 text-center text-muted-foreground"
                  >
                    No se encontraron usuarios.
                  </TableCell>
                </TableRow>
              ) : (
                data.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="min-w-40 font-medium">
                      {user.full_name || "Sin nombre"}
                    </TableCell>

                    <TableCell className="min-w-48">
                      <div>{user.email || "Sin correo"}</div>
                      <div className="text-xs text-muted-foreground">
                        {user.phone || "Sin teléfono"}
                      </div>
                    </TableCell>

                    <TableCell className="min-w-40">
                      <div className="flex flex-wrap gap-1">
                        {user.roles.length ? (
                          user.roles.map((role) => (
                            <Badge
                              key={role.id}
                              variant="secondary"
                              className="gap-1 pr-1"
                            >
                              <span>{role.name}</span>
                              <button
                                type="button"
                                disabled={removingRole || loading}
                                onClick={() => handleRemoveRole(user.id, role)}
                                title={`Retirar rol ${role.name}`}
                                aria-label={`Retirar rol ${role.name}`}
                                className="rounded-sm p-0.5 hover:bg-foreground/10 disabled:opacity-50"
                              >
                                <X className="size-3" />
                              </button>
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            Sin rol
                          </span>
                        )}
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant={user.is_active ? "default" : "destructive"}
                      >
                        {user.is_active ? "Activo" : "Inactivo"}
                      </Badge>
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {new Intl.DateTimeFormat("es-PE", {
                        dateStyle: "medium",
                      }).format(new Date(user.created_at))}
                    </TableCell>

                    <TableCell>
                      <UserRowActions
                        userId={user.id}
                        fullName={user.full_name ?? ""}
                        phone={user.phone ?? ""}
                        active={user.is_active}
                        assignedRoles={user.roles}
                        availableRoles={roles}
                        onChanged={refresh}
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex items-center justify-between border-t px-4 py-3">
          <p className="text-xs text-muted-foreground">Página {page}</p>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
            >
              <ChevronLeft className="mr-1 size-4" />
              Anterior
            </Button>

            <Button
              variant="outline"
              size="sm"
              disabled={!hasMore || loading}
              onClick={() => setPage((current) => current + 1)}
            >
              Siguiente
              <ChevronRight className="ml-1 size-4" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}