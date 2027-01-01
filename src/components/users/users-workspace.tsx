"use client";

import { Users, ShieldCheck } from "lucide-react";

import { InviteUserForm } from "@/components/users/invite-user-form";
import { UsersTable } from "@/components/users/users-table";
import { RolePermissionsManager } from "@/components/users/role-permissions-manager";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Role = {
  id: string;
  code: string;
  name: string;
};

type Permission = {
  id: string;
  code: string;
  description: string;
};

type RolePermission = {
  role_id: string;
  permission_id: string;
};

type Props = {
  roles: Role[];
  permissions: Permission[];
  assignments: RolePermission[];
  canManage: boolean;
};

export function UsersWorkspace({
  roles,
  permissions,
  assignments,
  canManage,
}: Props) {
  return (
    <Tabs defaultValue="users" className="space-y-5">
      <TabsList className="grid h-10 w-full grid-cols-2 sm:w-90">
        <TabsTrigger value="users" className="gap-2">
          <Users className="size-4" />
          Usuarios
        </TabsTrigger>

        <TabsTrigger value="permissions" className="gap-2">
          <ShieldCheck className="size-4" />
          Permisos
        </TabsTrigger>
      </TabsList>

      <TabsContent value="users" className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold">Directorio de usuarios</h2>
            <p className="text-sm text-muted-foreground">
              Busca, filtra y administra las cuentas registradas.
            </p>
          </div>

          {canManage && <InviteUserForm roles={roles} />}
        </div>

        <UsersTable roles={roles} />
      </TabsContent>

      <TabsContent value="permissions">
        <RolePermissionsManager
          roles={roles}
          permissions={permissions}
          assignments={assignments}
          canManage={canManage}
        />
      </TabsContent>
    </Tabs>
  );
}
