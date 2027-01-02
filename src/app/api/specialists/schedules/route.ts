import { NextResponse } from "next/server";

import { hasPermission } from "@/lib/auth/permissions";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    if (!(await hasPermission("specialists.manage"))) {
      return NextResponse.json(
        { message: "No tienes permiso para administrar horarios." },
        { status: 403 },
      );
    }

    const supabase = await createClient();

    const [specialistsResult, schedulesResult] = await Promise.all([
      supabase
        .from("specialists")
        .select("id, first_name, last_name, status")
        .eq("status", "ACTIVE")
        .order("last_name")
        .order("first_name"),

      supabase
        .from("specialist_work_schedules")
        .select(
          "id, specialist_id, weekday, starts_at, ends_at, effective_from, effective_until, is_active",
        )
        .order("weekday")
        .order("starts_at"),
    ]);

    if (specialistsResult.error || schedulesResult.error) {
      console.error("[GET /api/specialists/schedules]", {
        specialists: specialistsResult.error,
        schedules: schedulesResult.error,
      });

      return NextResponse.json(
        { message: "No se pudo cargar la información de horarios." },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        specialists: specialistsResult.data ?? [],
        schedules: schedulesResult.data ?? [],
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      },
    );
  } catch (error) {
    console.error("[GET /api/specialists/schedules]", error);

    return NextResponse.json(
      { message: "Error interno al consultar los horarios." },
      { status: 500 },
    );
  }
}
