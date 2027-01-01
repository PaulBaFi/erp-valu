"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/permissions";

const idSchema = z.string().uuid();
const idsSchema = z.array(z.string().uuid()).max(100);

const specialtySchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(500).optional().or(z.literal("")),
});

type ActionResult = {
  success: boolean;
  message: string;
};

export async function createSpecialty(input: unknown): Promise<ActionResult> {
  try {
    await requirePermission("specialists.manage");

    const parsed = specialtySchema.safeParse(input);

    if (!parsed.success) {
      return {
        success: false,
        message: "Revisa los datos de la especialidad.",
      };
    }

    const supabase = await createClient();

    const { error } = await supabase.from("specialties").insert({
      name: parsed.data.name,
      description: parsed.data.description || null,
      is_active: true,
    });

    if (error) {
      if (error.code === "23505") {
        return {
          success: false,
          message: "Ya existe una especialidad con ese nombre.",
        };
      }

      console.error("[createSpecialty]", error);

      return {
        success: false,
        message: "No se pudo registrar la especialidad.",
      };
    }

    revalidatePath("/especialistas");

    return {
      success: true,
      message: "Especialidad registrada correctamente.",
    };
  } catch {
    return {
      success: false,
      message: "No tienes autorización para registrar especialidades.",
    };
  }
}

export async function updateSpecialty(
  specialtyId: string,
  input: unknown,
): Promise<ActionResult> {
  try {
    await requirePermission("specialists.manage");

    const id = idSchema.safeParse(specialtyId);
    const parsed = specialtySchema.safeParse(input);

    if (!id.success || !parsed.success) {
      return {
        success: false,
        message: "Los datos de la especialidad no son válidos.",
      };
    }

    const supabase = await createClient();

    const { data, error } = await supabase
      .from("specialties")
      .update({
        name: parsed.data.name,
        description: parsed.data.description || null,
      })
      .eq("id", id.data)
      .select("id")
      .maybeSingle();

    if (error) {
      if (error.code === "23505") {
        return {
          success: false,
          message: "Ya existe otra especialidad con ese nombre.",
        };
      }

      console.error("[updateSpecialty]", error);

      return {
        success: false,
        message: "No se pudo actualizar la especialidad.",
      };
    }

    if (!data) {
      return {
        success: false,
        message: "La especialidad no existe o no tienes acceso.",
      };
    }

    revalidatePath("/especialistas");

    return {
      success: true,
      message: "Especialidad actualizada correctamente.",
    };
  } catch {
    return {
      success: false,
      message: "No tienes autorización para editar especialidades.",
    };
  }
}

export async function setSpecialtyStatus(
  specialtyId: string,
  isActive: boolean,
): Promise<ActionResult> {
  try {
    await requirePermission("specialists.manage");

    const id = idSchema.safeParse(specialtyId);
    const status = z.boolean().safeParse(isActive);

    if (!id.success || !status.success) {
      return {
        success: false,
        message: "Los datos de la operación no son válidos.",
      };
    }

    const supabase = await createClient();

    const { data, error } = await supabase
      .from("specialties")
      .update({ is_active: status.data })
      .eq("id", id.data)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error("[setSpecialtyStatus]", error);

      return {
        success: false,
        message: "No se pudo cambiar el estado de la especialidad.",
      };
    }

    if (!data) {
      return {
        success: false,
        message: "La especialidad no existe o no tienes acceso.",
      };
    }

    revalidatePath("/especialistas");

    return {
      success: true,
      message: status.data
        ? "Especialidad habilitada correctamente."
        : "Especialidad desactivada correctamente.",
    };
  } catch {
    return {
      success: false,
      message: "No tienes autorización para cambiar este estado.",
    };
  }
}

export async function saveSpecialistSpecialties(
  specialistId: string,
  specialtyIds: unknown,
): Promise<ActionResult> {
  try {
    await requirePermission("specialists.manage");

    const id = idSchema.safeParse(specialistId);
    const parsedIds = idsSchema.safeParse(specialtyIds);

    if (!id.success || !parsedIds.success) {
      return {
        success: false,
        message: "La selección de especialidades no es válida.",
      };
    }

    const selectedIds = [...new Set(parsedIds.data)];
    const supabase = await createClient();

    if (selectedIds.length > 0) {
      const { data: available, error: availableError } = await supabase
        .from("specialties")
        .select("id")
        .eq("is_active", true)
        .in("id", selectedIds);

      if (availableError) {
        console.error("[saveSpecialistSpecialties:available]", availableError);

        return {
          success: false,
          message: "No se pudieron validar las especialidades.",
        };
      }

      if ((available?.length ?? 0) !== selectedIds.length) {
        return {
          success: false,
          message: "Una o más especialidades ya no están disponibles.",
        };
      }
    }

    const { data: current, error: currentError } = await supabase
      .from("specialist_specialties")
      .select("specialty_id")
      .eq("specialist_id", id.data);

    if (currentError) {
      console.error("[saveSpecialistSpecialties:current]", currentError);

      return {
        success: false,
        message: "No se pudieron consultar las asignaciones actuales.",
      };
    }

    const currentIds = (current ?? []).map((item) => item.specialty_id);
    const currentSet = new Set(currentIds);
    const selectedSet = new Set(selectedIds);

    const toAdd = selectedIds.filter((item) => !currentSet.has(item));
    const toRemove = currentIds.filter((item) => !selectedSet.has(item));

    if (toAdd.length > 0) {
      const { error } = await supabase.from("specialist_specialties").insert(
        toAdd.map((specialtyId) => ({
          specialist_id: id.data,
          specialty_id: specialtyId,
        })),
      );

      if (error) {
        console.error("[saveSpecialistSpecialties:insert]", error);

        return {
          success: false,
          message: "No se pudieron agregar las especialidades.",
        };
      }
    }

    if (toRemove.length > 0) {
      const { error } = await supabase
        .from("specialist_specialties")
        .delete()
        .eq("specialist_id", id.data)
        .in("specialty_id", toRemove);

      if (error) {
        console.error("[saveSpecialistSpecialties:delete]", error);

        return {
          success: false,
          message: "No se pudieron retirar algunas especialidades.",
        };
      }
    }

    revalidatePath("/especialistas");

    return {
      success: true,
      message: "Especialidades del especialista actualizadas.",
    };
  } catch {
    return {
      success: false,
      message: "No tienes autorización para asignar especialidades.",
    };
  }
}

export async function saveSpecialistServices(
  specialistId: string,
  serviceIds: unknown,
): Promise<ActionResult> {
  try {
    await requirePermission("catalog.manage");

    const id = idSchema.safeParse(specialistId);
    const parsedIds = idsSchema.safeParse(serviceIds);

    if (!id.success || !parsedIds.success) {
      return {
        success: false,
        message: "La selección de servicios no es válida.",
      };
    }

    const selectedIds = [...new Set(parsedIds.data)];
    const supabase = await createClient();

    const { data: current, error: currentError } = await supabase
      .from("specialist_services")
      .select("service_id, is_active")
      .eq("specialist_id", id.data);

    if (currentError) {
      console.error("[saveSpecialistServices:current]", currentError);

      return {
        success: false,
        message: "No se pudieron consultar los servicios asignados.",
      };
    }

    const currentMap = new Map(
      (current ?? []).map((item) => [item.service_id, item.is_active]),
    );

    let services: {
      id: string;
      is_active: boolean;
      requires_specialist: boolean;
    }[] = [];

    if (selectedIds.length > 0) {
      const { data, error } = await supabase
        .from("services")
        .select("id, is_active, requires_specialist")
        .in("id", selectedIds);

      if (error) {
        console.error("[saveSpecialistServices:validate]", error);

        return {
          success: false,
          message: "No se pudieron validar los servicios.",
        };
      }

      services = data ?? [];

      if (services.length !== selectedIds.length) {
        return {
          success: false,
          message: "Uno o más servicios no están disponibles.",
        };
      }

      const invalid = services.some(
        (service) =>
          !service.requires_specialist ||
          (!service.is_active && !currentMap.has(service.id)),
      );

      if (invalid) {
        return {
          success: false,
          message:
            "Solo puedes asignar servicios activos que requieran especialista.",
        };
      }
    }

    const selectedSet = new Set(selectedIds);

    const toEnable = services
      .filter(
        (service) => service.is_active && currentMap.get(service.id) !== true,
      )
      .map((service) => service.id);

    const toDisable = [...currentMap.entries()]
      .filter(
        ([serviceId, isActive]) => isActive && !selectedSet.has(serviceId),
      )
      .map(([serviceId]) => serviceId);

    if (toEnable.length > 0) {
      const { error } = await supabase.from("specialist_services").upsert(
        toEnable.map((serviceId) => ({
          specialist_id: id.data,
          service_id: serviceId,
          is_active: true,
        })),
        {
          onConflict: "specialist_id,service_id",
        },
      );

      if (error) {
        console.error("[saveSpecialistServices:enable]", error);

        return {
          success: false,
          message: "No se pudieron asignar los servicios.",
        };
      }
    }

    if (toDisable.length > 0) {
      const { error } = await supabase
        .from("specialist_services")
        .update({ is_active: false })
        .eq("specialist_id", id.data)
        .in("service_id", toDisable);

      if (error) {
        console.error("[saveSpecialistServices:disable]", error);

        return {
          success: false,
          message: "No se pudieron retirar algunos servicios.",
        };
      }
    }

    revalidatePath("/especialistas");

    return {
      success: true,
      message: "Servicios del especialista actualizados.",
    };
  } catch {
    return {
      success: false,
      message: "No tienes autorización para administrar servicios.",
    };
  }
}
