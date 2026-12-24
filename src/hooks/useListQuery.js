/* =============================================================================
 * FILE    : src/hooks/useListQuery.js
 * PURPOSE : State for every "search form + result table" page - replaces
 *           zentro_form lbs5_search(formId, page):
 *   const q = useListQuery(service.list, { search: "", status: "Active", items_per_page: 20 });
 *   q.filters / q.setFilter(name, value)   -> a changed filter searches again from page 1
 *   q.search(page)                          -> Refresh / pager (keeps filters)
 *   q.reset()                               -> back to the initial filters (Reset button)
 *   q.rows, q.pagination, q.meta, q.data, q.loading, q.error
 * Out-of-order answers are ignored (only the latest request updates the page).
 * ========================================================================== */
import { useCallback, useEffect, useRef, useState } from "react";

export function useListQuery(fetchFn, initialFilters = {}, { auto = true } = {}) {
  const initialRef = useRef(initialFilters);
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ data: null, pagination: null, meta: null, message: "" });
  const [loading, setLoading] = useState(auto);
  const [error, setError] = useState("");
  const seq = useRef(0);
  const filtersRef = useRef(filters);
  filtersRef.current = filters;

  const run = useCallback(async (p, f) => {
    const my = ++seq.current;
    setLoading(true); setError("");
    try {
      const r = await fetchFn({ ...f, page: p });
      if (my !== seq.current) return;
      setResult({ data: r.data, pagination: r.pagination || null, meta: r.meta || null, message: r.message || "" });
      setPage(r.pagination?.page || p);
    } catch (e) {
      if (my !== seq.current) return;
      setError(e.message);
    } finally {
      if (my === seq.current) setLoading(false);
    }
  }, [fetchFn]);

  useEffect(() => { if (auto) run(1, initialRef.current); }, [run, auto]);

  const search = useCallback((p) => run(Number(p) > 0 ? Number(p) : page, filtersRef.current), [run, page]);

  const setFilter = useCallback((name, value) => {
    const next = { ...filtersRef.current, [name]: value };
    filtersRef.current = next;
    setFilters(next);
    run(1, next);
  }, [run]);

  /* change several filters without searching (call search(1) yourself) */
  const patchFilters = useCallback((patch) => {
    const next = { ...filtersRef.current, ...patch };
    filtersRef.current = next;
    setFilters(next);
    return next;
  }, []);

  const reset = useCallback(() => {
    filtersRef.current = initialRef.current;
    setFilters(initialRef.current);
    run(1, initialRef.current);
  }, [run]);

  return {
    filters, setFilter, patchFilters, search, reset, page, loading, error,
    data: result.data,
    rows: Array.isArray(result.data) ? result.data : (result.data?.rows || []),
    pagination: result.pagination, meta: result.meta, message: result.message,
  };
}
