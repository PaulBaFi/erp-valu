"use client";

import { useState, useTransition } from "react";
import { Loader2, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";

import {
  createSpecialist,
  updateSpecialist,
} from "@/app/(erp)/especialistas/actions";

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

export type Specialist = {
  id: string;
  first_name: string;
  last_name: string;
  document_type: string | null;
  document_number: string | null;
  email: string | null;
  phone: string | null;
  engagement_type: string;
  start_date: string | null;
  end_date: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

type SpecialistValues = {
  firstName: string;
  lastName: string;
  documentType: string;
  documentNumber: string;
  email: string;
  phone: string;
  engagementType: "EMPLOYEE" | "INDEPENDENT";
  startDate: string;
  endDate: string;
  status: "ACTIVE" | "INACTIVE" | "ON_LEAVE";
  notes: string;
};

const initialValues: SpecialistValues = {
  firstName: "",
  lastName: "",
  documentType: "",
  documentNumber: "",
  email: "",
  phone: "",
  engagementType: "EMPLOYEE",
  startDate: "",
  endDate: "",
  status: "ACTIVE",
  notes: "",
};

function getInitialValues(specialist?: Specialist): SpecialistValues {
  if (!specialist) return initialValues;

  return {
    firstName: specialist.first_name,
    lastName: specialist.last_name,
    documentType: specialist.document_type ?? "",
    documentNumber: specialist.document_number ?? "",
    email: specialist.email ?? "",
    phone: specialist.phone ?? "",
    engagementType:
      specialist.engagement_type === "INDEPENDENT" ? "INDEPENDENT" : "EMPLOYEE",
    startDate: specialist.start_date ?? "",
    endDate: specialist.end_date ?? "",
    status:
      specialist.status === "ON_LEAVE"
        ? "ON_LEAVE"
        : specialist.status === "INACTIVE"
          ? "INACTIVE"
          : "ACTIVE",
    notes: specialist.notes ?? "",
  };
}

export function SpecialistForm({
  specialist,
  onSaved,
}: {
  specialist?: Specialist;
  onSaved: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState(() => getInitialValues(specialist));
  const [pending, startTransition] = useTransition();

  const editing = Boolean(specialist);

  function update<K extends keyof SpecialistValues>(
    key: K,
    value: SpecialistValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startTransition(async () => {
      const result = specialist
        ? await updateSpecialist(specialist.id, values)
        : await createSpecialist(values);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);

      if (!editing) {
        setValues(initialValues);
      }

      setOpen(false);
      onSaved();
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {editing ? (
        <Button
          type="button"
          size="icon"
          variant="outline"
          aria-label="Editar especialista"
          onClick={() => setOpen(true)}
          disabled={pending}
        >
          <Pencil className="size-4" />
        </Button>
      ) : (
        <DialogTrigger>
          <Button type="button">
            <Plus className="mr-2 size-4" />
            Nuevo especialista
          </Button>
        </DialogTrigger>
      )}

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {editing ? "Editar especialista" : "Registrar especialista"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="specialist-first-name">Nombres *</Label>
              <Input
                id="specialist-first-name"
                value={values.firstName}
                onChange={(event) => update("firstName", event.target.value)}
                maxLength={80}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="specialist-last-name">Apellidos *</Label>
              <Input
                id="specialist-last-name"
                value={values.lastName}
                onChange={(event) => update("lastName", event.target.value)}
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
              <Label htmlFor="specialist-document-number">
                Número de documento
              </Label>
              <Input
                id="specialist-document-number"
                value={values.documentNumber}
                onChange={(event) =>
                  update("documentNumber", event.target.value)
                }
                maxLength={30}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="specialist-email">Correo electrónico</Label>
              <Input
                id="specialist-email"
                type="email"
                value={values.email}
                onChange={(event) => update("email", event.target.value)}
                maxLength={254}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="specialist-phone">Teléfono</Label>
              <Input
                id="specialist-phone"
                type="tel"
                value={values.phone}
                onChange={(event) => update("phone", event.target.value)}
                maxLength={30}
              />
            </div>

            <div className="space-y-2">
              <Label>Modalidad de vinculación *</Label>
              <Select
                value={values.engagementType}
                onValueChange={(value) =>
                  update(
                    "engagementType",
                    value === "INDEPENDENT" ? "INDEPENDENT" : "EMPLOYEE",
                  )
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="EMPLOYEE">Empleado</SelectItem>
                  <SelectItem value="INDEPENDENT">Independiente</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Estado *</Label>
              <Select
                value={values.status}
                onValueChange={(value) =>
                  update(
                    "status",
                    value === "ON_LEAVE" || value === "INACTIVE"
                      ? value
                      : "ACTIVE",
                  )
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="ACTIVE">Activo</SelectItem>
                  <SelectItem value="INACTIVE">Inactivo</SelectItem>
                  <SelectItem value="ON_LEAVE">En descanso</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="specialist-start-date">Fecha de inicio</Label>
              <Input
                id="specialist-start-date"
                type="date"
                value={values.startDate}
                onChange={(event) => update("startDate", event.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="specialist-end-date">Fecha de fin</Label>
              <Input
                id="specialist-end-date"
                type="date"
                value={values.endDate}
                min={values.startDate || undefined}
                onChange={(event) => update("endDate", event.target.value)}
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="specialist-notes">Observaciones</Label>
              <textarea
                id="specialist-notes"
                value={values.notes}
                onChange={(event) => update("notes", event.target.value)}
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
              ) : editing ? (
                <Pencil className="mr-2 size-4" />
              ) : (
                <Plus className="mr-2 size-4" />
              )}

              {editing ? "Guardar cambios" : "Registrar especialista"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
