import { redirect } from "next/navigation";

import { hasPermission } from "@/lib/auth/permissions";
import { SpecialistsTable } from "@/components/specialists/specialists-table";

export default async function SpecialistsPage() {
  const canRead = await hasPermission("specialists.read");

  if (!canRead) {
    redirect("/dashboard");
  }

  const canManage = await hasPermission("specialists.manage");

  return (
    <main className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Gestión de especialistas
        </h1>

        <p className="text-sm text-muted-foreground">
          Administra el equipo profesional, sus datos y su situación laboral.
        </p>
      </header>

      <SpecialistsTable canManage={canManage} />
    </main>
  );
}
