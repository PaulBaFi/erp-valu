"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from "react";
import {
  CalendarClock,
  Check,
  Clock3,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { createBatchSpecialistSchedules } from "@/app/(erp)/especialistas/batch-schedule-actions";
import { setSpecialistWorkScheduleStatus } from "@/app/(erp)/especialistas/schedule-actions";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type Specialist = {
  id: string;
  first_name: string;
  last_name: string;
  status: string;
};

type Schedule = {
  id: string;
  specialist_id: string;
  weekday: number;
  starts_at: string;
  ends_at: string;
  effective_from: string;
  effective_until: string | null;
  is_active: boolean;
};

type ScheduleResponse = {
  specialists: Specialist[];
  schedules: Schedule[];
};

type TimeBlock = {
  id: string;
  startsAt: string;
  endsAt: string;
};

const WEEKDAYS = [
  { value: 1, label: "Lunes", short: "L" },
  { value: 2, label: "Martes", short: "M" },
  { value: 3, label: "Miércoles", short: "X" },
  { value: 4, label: "Jueves", short: "J" },
  { value: 5, label: "Viernes", short: "V" },
  { value: 6, label: "Sábado", short: "S" },
  { value: 0, label: "Domingo", short: "D" },
];

function today() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(value: string | null) {
  if (!value) return "Sin fecha de fin";

  return new Intl.DateTimeFormat("es-PE", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(`${value.slice(0, 10)}T12:00:00Z`));
}

function formatTime(value: string) {
  return value.slice(0, 5);
}

export function SpecialistSchedulesManager() {
  const [specialists, setSpecialists] = useState<Specialist[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [selectedSpecialists, setSelectedSpecialists] = useState<string[]>([]);
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 2, 3, 4, 5]);

  const [blocks, setBlocks] = useState<TimeBlock[]>([
    { id: "block-1", startsAt: "09:00", endsAt: "13:00" },
    { id: "block-2", startsAt: "14:00", endsAt: "18:00" },
  ]);

  const [effectiveFrom, setEffectiveFrom] = useState(today);
  const [effectiveUntil, setEffectiveUntil] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [pending, startTransition] = useTransition();

  const loadData = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);

    try {
      const response = await fetch("/api/specialists/schedules", {
        cache: "no-store",
        signal,
        headers: { Accept: "application/json" },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message ?? "No se pudo cargar la información.");
      }

      const payload = result as ScheduleResponse;

      setSpecialists(payload.specialists);
      setSchedules(payload.schedules);
    } catch (error) {
      if (!signal?.aborted) {
        toast.error(
          error instanceof Error
            ? error.message
            : "No se pudo cargar la información.",
        );
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadData(controller.signal);

    return () => controller.abort();
  }, [loadData]);

  const filteredSpecialists = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("es");

    if (!query) return specialists;

    return specialists.filter((specialist) =>
      `${specialist.first_name} ${specialist.last_name}`
        .toLocaleLowerCase("es")
        .includes(query),
    );
  }, [specialists, search]);

  const activeSchedules = useMemo(
    () => schedules.filter((schedule) => schedule.is_active),
    [schedules],
  );

  const previewCount =
    selectedSpecialists.length * selectedDays.length * blocks.length;

  const allFilteredSelected =
    filteredSpecialists.length > 0 &&
    filteredSpecialists.every((specialist) =>
      selectedSpecialists.includes(specialist.id),
    );

  function toggleSpecialist(id: string, checked: boolean) {
    setSelectedSpecialists((current) =>
      checked
        ? [...current, id]
        : current.filter((specialistId) => specialistId !== id),
    );
  }

  function toggleAllSpecialists(checked: boolean) {
    const visibleIds = filteredSpecialists.map((specialist) => specialist.id);

    setSelectedSpecialists((current) => {
      if (checked) {
        return [...new Set([...current, ...visibleIds])];
      }

      return current.filter((id) => !visibleIds.includes(id));
    });
  }

  function toggleDay(day: number) {
    setSelectedDays((current) =>
      current.includes(day)
        ? current.filter((value) => value !== day)
        : [...current, day],
    );
  }

  function updateBlock(
    id: string,
    field: "startsAt" | "endsAt",
    value: string,
  ) {
    setBlocks((current) =>
      current.map((block) =>
        block.id === id ? { ...block, [field]: value } : block,
      ),
    );
  }

  function addBlock() {
    if (blocks.length >= 8) {
      toast.error("Puedes agregar como máximo 8 bloques horarios.");
      return;
    }

    setBlocks((current) => [
      ...current,
      {
        id: `block-${Date.now()}`,
        startsAt: "09:00",
        endsAt: "13:00",
      },
    ]);
  }

  function removeBlock(id: string) {
    setBlocks((current) => current.filter((block) => block.id !== id));
  }

  function validateForm() {
    if (selectedSpecialists.length === 0) {
      toast.error("Selecciona al menos un especialista.");
      return false;
    }

    if (selectedDays.length === 0) {
      toast.error("Selecciona al menos un día.");
      return false;
    }

    if (blocks.length === 0) {
      toast.error("Agrega al menos un bloque horario.");
      return false;
    }

    if (!effectiveFrom) {
      toast.error("Indica la fecha inicial de vigencia.");
      return false;
    }

    if (effectiveUntil && effectiveUntil < effectiveFrom) {
      toast.error("La fecha final no puede ser anterior a la inicial.");
      return false;
    }

    const sortedBlocks = [...blocks].sort((a, b) =>
      a.startsAt.localeCompare(b.startsAt),
    );

    for (let index = 0; index < sortedBlocks.length; index += 1) {
      const block = sortedBlocks[index];

      if (!block.startsAt || !block.endsAt || block.startsAt >= block.endsAt) {
        toast.error("Revisa las horas de inicio y fin de cada bloque.");
        return false;
      }

      if (index > 0 && block.startsAt < sortedBlocks[index - 1].endsAt) {
        toast.error("Los bloques horarios no pueden solaparse.");
        return false;
      }
    }

    return true;
  }

  function saveSchedules() {
    if (!validateForm()) return;

    startTransition(async () => {
      const result = await createBatchSpecialistSchedules({
        specialistIds: selectedSpecialists,
        weekdays: selectedDays,
        blocks: blocks.map(({ startsAt, endsAt }) => ({
          startsAt,
          endsAt,
        })),
        effectiveFrom,
        effectiveUntil,
      });

      if (!result.success) {
        toast.error(result.message);

        if (result.conflicts?.length) {
          toast.error(
            result.conflicts.slice(0, 4).join("\n") +
              (result.conflicts.length > 4
                ? `\nY ${result.conflicts.length - 4} conflictos más.`
                : ""),
            { duration: 8000 },
          );
        }

        return;
      }

      toast.success(result.message);

      setSelectedSpecialists([]);
      await loadData();
    });
  }

  function toggleSchedule(schedule: Schedule) {
    const nextStatus = !schedule.is_active;

    if (
      !window.confirm(
        nextStatus
          ? "¿Habilitar nuevamente este horario?"
          : "¿Desactivar este horario? Se conservará su registro.",
      )
    ) {
      return;
    }

    startTransition(async () => {
      const result = await setSpecialistWorkScheduleStatus(
        schedule.id,
        nextStatus,
      );

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      await loadData();
    });
  }

  const specialistNames = useMemo(
    () =>
      new Map(
        specialists.map((specialist) => [
          specialist.id,
          `${specialist.first_name} ${specialist.last_name}`,
        ]),
      ),
    [specialists],
  );

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">Asignación de horarios</h2>
          <p className="text-sm text-muted-foreground">
            Configura una jornada y aplícala a varios especialistas.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={loading}
          onClick={() => void loadData()}
        >
          <RefreshCw className="mr-2 size-4" />
          Actualizar
        </Button>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="size-4" />
                1. Seleccionar especialistas
              </CardTitle>
              <CardDescription>
                Selecciona a todos los profesionales que compartirán esta
                jornada.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-3">
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar especialista..."
              />

              <div className="flex items-center justify-between border-b pb-3">
                <label className="flex items-center gap-2 text-sm font-medium">
                  <Checkbox
                    checked={allFilteredSelected}
                    onCheckedChange={(checked) =>
                      toggleAllSpecialists(checked === true)
                    }
                    disabled={loading || filteredSpecialists.length === 0}
                  />
                  Seleccionar visibles
                </label>

                <Badge variant="secondary">
                  {selectedSpecialists.length} seleccionados
                </Badge>
              </div>

              <div className="max-h-64 space-y-1 overflow-y-auto">
                {loading ? (
                  <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                    <Loader2 className="size-4 animate-spin" />
                    Cargando especialistas...
                  </div>
                ) : filteredSpecialists.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    No se encontraron especialistas activos.
                  </p>
                ) : (
                  filteredSpecialists.map((specialist) => (
                    <label
                      key={specialist.id}
                      className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-muted/60"
                    >
                      <Checkbox
                        checked={selectedSpecialists.includes(specialist.id)}
                        onCheckedChange={(checked) =>
                          toggleSpecialist(specialist.id, checked === true)
                        }
                      />

                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">
                          {specialist.first_name} {specialist.last_name}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          Especialista activo
                        </span>
                      </span>

                      {selectedSpecialists.includes(specialist.id) && (
                        <Check className="size-4 text-primary" />
                      )}
                    </label>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarClock className="size-4" />
                2. Seleccionar días
              </CardTitle>
              <CardDescription>
                Los mismos bloques se aplicarán a todos los días seleccionados.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-3">
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                {WEEKDAYS.map((day) => {
                  const selected = selectedDays.includes(day.value);

                  return (
                    <button
                      key={day.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleDay(day.value)}
                      className={[
                        "flex flex-col items-center gap-1 rounded-lg border px-2 py-3 text-sm transition-colors",
                        selected
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-border hover:bg-muted",
                      ].join(" ")}
                    >
                      <span className="font-semibold">{day.short}</span>
                      <span className="text-[11px]">{day.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedDays([1, 2, 3, 4, 5])}
                >
                  Lunes a viernes
                </Button>

                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedDays([1, 2, 3, 4, 5, 6])}
                >
                  Lunes a sábado
                </Button>

                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setSelectedDays([])}
                >
                  Limpiar
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock3 className="size-4" />
                3. Bloques horarios
              </CardTitle>
              <CardDescription>
                Agrega jornadas continuas o separadas por descansos.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-3">
              {blocks.map((block, index) => (
                <div key={block.id} className="space-y-2 rounded-lg border p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">
                      Bloque {index + 1}
                    </span>

                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`Eliminar bloque ${index + 1}`}
                      disabled={blocks.length === 1}
                      onClick={() => removeBlock(block.id)}
                    >
                      <Trash2 className="size-4 text-muted-foreground" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="space-y-1 text-xs text-muted-foreground">
                      Desde
                      <Input
                        type="time"
                        value={block.startsAt}
                        onChange={(event) =>
                          updateBlock(block.id, "startsAt", event.target.value)
                        }
                        required
                      />
                    </label>

                    <label className="space-y-1 text-xs text-muted-foreground">
                      Hasta
                      <Input
                        type="time"
                        value={block.endsAt}
                        onChange={(event) =>
                          updateBlock(block.id, "endsAt", event.target.value)
                        }
                        required
                      />
                    </label>
                  </div>
                </div>
              ))}

              <Button
                type="button"
                variant="outline"
                className="w-full"
                disabled={blocks.length >= 8}
                onClick={addBlock}
              >
                <Plus className="mr-2 size-4" />
                Agregar bloque
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>4. Vigencia</CardTitle>
              <CardDescription>
                Define el período durante el cual se repetirá esta jornada.
              </CardDescription>
            </CardHeader>

            <CardContent className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
              <label className="space-y-1.5 text-sm">
                <span className="font-medium">Vigente desde</span>
                <Input
                  type="date"
                  value={effectiveFrom}
                  onChange={(event) => setEffectiveFrom(event.target.value)}
                  required
                />
              </label>

              <label className="space-y-1.5 text-sm">
                <span className="font-medium">Vigente hasta</span>
                <Input
                  type="date"
                  value={effectiveUntil}
                  onChange={(event) => setEffectiveUntil(event.target.value)}
                />
                <span className="block text-xs text-muted-foreground">
                  Dejar vacío para una vigencia indefinida.
                </span>
              </label>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Resumen de asignación</CardTitle>
              <CardDescription>
                Revisa la cantidad de registros que se crearán.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-3">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-muted/60 p-3">
                  <p className="text-xl font-semibold tabular-nums">
                    {selectedSpecialists.length}
                  </p>
                  <p className="text-xs text-muted-foreground">Especialistas</p>
                </div>

                <div className="rounded-lg bg-muted/60 p-3">
                  <p className="text-xl font-semibold tabular-nums">
                    {selectedDays.length}
                  </p>
                  <p className="text-xs text-muted-foreground">Días</p>
                </div>

                <div className="rounded-lg bg-muted/60 p-3">
                  <p className="text-xl font-semibold tabular-nums">
                    {blocks.length}
                  </p>
                  <p className="text-xs text-muted-foreground">Bloques</p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t pt-3">
                <span className="text-sm text-muted-foreground">
                  Registros a crear
                </span>
                <span className="text-lg font-semibold tabular-nums">
                  {previewCount}
                </span>
              </div>

              <Button
                type="button"
                className="w-full"
                disabled={pending || loading || previewCount === 0}
                onClick={saveSchedules}
              >
                {pending ? (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                ) : (
                  <Check className="mr-2 size-4" />
                )}
                Asignar horarios
              </Button>

              <p className="text-xs text-muted-foreground">
                Los horarios existentes se conservan. Si se detecta un cruce, no
                se registrará ninguna parte de esta asignación.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Horarios registrados</CardTitle>
              <CardDescription>
                Consulta y administra las asignaciones existentes.
              </CardDescription>
            </div>

            <Badge variant="secondary">
              {activeSchedules.length} horarios activos
            </Badge>
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            </div>
          ) : schedules.length === 0 ? (
            <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
              Todavía no hay horarios registrados.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="px-3 py-3 font-medium">Especialista</th>
                    <th className="px-3 py-3 font-medium">Día</th>
                    <th className="px-3 py-3 font-medium">Horario</th>
                    <th className="px-3 py-3 font-medium">Vigencia</th>
                    <th className="px-3 py-3 font-medium">Estado</th>
                    <th className="px-3 py-3 text-right font-medium">Acción</th>
                  </tr>
                </thead>

                <tbody>
                  {schedules.map((schedule) => (
                    <tr key={schedule.id} className="border-b last:border-0">
                      <td className="px-3 py-3 font-medium">
                        {specialistNames.get(schedule.specialist_id) ??
                          "Especialista no disponible"}
                      </td>

                      <td className="px-3 py-3">
                        {WEEKDAYS.find((day) => day.value === schedule.weekday)
                          ?.label ?? "—"}
                      </td>

                      <td className="px-3 py-3 whitespace-nowrap">
                        {formatTime(schedule.starts_at)} –{" "}
                        {formatTime(schedule.ends_at)}
                      </td>

                      <td className="px-3 py-3 whitespace-nowrap text-muted-foreground">
                        {formatDate(schedule.effective_from)}
                        <span className="px-1">–</span>
                        {formatDate(schedule.effective_until)}
                      </td>

                      <td className="px-3 py-3">
                        <Badge
                          variant={schedule.is_active ? "default" : "secondary"}
                        >
                          {schedule.is_active ? "Activo" : "Inactivo"}
                        </Badge>
                      </td>

                      <td className="px-3 py-3 text-right">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={pending}
                          onClick={() => toggleSchedule(schedule)}
                        >
                          {schedule.is_active ? "Desactivar" : "Habilitar"}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
