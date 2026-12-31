"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export type TableFilters = {
  q: string;
  status: string;
  roleId: string;
  sort: string;
};

type TableResponse<T> = {
  data: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  hasMore: boolean;
};

export function useServerTable<T>(endpoint: string) {
  const [data, setData] = useState<T[]>([]);
  const [filters, setFilters] = useState<TableFilters>({
    q: "",
    status: "all",
    roleId: "all",
    sort: "newest",
  });

  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const requestId = useRef(0);

  const updateFilter = useCallback((key: keyof TableFilters, value: string) => {
    setFilters((current) => ({
      ...current,
      [key]: value,
    }));

    setPage(1);
  }, []);

  const refresh = useCallback(() => {
    setRefreshKey((current) => current + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const currentRequest = ++requestId.current;

    const timer = window.setTimeout(
      async () => {
        setLoading(true);

        try {
          const params = new URLSearchParams({
            page: String(page),
            ...filters,
          });

          const response = await fetch(`${endpoint}?${params}`, {
            method: "GET",
            cache: "no-store",
            headers: { Accept: "application/json" },
            signal: controller.signal,
          });

          const result = await response.json();

          if (!response.ok) {
            throw new Error(result.message ?? "Error de consulta.");
          }

          if (currentRequest !== requestId.current) return;

          const parsed = result as TableResponse<T>;

          setData(parsed.data);
          setTotalCount(parsed.totalCount);
          setHasMore(parsed.hasMore);
        } catch (error) {
          if (controller.signal.aborted) return;

          if (currentRequest === requestId.current) {
            toast.error(
              error instanceof Error
                ? error.message
                : "No se pudieron cargar los datos.",
            );
          }
        } finally {
          if (currentRequest === requestId.current) {
            setLoading(false);
          }
        }
      },
      filters.q ? 350 : 0,
    );

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [endpoint, filters, page, refreshKey]);

  return {
    data,
    filters,
    updateFilter,
    page,
    setPage,
    totalCount,
    hasMore,
    loading,
    refresh,
  };
}
