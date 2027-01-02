import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { hasPermission } from "@/lib/auth/permissions";
import { createClient } from "@/lib/supabase/server";

const idSchema = z.string().uuid();

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ specialistId: string }> },
) {
  try {
    if (!(await hasPermission("specialists.manage"))) {
      return NextResponse.json(
        { message: "No tienes permiso para administrar horarios y ausencias." },
        { status: 403 },
      );
    }

    const { specialistId } = await context.params;
    const parsedId = idSchema.safeParse(specialistId);

    if (!parsedId.success) {
      return NextResponse.json(
        { message: "Identificador de especialista inválido." },
        { status: 400 },
      );
    }

    const supabase = await createClient();

    const [schedulesResult, absencesResult] = await Promise.all([
      supabase
        .from("specialist_work_schedules")
        .select(
          "id, weekday, starts_at, ends_at, effective_from, effective_until, is_active",
        )
        .eq("specialist_id", parsedId.data)
        .order("weekday")
        .order("starts_at"),

      supabase
        .from("specialist_absences")
        .select("id, starts_at, ends_at, reason, status, created_at")
        .eq("specialist_id", parsedId.data)
        .order("starts_at", { ascending: false }),
    ]);

    if (schedulesResult.error || absencesResult.error) {
      console.error("[GET specialist schedule]", {
        schedules: schedulesResult.error,
        absences: absencesResult.error,
      });

      return NextResponse.json(
        { message: "No se pudieron cargar los horarios y ausencias." },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        schedules: schedulesResult.data ?? [],
        absences: absencesResult.data ?? [],
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      },
    );
  } catch (error) {
    console.error("[GET specialist schedule]", error);

    return NextResponse.json(
      { message: "Error interno al consultar la disponibilidad." },
      { status: 500 },
    );
  }
}
