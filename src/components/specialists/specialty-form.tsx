"use client";

import { useState, useTransition } from "react";
import { Loader2, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";

import {
  createSpecialty,
  updateSpecialty,
} from "@/app/(erp)/especialistas/specialties-actions";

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

export type Specialty = {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
};

type SpecialtyValues = {
  name: string;
  description: string;
};

const emptyValues: SpecialtyValues = {
  name: "",
  description: "",
};

function getInitialValues(specialty?: Specialty): SpecialtyValues {
  if (!specialty) return emptyValues;

  return {
    name: specialty.name,
    description: specialty.description ?? "",
  };
}

export function SpecialtyForm({
  specialty,
  onSaved,
}: {
  specialty?: Specialty;
  onSaved: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<SpecialtyValues>(() =>
    getInitialValues(specialty),
  );
  const [pending, startTransition] = useTransition();

  const editing = Boolean(specialty);

  function handleOpenChange(nextOpen: boolean) {
    if (pending) return;

    if (nextOpen) {
      setValues(getInitialValues(specialty));
    }

    setOpen(nextOpen);
  }

  function update<K extends keyof SpecialtyValues>(
    key: K,
    value: SpecialtyValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startTransition(async () => {
      const result = specialty
        ? await updateSpecialty(specialty.id, values)
        : await createSpecialty(values);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);

      if (!editing) {
        setValues(emptyValues);
      }

      setOpen(false);
      onSaved();
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {editing ? (
        <Button
          type="button"
          size="icon"
          variant="outline"
          aria-label="Editar especialidad"
          disabled={pending}
          onClick={() => handleOpenChange(true)}
        >
          <Pencil className="size-4" />
        </Button>
      ) : (
        <DialogTrigger>
          <Button type="button">
            <Plus className="mr-2 size-4" />
            Nueva especialidad
          </Button>
        </DialogTrigger>
      )}

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {editing ? "Editar especialidad" : "Registrar especialidad"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="specialty-name">Nombre *</Label>

            <Input
              id="specialty-name"
              value={values.name}
              onChange={(event) => update("name", event.target.value)}
              placeholder="Ej. Cosmetología"
              minLength={2}
              maxLength={80}
              disabled={pending}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="specialty-description">Descripción</Label>

            <textarea
              id="specialty-description"
              value={values.description}
              onChange={(event) => update("description", event.target.value)}
              placeholder="Describe brevemente esta especialidad."
              maxLength={500}
              rows={4}
              disabled={pending}
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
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

              {editing ? "Guardar cambios" : "Registrar especialidad"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
