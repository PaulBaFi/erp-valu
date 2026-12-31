import { redirect } from "next/navigation";

import { hasPermission } from "@/lib/auth/permissions";
import { CustomersTable } from "@/components/customers/customers-table";

export default async function CustomersPage() {
  const canRead = await hasPermission("customers.read");

  if (!canRead) {
    redirect("/dashboard");
  }

  const canManage = await hasPermission("customers.manage");

  return (
    <main className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Gestión de clientes
        </h1>
        <p className="text-sm text-muted-foreground">
          Administra los expedientes y la información de contacto de tus
          clientes.
        </p>
      </header>

      <CustomersTable canManage={canManage} />
    </main>
  );
}
