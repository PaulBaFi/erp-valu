"use client";

import { useTransition } from "react";
import { Loader2, UserCheck, UserX } from "lucide-react";
import { toast } from "sonner";

import { setSpecialistStatus } from "@/app/(erp)/especialistas/actions";
import {
  SpecialistForm,
  type Specialist,
} from "@/components/specialists/specialist-form";

import { Button } from "@/components/ui/button";

export function SpecialistRowActions({
  specialist,
  onChanged,
}: {
  specialist: Specialist;
  onChanged: () => void;
}) {
  const [pending, startTransition] = useTransition();

  const nextStatus = specialist.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

  function changeStatus() {
    const message =
      nextStatus === "ACTIVE"
        ? "¿Habilitar nuevamente a este especialista?"
        : "¿Desactivar este especialista? Se conservarán sus registros históricos.";

    if (!window.confirm(message)) return;

    startTransition(async () => {
      const result = await setSpecialistStatus(specialist.id, nextStatus);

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
      <SpecialistForm
        key={`${specialist.id}-${specialist.updated_at}`}
        specialist={specialist}
        onSaved={onChanged}
      />

      <Button
        type="button"
        size="icon"
        variant="outline"
        aria-label={
          nextStatus === "ACTIVE"
            ? "Habilitar especialista"
            : "Desactivar especialista"
        }
        disabled={pending}
        onClick={changeStatus}
      >
        {pending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : nextStatus === "ACTIVE" ? (
          <UserCheck className="size-4" />
        ) : (
          <UserX className="size-4" />
        )}
      </Button>
    </div>
  );
}
