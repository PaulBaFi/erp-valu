"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requirePermission } from "@/lib/auth/permissions";
import { createClient } from "@/lib/supabase/server";

const scheduleBlockSchema = z
  .object({
    startsAt: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    endsAt: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  })
  .refine((block) => block.startsAt < block.endsAt, {
    path: ["endsAt"],
    message: "La hora final debe ser posterior a la inicial.",
  });

const batchScheduleSchema = z
  .object({
    specialistIds: z.array(z.string().uuid()).min(1).max(100),
    weekdays: z.array(z.number().int().min(0).max(6)).min(1).max(7),
    blocks: z.array(scheduleBlockSchema).min(1).max(8),
    effectiveFrom: z.string().date(),
    effectiveUntil: z.union([z.string().date(), z.literal("")]).optional(),
  })
  .superRefine((values, ctx) => {
    if (new Set(values.specialistIds).size !== values.specialistIds.length) {
      ctx.addIssue({
        code: "custom",
        path: ["specialistIds"],
        message: "Hay especialistas duplicados.",
      });
    }

    if (new Set(values.weekdays).size !== values.weekdays.length) {
      ctx.addIssue({
        code: "custom",
        path: ["weekdays"],
        message: "Hay días duplicados.",
      });
    }

    if (values.effectiveUntil && values.effectiveUntil < values.effectiveFrom) {
      ctx.addIssue({
        code: "custom",
        path: ["effectiveUntil"],
        message: "La fecha final no puede ser anterior a la inicial.",
      });
    }

    const sortedBlocks = [...values.blocks].sort((a, b) =>
      a.startsAt.localeCompare(b.startsAt),
    );

    for (let index = 1; index < sortedBlocks.length; index += 1) {
      if (sortedBlocks[index].startsAt < sortedBlocks[index - 1].endsAt) {
        ctx.addIssue({
          code: "custom",
          path: ["blocks"],
          message: "Los bloques horarios no pueden solaparse.",
        });

        break;
      }
    }
  });

type BatchScheduleInput = z.infer<typeof batchScheduleSchema>;

type ActionResult = {
  success: boolean;
  message: string;
  created?: number;
  conflicts?: string[];
};

function datesOverlap(
  startA: string,
  endA: string | null,
  startB: string,
  endB: string | null,
) {
  const normalizedEndA = endA || "9999-12-31";
  const normalizedEndB = endB || "9999-12-31";

  return startA <= normalizedEndB && startB <= normalizedEndA;
}

function timesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string,
) {
  return startA < endB && endA > startB;
}

export async function createBatchSpecialistSchedules(
  input: unknown,
): Promise<ActionResult> {
  try {
    await requirePermission("specialists.manage");

    const parsed = batchScheduleSchema.safeParse(input);

    if (!parsed.success) {
      return {
        success: false,
        message:
          parsed.error.issues[0]?.message ??
          "Revisa los datos de la asignación.",
      };
    }

    const values: BatchScheduleInput = parsed.data;
    const supabase = await createClient();

    const specialistIds = [...new Set(values.specialistIds)];
    const weekdays = [...new Set(values.weekdays)];

    const { data: specialists, error: specialistsError } = await supabase
      .from("specialists")
      .select("id, first_name, last_name, status")
      .in("id", specialistIds);

    if (specialistsError) {
      console.error(
        "[createBatchSpecialistSchedules:specialists]",
        specialistsError,
      );

      return {
        success: false,
        message: "No se pudo validar el equipo seleccionado.",
      };
    }

    const activeSpecialists = (specialists ?? []).filter(
      (specialist) => specialist.status === "ACTIVE",
    );

    if (activeSpecialists.length !== specialistIds.length) {
      return {
        success: false,
        message:
          "Todos los especialistas seleccionados deben estar activos. Actualiza la selección e inténtalo nuevamente.",
      };
    }

    const { data: currentSchedules, error: schedulesError } = await supabase
      .from("specialist_work_schedules")
      .select(
        "specialist_id, weekday, starts_at, ends_at, effective_from, effective_until",
      )
      .in("specialist_id", specialistIds)
      .in("weekday", weekdays)
      .eq("is_active", true);

    if (schedulesError) {
      console.error(
        "[createBatchSpecialistSchedules:existing]",
        schedulesError,
      );

      return {
        success: false,
        message: "No se pudieron validar los horarios existentes.",
      };
    }

    const conflicts: string[] = [];

    for (const specialist of activeSpecialists) {
      for (const weekday of weekdays) {
        for (const block of values.blocks) {
          const conflict = (currentSchedules ?? []).some((current) => {
            if (
              current.specialist_id !== specialist.id ||
              current.weekday !== weekday
            ) {
              return false;
            }

            return (
              datesOverlap(
                values.effectiveFrom,
                values.effectiveUntil || null,
                current.effective_from,
                current.effective_until,
              ) &&
              timesOverlap(
                block.startsAt,
                block.endsAt,
                current.starts_at,
                current.ends_at,
              )
            );
          });

          if (conflict) {
            const weekdayNames = [
              "domingo",
              "lunes",
              "martes",
              "miércoles",
              "jueves",
              "viernes",
              "sábado",
            ];

            conflicts.push(
              `${specialist.first_name} ${specialist.last_name} · ${weekdayNames[weekday]} · ${block.startsAt}–${block.endsAt}`,
            );
          }
        }
      }
    }

    if (conflicts.length > 0) {
      return {
        success: false,
        message:
          "Se encontraron horarios que coinciden con asignaciones existentes. No se guardó ningún cambio.",
        conflicts,
      };
    }

    const rows = activeSpecialists.flatMap((specialist) =>
      weekdays.flatMap((weekday) =>
        values.blocks.map((block) => ({
          specialist_id: specialist.id,
          weekday,
          starts_at: block.startsAt,
          ends_at: block.endsAt,
          effective_from: values.effectiveFrom,
          effective_until: values.effectiveUntil || null,
          is_active: true,
        })),
      ),
    );

    const { error: insertError } = await supabase
      .from("specialist_work_schedules")
      .insert(rows);

    if (insertError) {
      console.error("[createBatchSpecialistSchedules:insert]", insertError);

      return {
        success: false,
        message: "No se pudieron registrar los horarios.",
      };
    }

    revalidatePath("/especialistas");

    return {
      success: true,
      message: `Se registraron ${rows.length} bloques horarios correctamente.`,
      created: rows.length,
    };
  } catch (error) {
    console.error("[createBatchSpecialistSchedules]", error);

    return {
      success: false,
      message: "No tienes autorización para administrar horarios.",
    };
  }
}
