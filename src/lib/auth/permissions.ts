import "server-only";

import { createClient } from "@/lib/supabase/server";

export async function hasPermission(permissionCode: string) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return false;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, is_active")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile?.is_active) return false;

  const { data: assignments, error: rolesError } = await supabase
    .from("user_roles")
    .select("role_id")
    .eq("user_id", user.id);

  if (rolesError || !assignments?.length) return false;

  const roleIds = assignments.map((assignment) => assignment.role_id);

  const { data: rolePermissions, error: permissionsError } = await supabase
    .from("role_permissions")
    .select("permission_id")
    .in("role_id", roleIds);

  if (permissionsError || !rolePermissions?.length) return false;

  const permissionIds = rolePermissions.map(
    (assignment) => assignment.permission_id,
  );

  const { data: permissions, error: permissionLookupError } = await supabase
    .from("permissions")
    .select("id")
    .eq("code", permissionCode)
    .in("id", permissionIds)
    .limit(1);

  if (permissionLookupError) return false;

  return Boolean(permissions?.length);
}

export async function requirePermission(permissionCode: string) {
  const allowed = await hasPermission(permissionCode);

  if (!allowed) {
    throw new Error("No tienes autorización para realizar esta operación.");
  }
}
