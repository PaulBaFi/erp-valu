"use client";

import { useState, useTransition } from "react";
import { Loader2, Pencil, UserCheck, UserX } from "lucide-react";
import { toast } from "sonner";

import {
  setCustomerStatus,
  updateCustomer,
} from "@/app/(erp)/clientes/actions";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
};

export function CustomerRowActions({
  customer,
  onChanged,
}: {
  customer: Customer;
  onChanged: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const [values, setValues] = useState({
    firstName: customer.first_name,
    lastName: customer.last_name,
    documentType: customer.document_type ?? "",
    documentNumber: customer.document_number ?? "",
    email: customer.email ?? "",
    phone: customer.phone ?? "",
    birthDate: customer.birth_date ?? "",
    notes: customer.notes ?? "",
  });

  function update(key: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startTransition(async () => {
      const result = await updateCustomer(customer.id, values);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      setOpen(false);
      onChanged();
    });
  }

  function changeStatus() {
    const nextStatus = !customer.is_active;

    if (
      !window.confirm(
        nextStatus
          ? "¿Habilitar nuevamente a este cliente?"
          : "¿Desactivar este cliente? Sus registros históricos se conservarán.",
      )
    ) {
      return;
    }

    startTransition(async () => {
      const result = await setCustomerStatus(customer.id, nextStatus);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      onChanged();
    });
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          size="icon"
          variant="outline"
          aria-label="Editar cliente"
          disabled={pending}
          onClick={() => setOpen(true)}
        >
          <Pencil className="size-4" />
        </Button>

        <Button
          type="button"
          size="icon"
          variant="outline"
          aria-label={
            customer.is_active ? "Desactivar cliente" : "Habilitar cliente"
          }
          disabled={pending}
          onClick={changeStatus}
        >
          {pending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : customer.is_active ? (
            <UserX className="size-4" />
          ) : (
            <UserCheck className="size-4" />
          )}
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar cliente</DialogTitle>
          </DialogHeader>

          <form onSubmit={save} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Nombres *</Label>
                <Input
                  value={values.firstName}
                  onChange={(e) => update("firstName", e.target.value)}
                  maxLength={80}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Apellidos *</Label>
                <Input
                  value={values.lastName}
                  onChange={(e) => update("lastName", e.target.value)}
                  maxLength={100}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Tipo de documento</Label>
                <Select
                  value={values.documentType || "none"}
                  onValueChange={(value) =>
                    update("documentType", value === "none" ? "" : value || "")
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar documento" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Sin documento</SelectItem>
                    <SelectItem value="DNI">DNI</SelectItem>
                    <SelectItem value="CE">Carné de extranjería</SelectItem>
                    <SelectItem value="PASSPORT">Pasaporte</SelectItem>
                    <SelectItem value="OTHER">Otro</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Número de documento</Label>
                <Input
                  value={values.documentNumber}
                  onChange={(e) => update("documentNumber", e.target.value)}
                  maxLength={30}
                />
              </div>

              <div className="space-y-2">
                <Label>Correo electrónico</Label>
                <Input
                  type="email"
                  value={values.email}
                  onChange={(e) => update("email", e.target.value)}
                  maxLength={254}
                />
              </div>

              <div className="space-y-2">
                <Label>Teléfono</Label>
                <Input
                  type="tel"
                  value={values.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  maxLength={30}
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label>Fecha de nacimiento</Label>
                <Input
                  type="date"
                  value={values.birthDate}
                  max={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => update("birthDate", e.target.value)}
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label>Observaciones autorizadas</Label>
                <textarea
                  value={values.notes}
                  onChange={(e) => update("notes", e.target.value)}
                  maxLength={2000}
                  rows={3}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={pending}
              >
                Cancelar
              </Button>

              <Button type="submit" disabled={pending}>
                {pending && <Loader2 className="mr-2 size-4 animate-spin" />}
                Guardar cambios
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
