import { NextRequest, NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { hasPermission } from "@/lib/auth/permissions";

const PAGE_SIZE = 20;

export async function GET(request: NextRequest) {
  try {
    if (!(await hasPermission("specialists.read"))) {
      return NextResponse.json(
        { message: "No tienes permiso para consultar especialidades." },
        { status: 403 },
      );
    }

    const params = request.nextUrl.searchParams;
    const query = (params.get("q") ?? "").trim();
    const status = params.get("status") ?? "all";
    const sort = params.get("sort") ?? "newest";
    const page = Number(params.get("page") ?? "1");

    if (query.length > 100) {
      return NextResponse.json(
        { message: "La búsqueda no puede superar 100 caracteres." },
        { status: 400 },
      );
    }

    if (!["all", "active", "inactive"].includes(status)) {
      return NextResponse.json(
        { message: "Estado inválido." },
        { status: 400 },
      );
    }

    if (!["newest", "oldest"].includes(sort)) {
      return NextResponse.json(
        { message: "Ordenamiento inválido." },
        { status: 400 },
      );
    }

    if (!Number.isSafeInteger(page) || page < 1 || page > 100_000) {
      return NextResponse.json(
        { message: "Página inválida." },
        { status: 400 },
      );
    }

    const supabase = await createClient();

    let requestQuery = supabase
      .from("specialties")
      .select("id, name, description, is_active", {
        count: "exact",
      });

    if (status !== "all") {
      requestQuery = requestQuery.eq("is_active", status === "active");
    }

    const safeQuery = query
      .replace(/[(),%\\]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (safeQuery) {
      const pattern = `%${safeQuery}%`;

      requestQuery = requestQuery.or(
        `name.ilike.${pattern},description.ilike.${pattern}`,
      );
    }

    requestQuery = requestQuery.order("name", {
      ascending: sort !== "oldest",
    });

    const from = (page - 1) * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;

    const { data, error, count } = await requestQuery.range(from, to);

    if (error) {
      console.error("[GET /api/specialties]", error);

      return NextResponse.json(
        { message: "No se pudieron consultar las especialidades." },
        { status: 500 },
      );
    }

    const totalCount = count ?? 0;

    return NextResponse.json(
      {
        data: data ?? [],
        page,
        pageSize: PAGE_SIZE,
        totalCount,
        hasMore: totalCount > page * PAGE_SIZE,
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      },
    );
  } catch (error) {
    console.error("[GET /api/specialties]", error);

    return NextResponse.json(
      { message: "Error interno al consultar especialidades." },
      { status: 500 },
    );
  }
}
