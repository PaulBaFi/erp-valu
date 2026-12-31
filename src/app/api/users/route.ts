import { NextRequest, NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { hasPermission } from "@/lib/auth/permissions";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function GET(request: NextRequest) {
  try {
    if (!(await hasPermission("profiles.read"))) {
      return NextResponse.json(
        { message: "No tienes permiso para consultar usuarios." },
        { status: 403 },
      );
    }

    const params = request.nextUrl.searchParams;

    const query = (params.get("q") ?? "").trim();
    const status = params.get("status") ?? "all";
    const sort = params.get("sort") ?? "newest";
    const roleParam = params.get("roleId");
    const page = Number(params.get("page") ?? "1");

    if (query.length > 100) {
      return NextResponse.json(
        { message: "La búsqueda no puede superar 100 caracteres." },
        { status: 400 },
      );
    }

    if (!Number.isSafeInteger(page) || page < 1) {
      return NextResponse.json(
        { message: "Página inválida." },
        { status: 400 },
      );
    }

    if (!["all", "active", "inactive"].includes(status)) {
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

    if (roleParam && roleParam !== "all" && !UUID_PATTERN.test(roleParam)) {
      return NextResponse.json({ message: "Rol inválido." }, { status: 400 });
    }

    const supabase = await createClient();

    const { data, error } = await supabase.rpc("admin_list_users", {
      p_query: query || null,
      p_status: status,
      p_role_id: roleParam && roleParam !== "all" ? roleParam : null,
      p_sort: sort,
      p_page: page,
      p_page_size: 20,
    });

    if (error) {
      console.error("[GET /api/users]", error);

      return NextResponse.json(
        { message: "No se pudo consultar el listado de usuarios." },
        { status: 500 },
      );
    }

    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("[GET /api/users]", error);

    return NextResponse.json(
      { message: "Error interno al consultar usuarios." },
      { status: 500 },
    );
  }
}
