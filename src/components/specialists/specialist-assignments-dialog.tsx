"use client";

import { useEffect, useState, useTransition } from "react";
import { Loader2, Settings2, Save } from "lucide-react";
import { toast } from "sonner";

import {
  saveSpecialistServices,
  saveSpecialistSpecialties,
} from "@/app/(erp)/especialistas/specialties-actions";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type SpecialtyOption = {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
};

type ServiceOption = {
  id: string;
  code: string | null;
  name: string;
  is_active: boolean;
};

type AssignmentResponse = {
  specialties: SpecialtyOption[];
  assignedSpecialtyIds: string[];
  services: ServiceOption[];
  assignedServiceIds: string[];
};

export function SpecialistAssignmentsDialog({
  specialistId,
  specialistName,
  canManageSpecialties,
  canManageServices,
  onSaved,
}: {
  specialistId: string;
  specialistName: string;
  canManageSpecialties: boolean;
  canManageServices: boolean;
  onSaved: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [specialties, setSpecialties] = useState<SpecialtyOption[]>([]);
  const [services, setServices] = useState<ServiceOption[]>([]);

  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!open) return;

    const controller = new AbortController();

    async function loadAssignments() {
      setLoading(true);

      try {
        const response = await fetch(
          `/api/specialists/${specialistId}/assignments`,
          {
            cache: "no-store",
            signal: controller.signal,
            headers: {
              Accept: "application/json",
            },
          },
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message ?? "No se pudieron cargar las asignaciones.",
          );
        }

        const payload = result as AssignmentResponse;

        setSpecialties(payload.specialties);
        setServices(payload.services);
        setSelectedSpecialties(payload.assignedSpecialtyIds);
        setSelectedServices(payload.assignedServiceIds);
      } catch (error) {
        if (!controller.signal.aborted) {
          toast.error(
            error instanceof Error
              ? error.message
              : "No se pudieron cargar las asignaciones.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadAssignments();

    return () => controller.abort();
  }, [open, specialistId]);

  function toggleSelection(current: string[], value: string, checked: boolean) {
    return checked
      ? [...new Set([...current, value])]
      : current.filter((item) => item !== value);
  }

  function saveSpecialties() {
    startTransition(async () => {
      const result = await saveSpecialistSpecialties(
        specialistId,
        selectedSpecialties,
      );

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      onSaved();
    });
  }

  function saveServices() {
    startTransition(async () => {
      const result = await saveSpecialistServices(
        specialistId,
        selectedServices,
      );

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      onSaved();
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button
        type="button"
        size="icon"
        variant="outline"
        aria-label="Administrar especialidades y servicios"
        title="Especialidades y servicios"
        onClick={() => setOpen(true)}
      >
        <Settings2 className="size-4" />
      </Button>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Asignaciones del especialista</DialogTitle>

          <DialogDescription>
            Administra las especialidades y los servicios que puede realizar{" "}
            <strong>{specialistName}</strong>.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin" />
            Cargando asignaciones...
          </div>
        ) : (
          <Tabs defaultValue="specialties" className="space-y-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="specialties">
                Especialidades ({selectedSpecialties.length})
              </TabsTrigger>

              <TabsTrigger value="services">
                Servicios ({selectedServices.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="specialties" className="space-y-4">
              <div className="space-y-2">
                <h3 className="text-sm font-medium">
                  Especialidades disponibles
                </h3>

                <p className="text-xs text-muted-foreground">
                  Selecciona las áreas profesionales del especialista.
                </p>
              </div>

              {specialties.length === 0 ? (
                <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                  No hay especialidades activas disponibles.
                </p>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {specialties.map((specialty) => (
                    <label
                      key={specialty.id}
                      className={`flex items-start gap-3 rounded-lg border p-3 ${
                        canManageSpecialties
                          ? "cursor-pointer hover:bg-muted/40"
                          : "cursor-default"
                      }`}
                    >
                      <Checkbox
                        checked={selectedSpecialties.includes(specialty.id)}
                        disabled={!canManageSpecialties || pending}
                        onCheckedChange={(checked) =>
                          setSelectedSpecialties((current) =>
                            toggleSelection(
                              current,
                              specialty.id,
                              checked === true,
                            ),
                          )
                        }
                      />

                      <span className="min-w-0">
                        <span className="block text-sm font-medium">
                          {specialty.name}
                        </span>

                        {specialty.description && (
                          <span className="mt-1 block text-xs text-muted-foreground">
                            {specialty.description}
                          </span>
                        )}
                      </span>
                    </label>
                  ))}
                </div>
              )}

              {canManageSpecialties ? (
                <div className="flex justify-end border-t pt-4">
                  <Button
                    type="button"
                    disabled={pending}
                    onClick={saveSpecialties}
                  >
                    {pending ? (
                      <Loader2 className="mr-2 size-4 animate-spin" />
                    ) : (
                      <Save className="mr-2 size-4" />
                    )}
                    Guardar especialidades
                  </Button>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  No tienes permisos para modificar las especialidades.
                </p>
              )}
            </TabsContent>

            <TabsContent value="services" className="space-y-4">
              <div className="space-y-2">
                <h3 className="text-sm font-medium">Servicios disponibles</h3>

                <p className="text-xs text-muted-foreground">
                  Selecciona los servicios que este especialista está habilitado
                  para realizar.
                </p>
              </div>

              {services.length === 0 ? (
                <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                  No hay servicios que requieran especialista disponibles.
                </p>
              ) : (
                <div className="max-h-80 space-y-2 overflow-y-auto scrollbar-thin">
                  {services.map((service) => (
                    <label
                      key={service.id}
                      className={`flex items-center gap-3 rounded-lg border p-3 ${
                        canManageServices
                          ? "cursor-pointer hover:bg-muted/40"
                          : "cursor-default"
                      }`}
                    >
                      <Checkbox
                        checked={selectedServices.includes(service.id)}
                        disabled={!canManageServices || pending}
                        onCheckedChange={(checked) =>
                          setSelectedServices((current) =>
                            toggleSelection(
                              current,
                              service.id,
                              checked === true,
                            ),
                          )
                        }
                      />

                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium">
                          {service.name}
                        </span>

                        {service.code && (
                          <span className="block text-xs text-muted-foreground">
                            {service.code}
                          </span>
                        )}
                      </span>

                      {!service.is_active && (
                        <span className="text-xs text-muted-foreground">
                          Inactivo
                        </span>
                      )}
                    </label>
                  ))}
                </div>
              )}

              {canManageServices ? (
                <div className="flex justify-end border-t pt-4">
                  <Button
                    type="button"
                    disabled={pending}
                    onClick={saveServices}
                  >
                    {pending ? (
                      <Loader2 className="mr-2 size-4 animate-spin" />
                    ) : (
                      <Save className="mr-2 size-4" />
                    )}
                    Guardar servicios
                  </Button>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Necesitas el permiso de administración del catálogo para
                  modificar los servicios asignados.
                </p>
              )}
            </TabsContent>
          </Tabs>
        )}
      </DialogContent>
    </Dialog>
  );
}
