"use client";

import { ChevronLeft, ChevronRight, Loader2, Search } from "lucide-react";

import { useServerTable } from "@/hooks/use-server-table";

import {
  SpecialistForm,
  type Specialist,
} from "@/components/specialists/specialist-form";

import { SpecialistRowActions } from "@/components/specialists/specialist-row-actions";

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

const FILTER_STATUS_LABELS: Record<string, string> = {
  all: "Todos los estados",
  active: "Activos",
  inactive: "Inactivos",
  on_leave: "En descanso",
};

const SORT_LABELS: Record<string, string> = {
  newest: "Más recientes",
  oldest: "Más antiguos",
  name: "Nombre",
};

const statusLabels: Record<string, string> = {
  ACTIVE: "Activo",
  INACTIVE: "Inactivo",
  ON_LEAVE: "En descanso",
};

const engagementLabels: Record<string, string> = {
  EMPLOYEE: "Empleado",
  INDEPENDENT: "Independiente",
};

function formatDate(value: string | null) {
  if (!value) return "—";

  return new Intl.DateTimeFormat("es-PE", {
    dateStyle: "medium",
  }).format(new Date(`${value.slice(0, 10)}T00:00:00`));
}

export function SpecialistsTable({
  canManage,
  canManageCatalog,
}: {
  canManage: boolean;
  canManageCatalog: boolean;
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
  } = useServerTable<Specialist>("/api/specialists");

  const canManageAssignments = canManage || canManageCatalog;

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="relative w-full xl:max-w-md">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            value={filters.q}
            onChange={(event) => updateFilter("q", event.target.value)}
            placeholder="Buscar por nombre, documento, correo o teléfono..."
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
                {FILTER_STATUS_LABELS[filters.status] ?? "Todos los estados"}
              </SelectValue>
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              <SelectItem value="active">Activos</SelectItem>
              <SelectItem value="inactive">Inactivos</SelectItem>
              <SelectItem value="on_leave">En descanso</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.sort}
            onValueChange={(value) => updateFilter("sort", value || "newest")}
          >
            <SelectTrigger>
              <SelectValue placeholder="Ordenar">
                {SORT_LABELS[filters.sort] ?? "Más recientes"}
              </SelectValue>
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="newest">Más recientes</SelectItem>
              <SelectItem value="oldest">Más antiguos</SelectItem>
              <SelectItem value="name">Nombre</SelectItem>
            </SelectContent>
          </Select>

          {canManage && <SpecialistForm onSaved={refresh} />}
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border bg-background">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="text-sm text-muted-foreground">
            {totalCount} especialistas registrados
          </p>

          {loading && (
            <Loader2 className="size-4 animate-spin text-muted-foreground" />
          )}
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Especialista</TableHead>
                <TableHead>Documento</TableHead>
                <TableHead>Contacto</TableHead>
                <TableHead>Vinculación</TableHead>
                <TableHead>Inicio</TableHead>
                <TableHead>Estado</TableHead>
                {canManageAssignments && <TableHead>Acciones</TableHead>}
              </TableRow>
            </TableHeader>

            <TableBody>
              {loading && data.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={canManageAssignments ? 7 : 6}
                    className="h-32 text-center"
                  >
                    <Loader2 className="mx-auto size-5 animate-spin" />
                    <span className="mt-2 block text-sm text-muted-foreground">
                      Cargando especialistas...
                    </span>
                  </TableCell>
                </TableRow>
              ) : data.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={canManageAssignments ? 7 : 6}
                    className="h-32 text-center text-muted-foreground"
                  >
                    No se encontraron especialistas.
                  </TableCell>
                </TableRow>
              ) : (
                data.map((specialist) => (
                  <TableRow key={specialist.id}>
                    <TableCell className="min-w-44">
                      <p className="font-medium">
                        {specialist.first_name} {specialist.last_name}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        Fin: {formatDate(specialist.end_date)}
                      </p>
                    </TableCell>

                    <TableCell className="min-w-32">
                      <p>{specialist.document_type ?? "—"}</p>

                      <p className="text-xs text-muted-foreground">
                        {specialist.document_number ?? "Sin documento"}
                      </p>
                    </TableCell>

                    <TableCell className="min-w-48">
                      <p>{specialist.phone ?? "Sin teléfono"}</p>

                      <p className="text-xs text-muted-foreground">
                        {specialist.email ?? "Sin correo"}
                      </p>
                    </TableCell>

                    <TableCell>
                      {engagementLabels[specialist.engagement_type] ??
                        specialist.engagement_type}
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {formatDate(specialist.start_date)}
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant={
                          specialist.status === "ACTIVE"
                            ? "default"
                            : "secondary"
                        }
                      >
                        {statusLabels[specialist.status] ?? specialist.status}
                      </Badge>
                    </TableCell>

                    {canManageAssignments && (
                      <TableCell>
                        <SpecialistRowActions
                          specialist={specialist}
                          onChanged={refresh}
                          canManage={canManage}
                          canManageCatalog={canManageCatalog}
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
