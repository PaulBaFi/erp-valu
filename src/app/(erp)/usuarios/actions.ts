"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requirePermission } from "@/lib/auth/permissions";

const uuidSchema = z.string().uuid();

const inviteSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255),
  roleId: z.string().uuid(),
});

export type InviteUserResult = {
  success: boolean;
  message: string;
};

export async function inviteUser(
  formData: FormData,
): Promise<InviteUserResult> {
  try {
    await requirePermission("profiles.manage");

    const parsed = inviteSchema.safeParse({
      fullName: formData.get("fullName"),
      email: formData.get("email"),
      roleId: formData.get("roleId"),
    });

    if (!parsed.success) {
      return {
        success: false,
        message: "Revisa los datos ingresados.",
      };
    }

    const { fullName, email, roleId } = parsed.data;
    const supabase = await createClient();

    const {
      data: { user: currentUser },
    } = await supabase.auth.getUser();

    if (!currentUser) {
      return {
        success: false,
        message: "La sesión ha expirado. Inicia sesión nuevamente.",
      };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("is_active")
      .eq("id", currentUser.id)
      .maybeSingle();

    if (!profile?.is_active) {
      return {
        success: false,
        message: "Tu cuenta no está habilitada.",
      };
    }

    const { data: role, error: roleLookupError } = await supabase
      .from("roles")
      .select("id, code, name")
      .eq("id", roleId)
      .maybeSingle();

    if (roleLookupError || !role) {
      return {
        success: false,
        message: "El rol seleccionado no existe o no está disponible.",
      };
    }

    const admin = createAdminClient();

    const appUrl = process.env.NEXT_PUBLIC_APP_URL;

    if (!appUrl) {
      return {
        success: false,
        message: "Falta configurar NEXT_PUBLIC_APP_URL.",
      };
    }

    const { data: invitation, error: invitationError } =
      await admin.auth.admin.inviteUserByEmail(email, {
        data: {
          full_name: fullName,
        },
        redirectTo: `${appUrl}/auth/confirm?next=/dashboard`,
      });

    const invitedUser = invitation?.user;

    if (invitationError || !invitedUser) {
      return {
        success: false,
        message:
          invitationError?.message ?? "No fue posible enviar la invitación.",
      };
    }

    const { error: roleError } = await supabase.rpc("admin_assign_user_role", {
      p_user_id: invitedUser.id,
      p_role_id: roleId,
    });

    if (roleError) {
      return {
        success: false,
        message:
          "La invitación fue creada, pero no se pudo asignar el rol. Revisa el usuario antes de volver a invitarlo.",
      };
    }

    return {
      success: true,
      message: `Se envió la invitación a ${email} con el rol ${role.name}.`,
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Ocurrió un error al invitar al usuario.",
    };
  }
}

export async function updateUserProfile(input: {
  userId: string;
  fullName: string;
  phone: string;
}) {
  try {
    await requirePermission("profiles.manage");

    const parsed = z
      .object({
        userId: uuidSchema,
        fullName: z.string().trim().min(2).max(120),
        phone: z.string().trim().max(30),
      })
      .safeParse(input);

    if (!parsed.success) {
      return { success: false, message: "Datos del perfil inválidos." };
    }

    const supabase = await createClient();

    const { error } = await supabase.rpc("admin_update_user_profile", {
      p_user_id: parsed.data.userId,
      p_full_name: parsed.data.fullName,
      p_phone: parsed.data.phone || null,
    });

    if (error) {
      return { success: false, message: error.message };
    }

    revalidatePath("/usuarios");

    return { success: true, message: "Perfil actualizado correctamente." };
  } catch {
    return {
      success: false,
      message: "No tienes autorización para editar perfiles.",
    };
  }
}

export async function assignUserRole(userId: string, roleId: string) {
  try {
    await requirePermission("profiles.manage");

    const parsed = z
      .object({
        userId: uuidSchema,
        roleId: uuidSchema,
      })
      .safeParse({ userId, roleId });

    if (!parsed.success) {
      return { success: false, message: "Datos de asignación inválidos." };
    }

    const supabase = await createClient();

    const { error } = await supabase.rpc("admin_assign_user_role", {
      p_user_id: parsed.data.userId,
      p_role_id: parsed.data.roleId,
    });

    if (error) {
      return { success: false, message: error.message };
    }

    revalidatePath("/usuarios");

    return { success: true, message: "Rol asignado correctamente." };
  } catch {
    return {
      success: false,
      message: "No tienes autorización para asignar roles.",
    };
  }
}

export async function removeUserRole(userId: string, roleId: string) {
  try {
    await requirePermission("profiles.manage");

    const parsed = z
      .object({
        userId: uuidSchema,
        roleId: uuidSchema,
      })
      .safeParse({ userId, roleId });

    if (!parsed.success) {
      return { success: false, message: "Datos de asignación inválidos." };
    }

    const supabase = await createClient();

    const { error } = await supabase.rpc("admin_remove_user_role", {
      p_user_id: parsed.data.userId,
      p_role_id: parsed.data.roleId,
    });

    if (error) {
      return { success: false, message: error.message };
    }

    revalidatePath("/usuarios");

    return { success: true, message: "Rol retirado correctamente." };
  } catch {
    return {
      success: false,
      message: "No tienes autorización para retirar roles.",
    };
  }
}

export async function setUserAccountStatus(userId: string, active: boolean) {
  try {
    await requirePermission("profiles.manage");

    const parsed = z
      .object({
        userId: uuidSchema,
        active: z.boolean(),
      })
      .safeParse({ userId, active });

    if (!parsed.success) {
      return { success: false, message: "Datos de estado inválidos." };
    }

    const supabase = await createClient();
    const admin = createAdminClient();

    const {
      data: { user: actor },
    } = await supabase.auth.getUser();

    if (!actor) {
      return { success: false, message: "La sesión no es válida." };
    }

    if (actor.id === parsed.data.userId && !parsed.data.active) {
      return {
        success: false,
        message: "No puedes desactivar tu propia cuenta.",
      };
    }

    if (parsed.data.active) {
      // Primero se retira el bloqueo de Auth.
      const { error: authError } = await admin.auth.admin.updateUserById(
        parsed.data.userId,
        { ban_duration: "none" },
      );

      if (authError) {
        return {
          success: false,
          message: "No se pudo habilitar la autenticación de la cuenta.",
        };
      }

      const { error } = await supabase.rpc("admin_set_user_active", {
        p_user_id: parsed.data.userId,
        p_active: true,
      });

      if (error) {
        // Si falla PostgreSQL, se vuelve a bloquear Auth.
        await admin.auth.admin.updateUserById(parsed.data.userId, {
          ban_duration: "876000h",
        });

        return { success: false, message: error.message };
      }
    } else {
      // Primero se bloquea el acceso al ERP en PostgreSQL.
      const { error } = await supabase.rpc("admin_set_user_active", {
        p_user_id: parsed.data.userId,
        p_active: false,
      });

      if (error) {
        return { success: false, message: error.message };
      }

      // Después se bloquea el inicio de sesión en Auth.
      const { error: authError } = await admin.auth.admin.updateUserById(
        parsed.data.userId,
        { ban_duration: "876000h" },
      );

      if (authError) {
        return {
          success: true,
          message:
            "Perfil desactivado. El ERP ya bloquea su acceso, pero no se pudo aplicar el bloqueo adicional de Auth.",
        };
      }
    }

    revalidatePath("/usuarios");

    return {
      success: true,
      message: active ? "Cuenta habilitada." : "Cuenta desactivada.",
    };
  } catch {
    return {
      success: false,
      message: "No tienes autorización para cambiar el estado de la cuenta.",
    };
  }
}

export async function updateRolePermissions(
  roleId: string,
  permissionIds: string[],
) {
  try {
    await requirePermission("profiles.manage");

    const parsed = z
      .object({
        roleId: uuidSchema,
        permissionIds: z.array(uuidSchema).max(100),
      })
      .safeParse({ roleId, permissionIds });

    if (!parsed.success) {
      return { success: false, message: "Permisos inválidos." };
    }

    const supabase = await createClient();

    const { error } = await supabase.rpc("admin_update_role_permissions", {
      p_role_id: parsed.data.roleId,
      p_permission_ids: parsed.data.permissionIds,
    });

    if (error) {
      return { success: false, message: error.message };
    }

    revalidatePath("/usuarios");

    return { success: true, message: "Permisos del rol actualizados." };
  } catch {
    return {
      success: false,
      message: "No tienes autorización para modificar permisos.",
    };
  }
}
