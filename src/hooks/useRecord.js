/* =============================================================================
 * FILE    : src/hooks/useRecord.js
 * PURPOSE : Load the record for an Add / Edit pop-up (create_lbs5_form_url).
 *   const { form, setForm, set, loading, loadError } =
 *     useRecord(id, (id) => service.get(id), (data) => ({ ...mapped fields }), EMPTY);
 *   id 0 = new record (EMPTY, nothing loaded). set("field") -> onChange handler for
 *   inputs (event) and pickers (value).
 * ========================================================================== */
import { useCallback, useEffect, useState } from "react";

export function useRecord(id, load, map, empty) {
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(Number(id) > 0);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let alive = true;
    if (Number(id) > 0) {
      setLoading(true);
      load(id)
        .then((r) => { if (alive) setForm(map(r.data, r)); })
        .catch((e) => { if (alive) setLoadError(e.message); })
        .finally(() => { if (alive) setLoading(false); });
    }
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const set = useCallback((k) => (e) => {
    const v = e && e.target ? (e.target.type === "checkbox" ? e.target.checked : e.target.value) : e;
    setForm((f) => ({ ...f, [k]: v }));
  }, []);

  return { form, setForm, set, loading, loadError };
}
