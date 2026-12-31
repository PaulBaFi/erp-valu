import { Activity, CalendarDays, Package, Wallet } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const indicators = [
  {
    title: "Citas del día",
    description: "Indicador pendiente de conectar",
    icon: CalendarDays,
  },
  {
    title: "Ingresos del día",
    description: "Indicador pendiente de conectar",
    icon: Wallet,
  },
  {
    title: "Productos con stock bajo",
    description: "Indicador pendiente de conectar",
    icon: Package,
  },
  {
    title: "Actividad operativa",
    description: "Indicador pendiente de conectar",
    icon: Activity,
  },
];

export default function DashboardPage() {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Resumen general de la operación empresarial.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {indicators.map((indicator) => {
          const Icon = indicator.icon;

          return (
            <Card key={indicator.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {indicator.title}
                </CardTitle>

                <Icon className="size-4 text-muted-foreground" />
              </CardHeader>

              <CardContent>
                <p className="text-2xl font-semibold">—</p>
                <CardDescription className="mt-1">
                  {indicator.description}
                </CardDescription>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Bienvenido a VALÚ Manager</CardTitle>
          <CardDescription>
            El entorno administrativo del ERP está preparado.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <p className="text-sm text-muted-foreground">
            Los indicadores se conectarán progresivamente a las consultas
            empresariales centralizadas de Supabase.
          </p>
        </CardContent>
      </Card>
    </section>
  );
}
