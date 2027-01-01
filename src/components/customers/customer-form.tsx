"use client";

import { useState, useTransition } from "react";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";

import { createCustomer } from "@/app/(erp)/clientes/actions";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type CustomerFormValues = {
  firstName: string;
  lastName: string;
  documentType: string;
  documentNumber: string;
  email: string;
  phone: string;
  birthDate: string;
  notes: string;
};

const initialValues: CustomerFormValues = {
  firstName: "",
  lastName: "",
  documentType: "",
  documentNumber: "",
  email: "",
  phone: "",
  birthDate: "",
  notes: "",
};

const DOCUMENT_TYPE_LABELS: Record<string, string> = {
  none: "Sin documento",
  DNI: "DNI",
  CE: "Carné de extranjería",
  PASSPORT: "Pasaporte",
  OTHER: "Otro",
};

export function CustomerForm({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState(initialValues);
  const [pending, startTransition] = useTransition();

  function update<K extends keyof CustomerFormValues>(
    key: K,
    value: CustomerFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startTransition(async () => {
      const result = await createCustomer(values);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      setValues(initialValues);
      setOpen(false);
      onCreated();
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>
        <Button>
          <Plus className="mr-2 size-4" />
          Nuevo cliente
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Registrar cliente</DialogTitle>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="customer-first-name">Nombres *</Label>
              <Input
                id="customer-first-name"
                value={values.firstName}
                onChange={(e) => update("firstName", e.target.value)}
                maxLength={80}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-last-name">Apellidos *</Label>
              <Input
                id="customer-last-name"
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
                  <SelectValue placeholder="Seleccionar documento">
                    {DOCUMENT_TYPE_LABELS[values.documentType || "none"] ??
                      "Sin documento"}
                  </SelectValue>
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
              <Label htmlFor="customer-document-number">
                Número de documento
              </Label>
              <Input
                id="customer-document-number"
                value={values.documentNumber}
                onChange={(e) => update("documentNumber", e.target.value)}
                maxLength={30}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-email">Correo electrónico</Label>
              <Input
                id="customer-email"
                type="email"
                value={values.email}
                onChange={(e) => update("email", e.target.value)}
                maxLength={254}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-phone">Teléfono</Label>
              <Input
                id="customer-phone"
                type="tel"
                value={values.phone}
                onChange={(e) => update("phone", e.target.value)}
                maxLength={30}
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="customer-birth-date">Fecha de nacimiento</Label>
              <Input
                id="customer-birth-date"
                type="date"
                value={values.birthDate}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(e) => update("birthDate", e.target.value)}
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="customer-notes">Observaciones autorizadas</Label>
              <textarea
                id="customer-notes"
                value={values.notes}
                onChange={(e) => update("notes", e.target.value)}
                maxLength={2000}
                rows={3}
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={pending}
            >
              Cancelar
            </Button>

            <Button type="submit" disabled={pending}>
              {pending ? (
                <Loader2 className="mr-2 size-4 animate-spin" />
              ) : (
                <Plus className="mr-2 size-4" />
              )}
              Registrar cliente
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
