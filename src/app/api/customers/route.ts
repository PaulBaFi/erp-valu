import { NextRequest, NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { hasPermission } from "@/lib/auth/permissions";

export async function GET(request: NextRequest) {
  try {
    if (!(await hasPermission("customers.read"))) {
      return NextResponse.json(
        { message: "No tienes permiso para consultar clientes." },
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

    const { data, error } = await supabase.rpc("list_customers", {
      p_query: query || null,
      p_status: status,
      p_sort: sort,
      p_page: page,
      p_page_size: 20,
    });

    if (error) {
      console.error("[GET /api/customers]", error);

      return NextResponse.json(
        { message: "No se pudo consultar el directorio de clientes." },
        { status: 500 },
      );
    }

    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("[GET /api/customers]", error);

    return NextResponse.json(
      { message: "Error interno al consultar clientes." },
      { status: 500 },
    );
  }
}
