"use client";

import { useTransition } from "react";
import { Loader2, UserCheck, UserX } from "lucide-react";
import { toast } from "sonner";

import { setSpecialistStatus } from "@/app/(erp)/especialistas/actions";

import {
  SpecialistForm,
  type Specialist,
} from "@/components/specialists/specialist-form";

import { SpecialistAssignmentsDialog } from "@/components/specialists/specialist-assignments-dialog";
import { SpecialistScheduleDialog } from "@/components/specialists/specialist-schedule-dialog";

import { Button } from "@/components/ui/button";

export function SpecialistRowActions({
  specialist,
  onChanged,
  canManage,
  canManageCatalog,
}: {
  specialist: Specialist;
  onChanged: () => void;
  canManage: boolean;
  canManageCatalog: boolean;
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
      {canManage && (
        <>
          <SpecialistForm
            key={`${specialist.id}-${specialist.updated_at}`}
            specialist={specialist}
            onSaved={onChanged}
          />

          <SpecialistScheduleDialog
            specialistId={specialist.id}
            specialistName={`${specialist.first_name} ${specialist.last_name}`}
          />
        </>
      )}

      {(canManage || canManageCatalog) && (
        <SpecialistAssignmentsDialog
          specialistId={specialist.id}
          specialistName={`${specialist.first_name} ${specialist.last_name}`}
          canManageSpecialties={canManage}
          canManageServices={canManageCatalog}
          onSaved={onChanged}
        />
      )}

      {canManage && (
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
      )}
    </div>
  );
}
