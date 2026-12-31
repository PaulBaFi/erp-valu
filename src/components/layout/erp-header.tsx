import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";

export function ErpHeader({ fullName }: { fullName: string }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background/95 px-4 backdrop-blur md:px-8">
      <div className="md:hidden">
        <span className="font-semibold">VALÚ Manager</span>
      </div>

      <div className="hidden md:block">
        <p className="text-sm text-muted-foreground">
          Plataforma de gestión empresarial
        </p>
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden max-w-52 truncate text-sm font-medium sm:block">
          {fullName}
        </span>

        <form action="/logout" method="POST">
          <Button
            type="submit"
            variant="ghost"
            size="icon"
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
          >
            <LogOut className="size-4" />
          </Button>
        </form>
      </div>
    </header>
  );
}
