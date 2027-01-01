import { redirect } from "next/navigation";

import { hasPermission } from "@/lib/auth/permissions";

import { SpecialistsTable } from "@/components/specialists/specialists-table";
import { SpecialtiesTable } from "@/components/specialists/specialties-table";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default async function SpecialistsPage() {
  const canRead = await hasPermission("specialists.read");

  if (!canRead) {
    redirect("/dashboard");
  }

  const [canManage, canManageCatalog] = await Promise.all([
    hasPermission("specialists.manage"),
    hasPermission("catalog.manage"),
  ]);

  return (
    <main className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Gestión de especialistas
        </h1>

        <p className="text-sm text-muted-foreground">
          Administra el equipo profesional, sus especialidades y los servicios
          que puede realizar.
        </p>
      </header>

      <Tabs defaultValue="team" className="space-y-5">
        <TabsList>
          <TabsTrigger value="team">Equipo</TabsTrigger>
          <TabsTrigger value="specialties">Especialidades</TabsTrigger>
        </TabsList>

        <TabsContent value="team">
          <SpecialistsTable
            canManage={canManage}
            canManageCatalog={canManageCatalog}
          />
        </TabsContent>

        <TabsContent value="specialties">
          <SpecialtiesTable canManage={canManage} />
        </TabsContent>
      </Tabs>
    </main>
  );
}
