"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requirePermission } from "@/lib/auth/permissions";
import { createClient } from "@/lib/supabase/server";

const idSchema = z.string().uuid();

const scheduleSchema = z
  .object({
    weekday: z.coerce.number().int().min(0).max(6),
    startsAt: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    endsAt: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    effectiveFrom: z.string().date(),
    effectiveUntil: z.union([z.string().date(), z.literal("")]).optional(),
  })
  .refine((value) => value.endsAt > value.startsAt, {
    path: ["endsAt"],
    message: "La hora de fin debe ser posterior a la hora de inicio.",
  })
  .refine(
    (value) =>
      !value.effectiveUntil || value.effectiveUntil >= value.effectiveFrom,
    {
      path: ["effectiveUntil"],
      message: "La fecha final no puede ser anterior a la fecha inicial.",
    },
  );

const absenceSchema = z
  .object({
    startsAt: z.string().min(1),
    endsAt: z.string().min(1),
    reason: z.string().trim().max(500).optional().or(z.literal("")),
  })
  .refine(
    (value) =>
      Number.isFinite(new Date(value.startsAt).getTime()) &&
      Number.isFinite(new Date(value.endsAt).getTime()),
    {
      path: ["startsAt"],
      message: "Las fechas de ausencia no son válidas.",
    },
  )
  .refine(
    (value) =>
      new Date(value.endsAt).getTime() > new Date(value.startsAt).getTime(),
    {
      path: ["endsAt"],
      message: "El fin debe ser posterior al inicio.",
    },
  );

const absenceStatusSchema = z.enum(["APPROVED", "REJECTED"]);

type ActionResult = {
  success: boolean;
  message: string;
};

export async function createSpecialistWorkSchedule(
  specialistId: string,
  input: unknown,
): Promise<ActionResult> {
  try {
    await requirePermission("specialists.manage");

    const id = idSchema.safeParse(specialistId);
    const parsed = scheduleSchema.safeParse(input);

    if (!id.success || !parsed.success) {
      return {
        success: false,
        message: "Revisa los datos del horario.",
      };
    }

    const values = parsed.data;
    const supabase = await createClient();

    const { data: current, error: currentError } = await supabase
      .from("specialist_work_schedules")
      .select("weekday, starts_at, ends_at, effective_from, effective_until")
      .eq("specialist_id", id.data)
      .eq("is_active", true)
      .eq("weekday", values.weekday);

    if (currentError) {
      console.error("[createSpecialistWorkSchedule:current]", currentError);

      return {
        success: false,
        message: "No se pudieron validar los horarios existentes.",
      };
    }

    const newUntil = values.effectiveUntil || "9999-12-31";

    const overlaps = (current ?? []).some((schedule) => {
      const currentUntil = schedule.effective_until || "9999-12-31";

      const datesOverlap =
        values.effectiveFrom <= currentUntil &&
        newUntil >= schedule.effective_from;

      const timesOverlap =
        values.startsAt < schedule.ends_at &&
        values.endsAt > schedule.starts_at;

      return datesOverlap && timesOverlap;
    });

    if (overlaps) {
      return {
        success: false,
        message:
          "El horario coincide con otro horario activo en ese día y período.",
      };
    }

    const { error } = await supabase.from("specialist_work_schedules").insert({
      specialist_id: id.data,
      weekday: values.weekday,
      starts_at: values.startsAt,
      ends_at: values.endsAt,
      effective_from: values.effectiveFrom,
      effective_until: values.effectiveUntil || null,
      is_active: true,
    });

    if (error) {
      console.error("[createSpecialistWorkSchedule]", error);

      return {
        success: false,
        message: "No se pudo registrar el horario.",
      };
    }

    revalidatePath("/especialistas");

    return {
      success: true,
      message: "Horario registrado correctamente.",
    };
  } catch {
    return {
      success: false,
      message: "No tienes autorización para administrar horarios.",
    };
  }
}

export async function setSpecialistWorkScheduleStatus(
  scheduleId: string,
  isActive: boolean,
): Promise<ActionResult> {
  try {
    await requirePermission("specialists.manage");

    const id = idSchema.safeParse(scheduleId);

    if (!id.success || typeof isActive !== "boolean") {
      return {
        success: false,
        message: "Los datos de la operación no son válidos.",
      };
    }

    const supabase = await createClient();

    const { data, error } = await supabase
      .from("specialist_work_schedules")
      .update({ is_active: isActive })
      .eq("id", id.data)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error("[setSpecialistWorkScheduleStatus]", error);

      return {
        success: false,
        message: "No se pudo actualizar el horario.",
      };
    }

    if (!data) {
      return {
        success: false,
        message: "El horario no existe o no tienes acceso.",
      };
    }

    revalidatePath("/especialistas");

    return {
      success: true,
      message: isActive
        ? "Horario habilitado correctamente."
        : "Horario desactivado correctamente.",
    };
  } catch {
    return {
      success: false,
      message: "No tienes autorización para modificar horarios.",
    };
  }
}

export async function createSpecialistAbsence(
  specialistId: string,
  input: unknown,
): Promise<ActionResult> {
  try {
    await requirePermission("specialists.manage");

    const id = idSchema.safeParse(specialistId);
    const parsed = absenceSchema.safeParse(input);

    if (!id.success || !parsed.success) {
      return {
        success: false,
        message: "Revisa las fechas y el motivo de la ausencia.",
      };
    }

    const startsAt = new Date(parsed.data.startsAt).toISOString();
    const endsAt = new Date(parsed.data.endsAt).toISOString();

    const supabase = await createClient();

    const { data: conflicts, error: conflictError } = await supabase
      .from("specialist_absences")
      .select("id")
      .eq("specialist_id", id.data)
      .in("status", ["PENDING", "APPROVED"])
      .lt("starts_at", endsAt)
      .gt("ends_at", startsAt)
      .limit(1);

    if (conflictError) {
      console.error("[createSpecialistAbsence:conflicts]", conflictError);

      return {
        success: false,
        message: "No se pudieron validar las ausencias existentes.",
      };
    }

    if ((conflicts ?? []).length > 0) {
      return {
        success: false,
        message: "Existe otra ausencia pendiente o aprobada en ese período.",
      };
    }

    const { data: userData } = await supabase.auth.getUser();

    const { error } = await supabase.from("specialist_absences").insert({
      specialist_id: id.data,
      starts_at: startsAt,
      ends_at: endsAt,
      reason: parsed.data.reason || null,
      status: "APPROVED",
      created_by: userData.user?.id ?? null,
    });

    if (error) {
      console.error("[createSpecialistAbsence]", error);

      return {
        success: false,
        message: "No se pudo registrar la ausencia.",
      };
    }

    revalidatePath("/especialistas");

    return {
      success: true,
      message: "Ausencia registrada y aprobada correctamente.",
    };
  } catch {
    return {
      success: false,
      message: "No tienes autorización para registrar ausencias.",
    };
  }
}

export async function setSpecialistAbsenceStatus(
  absenceId: string,
  status: "APPROVED" | "REJECTED",
): Promise<ActionResult> {
  try {
    await requirePermission("specialists.manage");

    const id = idSchema.safeParse(absenceId);
    const parsedStatus = absenceStatusSchema.safeParse(status);

    if (!id.success || !parsedStatus.success) {
      return {
        success: false,
        message: "Los datos de la operación no son válidos.",
      };
    }

    const supabase = await createClient();

    const { data, error } = await supabase
      .from("specialist_absences")
      .update({ status: parsedStatus.data })
      .eq("id", id.data)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error("[setSpecialistAbsenceStatus]", error);

      return {
        success: false,
        message: "No se pudo actualizar la ausencia.",
      };
    }

    if (!data) {
      return {
        success: false,
        message: "La ausencia no existe o no tienes acceso.",
      };
    }

    revalidatePath("/especialistas");

    return {
      success: true,
      message:
        parsedStatus.data === "APPROVED"
          ? "Ausencia aprobada correctamente."
          : "Ausencia rechazada correctamente.",
    };
  } catch {
    return {
      success: false,
      message: "No tienes autorización para modificar ausencias.",
    };
  }
}
