"use client";

import { useState, useTransition } from "react";
import { Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";

import { inviteUser } from "@/app/(erp)/usuarios/actions";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type RoleOption = {
  id: string;
  name: string;
  code: string;
};

export function InviteUserForm({ roles }: { roles: RoleOption[] }) {
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [roleId, setRoleId] = useState("");
  const [isPending, startTransition] = useTransition();

  const selectedRole = roles.find((role) => role.id === roleId);

  function resetForm() {
    setFullName("");
    setEmail("");
    setRoleId("");
  }

  function handleOpenChange(nextOpen: boolean) {
    if (isPending) return;

    setOpen(nextOpen);

    if (!nextOpen) {
      resetForm();
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!fullName.trim() || !email.trim() || !roleId) {
      toast.error("Completa todos los campos.");
      return;
    }

    const formData = new FormData();
    formData.set("fullName", fullName.trim());
    formData.set("email", email.trim());
    formData.set("roleId", roleId);

    startTransition(async () => {
      const result = await inviteUser(formData);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      resetForm();
      setOpen(false);
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger>
        <Button type="button" disabled={roles.length === 0}>
          <UserPlus className="mr-2 size-4" />
          Invitar usuario
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Invitar usuario</DialogTitle>

          <DialogDescription>
            Envía una invitación y asigna el rol inicial de acceso al ERP.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="user-invite-full-name">Nombre completo</Label>

            <Input
              id="user-invite-full-name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Nombre y apellidos"
              maxLength={120}
              autoComplete="name"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="user-invite-email">Correo electrónico</Label>

            <Input
              id="user-invite-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="usuario@correo.com"
              maxLength={255}
              autoComplete="email"
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Rol inicial</Label>

            <Select
              value={roleId}
              onValueChange={(value) => setRoleId(value ?? "")}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecciona un rol">
                  {selectedRole?.name ?? "Selecciona un rol"}
                </SelectValue>
              </SelectTrigger>

              <SelectContent>
                {roles.map((role) => (
                  <SelectItem key={role.id} value={role.id}>
                    {role.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isPending}
            >
              Cancelar
            </Button>

            <Button type="submit" disabled={isPending || !roles.length}>
              {isPending ? (
                <Loader2 className="mr-2 size-4 animate-spin" />
              ) : (
                <UserPlus className="mr-2 size-4" />
              )}

              {isPending ? "Enviando invitación..." : "Enviar invitación"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
