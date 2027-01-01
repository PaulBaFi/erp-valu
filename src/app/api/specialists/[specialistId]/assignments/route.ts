import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { hasPermission } from "@/lib/auth/permissions";

const idSchema = z.string().uuid();

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ specialistId: string }> },
) {
  try {
    if (!(await hasPermission("specialists.read"))) {
      return NextResponse.json(
        { message: "No tienes permiso para consultar especialistas." },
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

    const [
      specialtiesResult,
      specialistSpecialtiesResult,
      servicesResult,
      specialistServicesResult,
    ] = await Promise.all([
      supabase
        .from("specialties")
        .select("id, name, description, is_active")
        .eq("is_active", true)
        .order("name"),

      supabase
        .from("specialist_specialties")
        .select("specialty_id")
        .eq("specialist_id", parsedId.data),

      supabase
        .from("services")
        .select("id, code, name, is_active")
        .eq("requires_specialist", true)
        .order("name"),

      supabase
        .from("specialist_services")
        .select("service_id, is_active")
        .eq("specialist_id", parsedId.data),
    ]);

    const errors = [
      specialtiesResult.error,
      specialistSpecialtiesResult.error,
      servicesResult.error,
      specialistServicesResult.error,
    ].filter(Boolean);

    if (errors.length > 0) {
      console.error("[GET specialist assignments]", errors);

      return NextResponse.json(
        { message: "No se pudieron cargar las asignaciones." },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        specialties: specialtiesResult.data ?? [],
        assignedSpecialtyIds: (specialistSpecialtiesResult.data ?? []).map(
          (item) => item.specialty_id,
        ),
        services: servicesResult.data ?? [],
        assignedServiceIds: (specialistServicesResult.data ?? [])
          .filter((item) => item.is_active)
          .map((item) => item.service_id),
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      },
    );
  } catch (error) {
    console.error("[GET specialist assignments]", error);

    return NextResponse.json(
      { message: "Error interno al consultar las asignaciones." },
      { status: 500 },
    );
  }
}
