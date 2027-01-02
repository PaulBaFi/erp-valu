"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import {
  CalendarClock,
  CalendarOff,
  Clock3,
  Loader2,
  Plus,
  Power,
  Save,
} from "lucide-react";
import { toast } from "sonner";

import {
  createSpecialistAbsence,
  createSpecialistWorkSchedule,
  setSpecialistAbsenceStatus,
  setSpecialistWorkScheduleStatus,
} from "@/app/(erp)/especialistas/schedule-actions";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Schedule = {
  id: string;
  weekday: number;
  starts_at: string;
  ends_at: string;
  effective_from: string;
  effective_until: string | null;
  is_active: boolean;
};

type Absence = {
  id: string;
  starts_at: string;
  ends_at: string;
  reason: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  created_at: string;
};

type ScheduleResponse = {
  schedules: Schedule[];
  absences: Absence[];
};

const WEEKDAYS = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

const ABSENCE_LABELS: Record<Absence["status"], string> = {
  PENDING: "Pendiente",
  APPROVED: "Aprobada",
  REJECTED: "Rechazada",
};

function formatDate(value: string | null) {
  if (!value) return "Sin fecha de fin";

  return new Intl.DateTimeFormat("es-PE", {
    dateStyle: "medium",
    timeZone: "America/Lima",
  }).format(new Date(`${value.slice(0, 10)}T12:00:00`));
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("es-PE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Lima",
  }).format(new Date(value));
}

function formatTime(value: string) {
  return value.slice(0, 5);
}

export function SpecialistScheduleDialog({
  specialistId,
  specialistName,
}: {
  specialistId: string;
  specialistName: string;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [absences, setAbsences] = useState<Absence[]>([]);
  const [pending, startTransition] = useTransition();

  const [weekday, setWeekday] = useState("1");
  const [startsAt, setStartsAt] = useState("09:00");
  const [endsAt, setEndsAt] = useState("18:00");
  const [effectiveFrom, setEffectiveFrom] = useState("");
  const [effectiveUntil, setEffectiveUntil] = useState("");

  const [absenceStartsAt, setAbsenceStartsAt] = useState("");
  const [absenceEndsAt, setAbsenceEndsAt] = useState("");
  const [absenceReason, setAbsenceReason] = useState("");

  const loadData = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);

      try {
        const response = await fetch(
          `/api/specialists/${specialistId}/schedule`,
          {
            cache: "no-store",
            signal,
            headers: { Accept: "application/json" },
          },
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message ?? "No se pudo cargar la disponibilidad.",
          );
        }

        const payload = result as ScheduleResponse;

        setSchedules(payload.schedules);
        setAbsences(payload.absences);
      } catch (error) {
        if (!signal?.aborted) {
          toast.error(
            error instanceof Error
              ? error.message
              : "No se pudo cargar la disponibilidad.",
          );
        }
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [specialistId],
  );

  useEffect(() => {
    if (!open) return;

    const controller = new AbortController();
    void loadData(controller.signal);

    return () => controller.abort();
  }, [open, loadData]);

  function addSchedule(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startTransition(async () => {
      const result = await createSpecialistWorkSchedule(specialistId, {
        weekday: Number(weekday),
        startsAt,
        endsAt,
        effectiveFrom,
        effectiveUntil,
      });

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      setEffectiveUntil("");
      await loadData();
    });
  }

  function addAbsence(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startTransition(async () => {
      const result = await createSpecialistAbsence(specialistId, {
        startsAt: absenceStartsAt,
        endsAt: absenceEndsAt,
        reason: absenceReason,
      });

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      setAbsenceStartsAt("");
      setAbsenceEndsAt("");
      setAbsenceReason("");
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

  function changeAbsenceStatus(
    absence: Absence,
    status: "APPROVED" | "REJECTED",
  ) {
    const message =
      status === "APPROVED"
        ? "¿Aprobar esta ausencia?"
        : "¿Rechazar esta ausencia?";

    if (!window.confirm(message)) return;

    startTransition(async () => {
      const result = await setSpecialistAbsenceStatus(absence.id, status);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      await loadData();
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button
        type="button"
        size="icon"
        variant="outline"
        title="Horarios y ausencias"
        aria-label="Administrar horarios y ausencias"
        onClick={() => setOpen(true)}
      >
        <CalendarClock className="size-4" />
      </Button>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Horarios y ausencias</DialogTitle>
          <DialogDescription>{specialistName}</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="schedules" className="space-y-5">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="schedules">
              <Clock3 className="mr-2 size-4" />
              Horarios
            </TabsTrigger>

            <TabsTrigger value="absences">
              <CalendarOff className="mr-2 size-4" />
              Ausencias
            </TabsTrigger>
          </TabsList>

          <TabsContent value="schedules" className="space-y-5">
            <form
              onSubmit={addSchedule}
              className="space-y-4 rounded-lg border p-4"
            >
              <div>
                <h3 className="font-medium">Agregar horario</h3>
                <p className="text-sm text-muted-foreground">
                  Define el día, la jornada y su período de vigencia.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <label className="space-y-1.5 text-sm">
                  <span className="font-medium">Día</span>
                  <select
                    value={weekday}
                    onChange={(event) => setWeekday(event.target.value)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3"
                  >
                    {WEEKDAYS.map((day, index) => (
                      <option key={day} value={index}>
                        {day}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1.5 text-sm">
                  <span className="font-medium">Hora de inicio</span>
                  <Input
                    type="time"
                    value={startsAt}
                    onChange={(event) => setStartsAt(event.target.value)}
                    required
                  />
                </label>

                <label className="space-y-1.5 text-sm">
                  <span className="font-medium">Hora de fin</span>
                  <Input
                    type="time"
                    value={endsAt}
                    onChange={(event) => setEndsAt(event.target.value)}
                    required
                  />
                </label>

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
                </label>
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={pending || !effectiveFrom}>
                  {pending ? (
                    <Loader2 className="mr-2 size-4 animate-spin" />
                  ) : (
                    <Plus className="mr-2 size-4" />
                  )}
                  Agregar horario
                </Button>
              </div>
            </form>

            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-medium">Horarios registrados</h3>
                {loading && (
                  <Loader2 className="size-4 animate-spin text-muted-foreground" />
                )}
              </div>

              {schedules.length === 0 ? (
                <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                  No hay horarios registrados.
                </p>
              ) : (
                <div className="space-y-2">
                  {schedules.map((schedule) => (
                    <div
                      key={schedule.id}
                      className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1">
                        <p className="font-medium">
                          {WEEKDAYS[schedule.weekday]}
                          <span className="ml-2 text-sm font-normal text-muted-foreground">
                            {formatTime(schedule.starts_at)} –{" "}
                            {formatTime(schedule.ends_at)}
                          </span>
                        </p>

                        <p className="text-xs text-muted-foreground">
                          {formatDate(schedule.effective_from)} –{" "}
                          {formatDate(schedule.effective_until)}
                        </p>

                        <p className="text-xs">
                          {schedule.is_active ? (
                            <span className="text-emerald-600">Activo</span>
                          ) : (
                            <span className="text-muted-foreground">
                              Inactivo
                            </span>
                          )}
                        </p>
                      </div>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={pending}
                        onClick={() => toggleSchedule(schedule)}
                      >
                        <Power className="mr-2 size-4" />
                        {schedule.is_active ? "Desactivar" : "Habilitar"}
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </TabsContent>

          <TabsContent value="absences" className="space-y-5">
            <form
              onSubmit={addAbsence}
              className="space-y-4 rounded-lg border p-4"
            >
              <div>
                <h3 className="font-medium">Registrar ausencia</h3>
                <p className="text-sm text-muted-foreground">
                  La ausencia se registrará como aprobada. Puedes rechazarla
                  posteriormente para conservar su historial.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="space-y-1.5 text-sm">
                  <span className="font-medium">Desde</span>
                  <Input
                    type="datetime-local"
                    value={absenceStartsAt}
                    onChange={(event) => setAbsenceStartsAt(event.target.value)}
                    required
                  />
                </label>

                <label className="space-y-1.5 text-sm">
                  <span className="font-medium">Hasta</span>
                  <Input
                    type="datetime-local"
                    value={absenceEndsAt}
                    onChange={(event) => setAbsenceEndsAt(event.target.value)}
                    required
                  />
                </label>
              </div>

              <label className="block space-y-1.5 text-sm">
                <span className="font-medium">Motivo</span>
                <Textarea
                  value={absenceReason}
                  onChange={(event) => setAbsenceReason(event.target.value)}
                  placeholder="Motivo de la ausencia (opcional)"
                  maxLength={500}
                  rows={3}
                />
              </label>

              <div className="flex justify-end">
                <Button
                  type="submit"
                  disabled={pending || !absenceStartsAt || !absenceEndsAt}
                >
                  {pending ? (
                    <Loader2 className="mr-2 size-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 size-4" />
                  )}
                  Registrar ausencia
                </Button>
              </div>
            </form>

            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-medium">Historial de ausencias</h3>
                {loading && (
                  <Loader2 className="size-4 animate-spin text-muted-foreground" />
                )}
              </div>

              {absences.length === 0 ? (
                <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                  No hay ausencias registradas.
                </p>
              ) : (
                <div className="space-y-2">
                  {absences.map((absence) => (
                    <div
                      key={absence.id}
                      className="space-y-3 rounded-lg border p-3"
                    >
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-1">
                          <p className="text-sm font-medium">
                            {formatDateTime(absence.starts_at)}
                          </p>

                          <p className="text-sm text-muted-foreground">
                            Hasta {formatDateTime(absence.ends_at)}
                          </p>

                          {absence.reason && (
                            <p className="text-sm">{absence.reason}</p>
                          )}
                        </div>

                        <span
                          className={
                            absence.status === "APPROVED"
                              ? "text-sm font-medium text-emerald-600"
                              : absence.status === "REJECTED"
                                ? "text-sm font-medium text-destructive"
                                : "text-sm font-medium text-amber-600"
                          }
                        >
                          {ABSENCE_LABELS[absence.status]}
                        </span>
                      </div>

                      {absence.status !== "REJECTED" && (
                        <div className="flex flex-wrap justify-end gap-2 border-t pt-3">
                          {absence.status !== "APPROVED" && (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={pending}
                              onClick={() =>
                                changeAbsenceStatus(absence, "APPROVED")
                              }
                            >
                              Aprobar
                            </Button>
                          )}

                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={pending}
                            onClick={() =>
                              changeAbsenceStatus(absence, "REJECTED")
                            }
                          >
                            Rechazar
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
