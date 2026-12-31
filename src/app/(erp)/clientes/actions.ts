"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/permissions";

const optionalText = (max: number) =>
  z.string().trim().max(max).optional().or(z.literal(""));

const customerSchema = z
  .object({
    firstName: z.string().trim().min(2).max(80),
    lastName: z.string().trim().min(2).max(100),
    documentType: optionalText(20),
    documentNumber: optionalText(30),
    email: z
      .union([z.string().trim().email().max(254), z.literal("")])
      .optional(),
    phone: optionalText(30),
    birthDate: z.union([z.string().date(), z.literal("")]).optional(),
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
  });

const idSchema = z.string().uuid();

export async function createCustomer(input: unknown) {
  try {
    await requirePermission("customers.manage");

    const parsed = customerSchema.safeParse(input);

    if (!parsed.success) {
      return {
        success: false,
        message: "Revisa los datos del cliente.",
      };
    }

    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, message: "La sesión ha expirado." };
    }

    const values = parsed.data;

    const { error } = await supabase.from("customers").insert({
      first_name: values.firstName,
      last_name: values.lastName,
      document_type: values.documentType || null,
      document_number: values.documentNumber || null,
      email: values.email || null,
      phone: values.phone || null,
      birth_date: values.birthDate || null,
      notes: values.notes || null,
      created_by: user.id,
      is_active: true,
    });

    if (error) {
      if (error.code === "23505") {
        return {
          success: false,
          message: "Ya existe un cliente con ese documento.",
        };
      }

      console.error("[createCustomer]", error);

      return {
        success: false,
        message: "No se pudo registrar el cliente.",
      };
    }

    revalidatePath("/clientes");

    return {
      success: true,
      message: "Cliente registrado correctamente.",
    };
  } catch {
    return {
      success: false,
      message: "No tienes autorización para registrar clientes.",
    };
  }
}

export async function updateCustomer(customerId: string, input: unknown) {
  try {
    await requirePermission("customers.manage");

    const id = idSchema.safeParse(customerId);
    const parsed = customerSchema.safeParse(input);

    if (!id.success || !parsed.success) {
      return {
        success: false,
        message: "Los datos del cliente no son válidos.",
      };
    }

    const values = parsed.data;
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("customers")
      .update({
        first_name: values.firstName,
        last_name: values.lastName,
        document_type: values.documentType || null,
        document_number: values.documentNumber || null,
        email: values.email || null,
        phone: values.phone || null,
        birth_date: values.birthDate || null,
        notes: values.notes || null,
      })
      .eq("id", id.data)
      .select("id")
      .maybeSingle();

    if (error) {
      if (error.code === "23505") {
        return {
          success: false,
          message: "Otro cliente ya tiene ese documento.",
        };
      }

      console.error("[updateCustomer]", error);

      return {
        success: false,
        message: "No se pudo actualizar el cliente.",
      };
    }

    if (!data) {
      return {
        success: false,
        message: "El cliente no existe o no tienes acceso.",
      };
    }

    revalidatePath("/clientes");

    return {
      success: true,
      message: "Cliente actualizado correctamente.",
    };
  } catch {
    return {
      success: false,
      message: "No tienes autorización para editar clientes.",
    };
  }
}

export async function setCustomerStatus(customerId: string, active: boolean) {
  try {
    await requirePermission("customers.manage");

    const id = idSchema.safeParse(customerId);

    if (!id.success || typeof active !== "boolean") {
      return {
        success: false,
        message: "Los datos de la operación no son válidos.",
      };
    }

    const supabase = await createClient();

    const { data, error } = await supabase
      .from("customers")
      .update({ is_active: active })
      .eq("id", id.data)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error("[setCustomerStatus]", error);

      return {
        success: false,
        message: "No se pudo actualizar el estado del cliente.",
      };
    }

    if (!data) {
      return {
        success: false,
        message: "El cliente no existe o no tienes acceso.",
      };
    }

    revalidatePath("/clientes");

    return {
      success: true,
      message: active
        ? "Cliente habilitado correctamente."
        : "Cliente desactivado correctamente.",
    };
  } catch {
    return {
      success: false,
      message: "No tienes autorización para cambiar el estado.",
    };
  }
}
