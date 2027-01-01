"use client";

import { useTransition } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Search,
  UserCheck,
  UserX,
} from "lucide-react";
import { toast } from "sonner";

import { setSpecialtyStatus } from "@/app/(erp)/especialistas/specialties-actions";
import { useServerTable } from "@/hooks/use-server-table";

import {
  SpecialtyForm,
  type Specialty,
} from "@/components/specialists/specialty-form";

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

const STATUS_LABELS: Record<string, string> = {
  all: "Todos los estados",
  active: "Activas",
  inactive: "Inactivas",
};

const SORT_LABELS: Record<string, string> = {
  newest: "Nombre A-Z",
  oldest: "Nombre Z-A",
};

function SpecialtyActions({
  specialty,
  onChanged,
}: {
  specialty: Specialty;
  onChanged: () => void;
}) {
  const [pending, startTransition] = useTransition();

  function toggleStatus() {
    const nextStatus = !specialty.is_active;

    const message = nextStatus
      ? "¿Habilitar nuevamente esta especialidad?"
      : "¿Desactivar esta especialidad? Se conservarán las asignaciones históricas.";

    if (!window.confirm(message)) return;

    startTransition(async () => {
      const result = await setSpecialtyStatus(specialty.id, nextStatus);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      onChanged();
    });
  }

  return (
    <div className="flex items-center gap-2">
      <SpecialtyForm
        key={`${specialty.id}-${specialty.name}-${specialty.description}`}
        specialty={specialty}
        onSaved={onChanged}
      />

      <Button
        type="button"
        size="icon"
        variant="outline"
        disabled={pending}
        onClick={toggleStatus}
        aria-label={
          specialty.is_active
            ? "Desactivar especialidad"
            : "Habilitar especialidad"
        }
      >
        {pending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : specialty.is_active ? (
          <UserX className="size-4" />
        ) : (
          <UserCheck className="size-4" />
        )}
      </Button>
    </div>
  );
}

export function SpecialtiesTable({ canManage }: { canManage: boolean }) {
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
  } = useServerTable<Specialty>("/api/specialties");

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="relative w-full xl:max-w-md">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            value={filters.q}
            onChange={(event) => updateFilter("q", event.target.value)}
            placeholder="Buscar especialidad..."
            className="pl-9"
          />
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Select
            value={filters.status}
            onValueChange={(value) => updateFilter("status", value || "all")}
          >
            <SelectTrigger>
              <SelectValue placeholder="Estado">
                {STATUS_LABELS[filters.status] ?? "Todos los estados"}
              </SelectValue>
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              <SelectItem value="active">Activas</SelectItem>
              <SelectItem value="inactive">Inactivas</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.sort}
            onValueChange={(value) => updateFilter("sort", value || "newest")}
          >
            <SelectTrigger>
              <SelectValue placeholder="Ordenar">
                {SORT_LABELS[filters.sort] ?? "Nombre A-Z"}
              </SelectValue>
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="newest">Nombre A-Z</SelectItem>
              <SelectItem value="oldest">Nombre Z-A</SelectItem>
            </SelectContent>
          </Select>

          {canManage && <SpecialtyForm onSaved={refresh} />}
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border bg-background">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="text-sm text-muted-foreground">
            {totalCount} especialidades registradas
          </p>

          {loading && (
            <Loader2 className="size-4 animate-spin text-muted-foreground" />
          )}
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Especialidad</TableHead>
                <TableHead>Descripción</TableHead>
                <TableHead>Estado</TableHead>
                {canManage && <TableHead>Acciones</TableHead>}
              </TableRow>
            </TableHeader>

            <TableBody>
              {loading && data.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={canManage ? 4 : 3}
                    className="h-32 text-center"
                  >
                    <Loader2 className="mx-auto size-5 animate-spin" />
                    <span className="mt-2 block text-sm text-muted-foreground">
                      Cargando especialidades...
                    </span>
                  </TableCell>
                </TableRow>
              ) : data.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={canManage ? 4 : 3}
                    className="h-32 text-center text-muted-foreground"
                  >
                    No se encontraron especialidades.
                  </TableCell>
                </TableRow>
              ) : (
                data.map((specialty) => (
                  <TableRow key={specialty.id}>
                    <TableCell className="min-w-48 font-medium">
                      {specialty.name}
                    </TableCell>

                    <TableCell className="min-w-64 text-muted-foreground">
                      {specialty.description || "Sin descripción"}
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant={specialty.is_active ? "default" : "secondary"}
                      >
                        {specialty.is_active ? "Activa" : "Inactiva"}
                      </Badge>
                    </TableCell>

                    {canManage && (
                      <TableCell>
                        <SpecialtyActions
                          specialty={specialty}
                          onChanged={refresh}
                        />
                      </TableCell>
                    )}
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
              size="sm"
              variant="outline"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
            >
              <ChevronLeft className="mr-1 size-4" />
              Anterior
            </Button>

            <Button
              size="sm"
              variant="outline"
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
