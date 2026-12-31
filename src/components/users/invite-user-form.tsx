"use client";

import { useState, useTransition } from "react";
import { UserPlus, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { inviteUser } from "@/app/(erp)/usuarios/actions";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [roleId, setRoleId] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!fullName.trim() || !email.trim() || !roleId) {
      toast.error("Completa todos los campos.");
      return;
    }

    const formData = new FormData();
    formData.set("fullName", fullName);
    formData.set("email", email);
    formData.set("roleId", roleId);

    startTransition(async () => {
      const result = await inviteUser(formData);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      setFullName("");
      setEmail("");
      setRoleId("");
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserPlus className="size-5" />
          Invitar usuario
        </CardTitle>

        <CardDescription>
          Envía una invitación y asigna uno de los roles existentes.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fullName">Nombre completo</Label>
            <Input
              id="fullName"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Nombre y apellidos"
              maxLength={120}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Correo electrónico</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="usuario@correo.com"
              maxLength={255}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Rol</Label>

            <Select
              value={roleId}
              onValueChange={(value) => setRoleId(value ?? "")}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecciona un rol" />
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

          <Button
            type="submit"
            disabled={isPending || roles.length === 0}
            className="w-full sm:w-auto"
          >
            {isPending ? (
              <Loader2 className="mr-2 size-4 animate-spin" />
            ) : (
              <UserPlus className="mr-2 size-4" />
            )}

            {isPending ? "Enviando invitación..." : "Enviar invitación"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
