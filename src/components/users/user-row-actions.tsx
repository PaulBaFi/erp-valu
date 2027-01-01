"use client";

import { useState, useTransition } from "react";
import { Pencil, UserCheck, UserX, Loader2 } from "lucide-react";
import { toast } from "sonner";

import {
  assignUserRole,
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
      <div className="flex items-center gap-1.5">
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-8 px-2.5 text-xs"
          disabled={pending}
          onClick={() => {
            setName(fullName);
            setUserPhone(phone);
            setEditing(true);
          }}
        >
          <Pencil className="mr-1.5 size-3.5" />
          Editar
        </Button>

        <Select
          value={null}
          disabled={pending || !active || availableToAssign.length === 0}
          onValueChange={(value) => {
            if (!value) return;
            assign(value);
          }}
        >
          <SelectTrigger className="h-8 w-32 text-xs">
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

        <Button
          type="button"
          size="icon"
          variant={active ? "destructive" : "outline"}
          className="size-8 shrink-0"
          disabled={pending}
          onClick={changeStatus}
          title={active ? "Desactivar cuenta" : "Habilitar cuenta"}
          aria-label={active ? "Desactivar cuenta" : "Habilitar cuenta"}
        >
          {pending ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : active ? (
            <UserX className="size-3.5" />
          ) : (
            <UserCheck className="size-3.5" />
          )}
        </Button>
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
