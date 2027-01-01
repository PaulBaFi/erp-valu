import { NextRequest, NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { hasPermission } from "@/lib/auth/permissions";

const PAGE_SIZE = 20;

export async function GET(request: NextRequest) {
  try {
    if (!(await hasPermission("specialists.read"))) {
      return NextResponse.json(
        { message: "No tienes permiso para consultar especialistas." },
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

    if (!["all", "active", "inactive", "on_leave"].includes(status)) {
      return NextResponse.json(
        { message: "Estado inválido." },
        { status: 400 },
      );
    }

    if (!["newest", "oldest", "name"].includes(sort)) {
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

    let requestQuery = supabase.from("specialists").select(
      `
          id,
          first_name,
          last_name,
          document_type,
          document_number,
          email,
          phone,
          engagement_type,
          start_date,
          end_date,
          status,
          notes,
          created_at,
          updated_at
        `,
      { count: "exact" },
    );

    if (status !== "all") {
      const statusMap = {
        active: "ACTIVE",
        inactive: "INACTIVE",
        on_leave: "ON_LEAVE",
      } as const;

      requestQuery = requestQuery.eq(
        "status",
        statusMap[status as keyof typeof statusMap],
      );
    }

    // Evita que caracteres de control del filtro OR alteren la consulta.
    const safeQuery = query
      .replace(/[(),%\\]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (safeQuery) {
      const pattern = `%${safeQuery}%`;

      requestQuery = requestQuery.or(
        [
          `first_name.ilike.${pattern}`,
          `last_name.ilike.${pattern}`,
          `email.ilike.${pattern}`,
          `phone.ilike.${pattern}`,
          `document_number.ilike.${pattern}`,
        ].join(","),
      );
    }

    if (sort === "name") {
      requestQuery = requestQuery
        .order("last_name", { ascending: true })
        .order("first_name", { ascending: true });
    } else {
      requestQuery = requestQuery.order("created_at", {
        ascending: sort === "oldest",
      });
    }

    const from = (page - 1) * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;

    const { data, error, count } = await requestQuery.range(from, to);

    if (error) {
      console.error("[GET /api/specialists]", error);

      return NextResponse.json(
        { message: "No se pudo consultar el directorio de especialistas." },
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
    console.error("[GET /api/specialists]", error);

    return NextResponse.json(
      { message: "Error interno al consultar especialistas." },
      { status: 500 },
    );
  }
}
