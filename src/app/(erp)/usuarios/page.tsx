import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { hasPermission } from "@/lib/auth/permissions";

import { InviteUserForm } from "@/components/users/invite-user-form";
import { UsersTable } from "@/components/users/users-table";
import { RolePermissionsManager } from "@/components/users/role-permissions-manager";

export default async function UsersPage() {
  const allowed = await hasPermission("profiles.read");

  if (!allowed) {
    redirect("/dashboard");
  }

  const supabase = await createClient();

  const [rolesResult, permissionsResult, assignmentsResult, canManage] =
    await Promise.all([
      supabase.from("roles").select("id, code, name").order("name"),

      supabase
        .from("permissions")
        .select("id, code, description")
        .order("code"),

      supabase.from("role_permissions").select("role_id, permission_id"),

      hasPermission("profiles.manage"),
    ]);

  if (rolesResult.error || permissionsResult.error || assignmentsResult.error) {
    throw new Error(
      "No se pudo cargar la configuración de usuarios y permisos.",
    );
  }

  const roles = rolesResult.data ?? [];
  const permissions = permissionsResult.data ?? [];
  const assignments = assignmentsResult.data ?? [];

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Usuarios y permisos
        </h1>

        <p className="text-sm text-muted-foreground">
          Gestiona las cuentas, sus roles y los permisos de acceso al ERP.
        </p>
      </header>

      {canManage && (
        <section className="space-y-3">
          <div>
            <h2 className="font-semibold">Invitar usuario</h2>
            <p className="text-sm text-muted-foreground">
              Crea una cuenta mediante invitación por correo electrónico.
            </p>
          </div>

          <InviteUserForm roles={roles} />
        </section>
      )}

      <section className="space-y-3">
        <div>
          <h2 className="font-semibold">Directorio de usuarios</h2>
          <p className="text-sm text-muted-foreground">
            Busca, filtra, edita y administra las cuentas registradas.
          </p>
        </div>

        <UsersTable roles={roles} />
      </section>

      <RolePermissionsManager
        roles={roles}
        permissions={permissions}
        assignments={assignments}
        canManage={canManage}
      />
    </div>
  );
}
