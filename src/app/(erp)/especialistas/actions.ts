"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/permissions";

const optionalText = (max: number) =>
  z.string().trim().max(max).optional().or(z.literal(""));

const specialistSchema = z
  .object({
    firstName: z.string().trim().min(2).max(80),
    lastName: z.string().trim().min(2).max(100),
    documentType: optionalText(20),
    documentNumber: optionalText(30),
    email: z
      .union([z.string().trim().email().max(254), z.literal("")])
      .optional(),
    phone: optionalText(30),
    engagementType: z.enum(["EMPLOYEE", "INDEPENDENT"]),
    startDate: z.union([z.string().date(), z.literal("")]).optional(),
    endDate: z.union([z.string().date(), z.literal("")]).optional(),
    status: z.enum(["ACTIVE", "INACTIVE", "ON_LEAVE"]),
    notes: optionalText(2000),
  })
  .superRefine((values, ctx) => {
    const hasType = Boolean(values.documentType);
    const hasNumber = Boolean(values.documentNumber);

    if (hasType !== hasNumber) {
      ctx.addIssue({
        code: "custom",
        path: hasType ? ["documentNumber"] : ["documentType"],
        message: "Debes completar el tipo y número de documento.",
      });
    }

    if (
      values.startDate &&
      values.endDate &&
      values.endDate < values.startDate
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "La fecha de fin no puede ser anterior a la fecha de inicio.",
      });
    }
  });

const idSchema = z.string().uuid();

export type SpecialistInput = z.infer<typeof specialistSchema>;

function getDatabaseValues(values: SpecialistInput) {
  return {
    first_name: values.firstName,
    last_name: values.lastName,
    document_type: values.documentType || null,
    document_number: values.documentNumber || null,
    email: values.email || null,
    phone: values.phone || null,
    engagement_type: values.engagementType,
    start_date: values.startDate || null,
    end_date: values.endDate || null,
    status: values.status,
    notes: values.notes || null,
  };
}

export async function createSpecialist(input: unknown) {
  try {
    await requirePermission("specialists.manage");

    const parsed = specialistSchema.safeParse(input);

    if (!parsed.success) {
      return {
        success: false,
        message: "Revisa los datos del especialista.",
      };
    }

    const supabase = await createClient();

    const { error } = await supabase
      .from("specialists")
      .insert(getDatabaseValues(parsed.data));

    if (error) {
      if (error.code === "23505") {
        return {
          success: false,
          message: "Ya existe un especialista con ese documento o perfil.",
        };
      }

      console.error("[createSpecialist]", error);

      return {
        success: false,
        message: "No se pudo registrar el especialista.",
      };
    }

    revalidatePath("/especialistas");

    return {
      success: true,
      message: "Especialista registrado correctamente.",
    };
  } catch {
    return {
      success: false,
      message: "No tienes autorización para registrar especialistas.",
    };
  }
}

export async function updateSpecialist(specialistId: string, input: unknown) {
  try {
    await requirePermission("specialists.manage");

    const id = idSchema.safeParse(specialistId);
    const parsed = specialistSchema.safeParse(input);

    if (!id.success || !parsed.success) {
      return {
        success: false,
        message: "Los datos del especialista no son válidos.",
      };
    }

    const supabase = await createClient();

    const { data, error } = await supabase
      .from("specialists")
      .update(getDatabaseValues(parsed.data))
      .eq("id", id.data)
      .select("id")
      .maybeSingle();

    if (error) {
      if (error.code === "23505") {
        return {
          success: false,
          message: "Otro especialista ya tiene ese documento o perfil.",
        };
      }

      console.error("[updateSpecialist]", error);

      return {
        success: false,
        message: "No se pudo actualizar el especialista.",
      };
    }

    if (!data) {
      return {
        success: false,
        message: "El especialista no existe o no tienes acceso.",
      };
    }

    revalidatePath("/especialistas");

    return {
      success: true,
      message: "Especialista actualizado correctamente.",
    };
  } catch {
    return {
      success: false,
      message: "No tienes autorización para editar especialistas.",
    };
  }
}

export async function setSpecialistStatus(
  specialistId: string,
  status: "ACTIVE" | "INACTIVE" | "ON_LEAVE",
) {
  try {
    await requirePermission("specialists.manage");

    const id = idSchema.safeParse(specialistId);
    const parsedStatus = z
      .enum(["ACTIVE", "INACTIVE", "ON_LEAVE"])
      .safeParse(status);

    if (!id.success || !parsedStatus.success) {
      return {
        success: false,
        message: "Los datos de la operación no son válidos.",
      };
    }

    const supabase = await createClient();

    const { data, error } = await supabase
      .from("specialists")
      .update({ status: parsedStatus.data })
      .eq("id", id.data)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error("[setSpecialistStatus]", error);

      return {
        success: false,
        message: "No se pudo actualizar el estado del especialista.",
      };
    }

    if (!data) {
      return {
        success: false,
        message: "El especialista no existe o no tienes acceso.",
      };
    }

    revalidatePath("/especialistas");

    const messages = {
      ACTIVE: "Especialista habilitado correctamente.",
      INACTIVE: "Especialista desactivado correctamente.",
      ON_LEAVE: "Especialista marcado en descanso correctamente.",
    };

    return {
      success: true,
      message: messages[parsedStatus.data],
    };
  } catch {
    return {
      success: false,
      message: "No tienes autorización para cambiar el estado.",
    };
  }
}
