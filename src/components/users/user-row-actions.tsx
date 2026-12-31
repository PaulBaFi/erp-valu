"use client";

import { useState, useTransition } from "react";
import { Pencil, UserCheck, UserX, X, Loader2 } from "lucide-react";
import { toast } from "sonner";

import {
  assignUserRole,
  removeUserRole,
  setUserAccountStatus,
  updateUserProfile,
} from "@/app/(erp)/usuarios/actions";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Role = {
  id: string;
  name: string;
  code: string;
};

type Props = {
  userId: string;
  fullName: string;
  phone: string;
  active: boolean;
  assignedRoles: Role[];
  availableRoles: Role[];
  onChanged: () => void;
};

export function UserRowActions({
  userId,
  fullName,
  phone,
  active,
  assignedRoles,
  availableRoles,
  onChanged,
}: Props) {
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(fullName);
  const [userPhone, setUserPhone] = useState(phone);

  const availableToAssign = availableRoles.filter(
    (role) => !assignedRoles.some((assigned) => assigned.id === role.id),
  );

  function assign(roleId: string) {
    startTransition(async () => {
      const result = await assignUserRole(userId, roleId);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      onChanged();
    });
  }

  function remove(role: Role) {
    if (!window.confirm(`¿Retirar el rol ${role.name}?`)) return;

    startTransition(async () => {
      const result = await removeUserRole(userId, role.id);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      onChanged();
    });
  }

  function changeStatus() {
    const message = active
      ? "¿Desactivar esta cuenta? Se bloqueará su acceso al ERP."
      : "¿Habilitar nuevamente esta cuenta?";

    if (!window.confirm(message)) return;

    startTransition(async () => {
      const result = await setUserAccountStatus(userId, !active);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      onChanged();
    });
  }

  function saveProfile() {
    startTransition(async () => {
      const result = await updateUserProfile({
        userId,
        fullName: name,
        phone: userPhone,
      });

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      setEditing(false);
      onChanged();
    });
  }

  return (
    <>
      <div className="flex min-w-52 flex-col gap-2">
        <div className="flex flex-wrap gap-1">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={pending}
            onClick={() => setEditing(true)}
          >
            <Pencil className="mr-2 size-3.5" />
            Editar
          </Button>

          <Button
            type="button"
            size="sm"
            variant={active ? "destructive" : "outline"}
            disabled={pending}
            onClick={changeStatus}
          >
            {pending ? (
              <Loader2 className="mr-2 size-3.5 animate-spin" />
            ) : active ? (
              <UserX className="mr-2 size-3.5" />
            ) : (
              <UserCheck className="mr-2 size-3.5" />
            )}

            {active ? "Desactivar" : "Habilitar"}
          </Button>
        </div>

        <Select
          value={null}
          disabled={pending || !active || availableToAssign.length === 0}
          onValueChange={(value) => {
            if (!value) return;
            assign(value);
          }}
        >
          <SelectTrigger className="h-8 text-xs">
            <SelectValue placeholder="Asignar rol..." />
          </SelectTrigger>

          <SelectContent>
            {availableToAssign.map((role) => (
              <SelectItem key={role.id} value={role.id}>
                {role.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex flex-wrap gap-1">
          {assignedRoles.map((role) => (
            <Button
              key={role.id}
              type="button"
              size="sm"
              variant="outline"
              className="h-7 px-2 text-xs"
              disabled={pending}
              onClick={() => remove(role)}
              title={`Retirar rol ${role.name}`}
            >
              {role.name}
              <X className="ml-1 size-3" />
            </Button>
          ))}
        </div>
      </div>

      <Dialog open={editing} onOpenChange={setEditing}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar perfil</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor={`name-${userId}`}>Nombre completo</Label>
              <Input
                id={`name-${userId}`}
                value={name}
                maxLength={120}
                onChange={(event) => setName(event.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor={`phone-${userId}`}>Teléfono</Label>
              <Input
                id={`phone-${userId}`}
                value={userPhone}
                maxLength={30}
                onChange={(event) => setUserPhone(event.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditing(false)}
              disabled={pending}
            >
              Cancelar
            </Button>

            <Button onClick={saveProfile} disabled={pending}>
              {pending && <Loader2 className="mr-2 size-4 animate-spin" />}
              Guardar cambios
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
