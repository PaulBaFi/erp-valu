import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { hasPermission } from "@/lib/auth/permissions";

import { UsersWorkspace } from "@/components/users/users-workspace";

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

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Usuarios y permisos
        </h1>

        <p className="text-sm text-muted-foreground">
          Gestiona las cuentas, sus roles y los permisos de acceso al ERP.
        </p>
      </header>

      <UsersWorkspace
        roles={rolesResult.data ?? []}
        permissions={permissionsResult.data ?? []}
        assignments={assignmentsResult.data ?? []}
        canManage={canManage}
      />
    </div>
  );
}
