import Link from "next/link";

import { hasPermission } from "@/lib/auth/permissions";

import {
  SidebarNav,
  type SidebarItem,
} from "@/components/layout/sidebar-nav";

const baseItems: SidebarItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: "dashboard",
  },
];

const protectedItems: (SidebarItem & { permission: string })[] = [
  {
    title: "Usuarios y permisos",
    href: "/usuarios",
    icon: "users",
    permission: "profiles.read",
  },
  {
    title: "Clientes",
    href: "/clientes",
    icon: "customers",
    permission: "customers.read",
  },
  {
    title: "Especialistas",
    href: "/especialistas",
    icon: "specialists",
    permission: "specialists.read",
  },
  {
    title: "Agenda",
    href: "/agenda",
    icon: "agenda",
    permission: "appointments.read_all",
  },
  {
    title: "Catálogo",
    href: "/catalogo",
    icon: "catalog",
    permission: "catalog.read",
  },
  {
    title: "Inventario",
    href: "/inventario",
    icon: "inventory",
    permission: "inventory.read",
  },
  {
    title: "Ventas",
    href: "/ventas",
    icon: "sales",
    permission: "sales.read",
  },
  {
    title: "Finanzas",
    href: "/finanzas",
    icon: "finance",
    permission: "finance.read",
  },
  {
    title: "Configuración",
    href: "/configuracion",
    icon: "settings",
    permission: "settings.manage",
  },
];

export async function ErpSidebar() {
  const allowedItems = await Promise.all(
    protectedItems.map(async (item) => ({
      item,
      allowed: await hasPermission(item.permission),
    })),
  );

  const items: SidebarItem[] = [
    ...baseItems,
    ...allowedItems
      .filter(({ allowed }) => allowed)
      .map(({ item }) => ({
        title: item.title,
        href: item.href,
        icon: item.icon,
      })),
  ];

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r bg-background md:block">
      <div className="flex h-16 items-center border-b px-6">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <span className="font-semibold">V</span>
          </div>

          <div>
            <p className="font-semibold tracking-tight">VALÚ Manager</p>
            <p className="text-xs text-muted-foreground">ERP</p>
          </div>
        </Link>
      </div>

      <SidebarNav items={items} />
    </aside>
  );
}
