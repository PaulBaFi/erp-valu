"use client";

import { ChevronLeft, ChevronRight, Loader2, Search } from "lucide-react";

import { useServerTable } from "@/hooks/use-server-table";
import { CustomerRowActions } from "@/components/customers/customer-row-actions";
import { CustomerForm } from "@/components/customers/customer-form";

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

type Customer = {
  id: string;
  first_name: string;
  last_name: string;
  document_type: string | null;
  document_number: string | null;
  email: string | null;
  phone: string | null;
  birth_date: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

const STATUS_LABELS: Record<string, string> = {
  all: "Todos",
  active: "Activos",
  inactive: "Inactivos",
};

const SORT_LABELS: Record<string, string> = {
  newest: "Más recientes",
  oldest: "Más antiguos",
  name: "Nombre",
};

export function CustomersTable({ canManage }: { canManage: boolean }) {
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
  } = useServerTable<Customer>("/api/customers");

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
                {STATUS_LABELS[filters.status] ?? "Todos"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="active">Activos</SelectItem>
              <SelectItem value="inactive">Inactivos</SelectItem>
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

          {canManage && <CustomerForm onCreated={refresh} />}
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border bg-background">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="text-sm text-muted-foreground">
            {totalCount} clientes registrados
          </p>

          {loading && (
            <Loader2 className="size-4 animate-spin text-muted-foreground" />
          )}
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cliente</TableHead>
                <TableHead>Documento</TableHead>
                <TableHead>Contacto</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Registro</TableHead>
                {canManage && <TableHead>Acciones</TableHead>}
              </TableRow>
            </TableHeader>

            <TableBody>
              {loading && data.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={canManage ? 6 : 5}
                    className="h-32 text-center"
                  >
                    <Loader2 className="mx-auto size-5 animate-spin" />
                    <span className="mt-2 block text-sm text-muted-foreground">
                      Cargando clientes...
                    </span>
                  </TableCell>
                </TableRow>
              ) : data.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={canManage ? 6 : 5}
                    className="h-32 text-center text-muted-foreground"
                  >
                    No se encontraron clientes.
                  </TableCell>
                </TableRow>
              ) : (
                data.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell className="min-w-44">
                      <p className="font-medium">
                        {customer.first_name} {customer.last_name}
                      </p>
                    </TableCell>

                    <TableCell className="min-w-32">
                      <p>{customer.document_type ?? "—"}</p>
                      <p className="text-xs text-muted-foreground">
                        {customer.document_number ?? "Sin documento"}
                      </p>
                    </TableCell>

                    <TableCell className="min-w-48">
                      <p>{customer.phone ?? "Sin teléfono"}</p>
                      <p className="text-xs text-muted-foreground">
                        {customer.email ?? "Sin correo"}
                      </p>
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant={customer.is_active ? "default" : "secondary"}
                      >
                        {customer.is_active ? "Activo" : "Inactivo"}
                      </Badge>
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {new Intl.DateTimeFormat("es-PE", {
                        dateStyle: "medium",
                      }).format(new Date(customer.created_at))}
                    </TableCell>

                    {canManage && (
                      <TableCell>
                        <CustomerRowActions
                          customer={customer}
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
