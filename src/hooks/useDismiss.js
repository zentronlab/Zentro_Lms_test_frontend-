/* =============================================================================
 * FILE    : src/hooks/useDismiss.js
 * PURPOSE : close a dropdown / pop-up on outside click or Escape.
 *   useDismiss(open, ref, () => setOpen(false))   (ref may be one ref or an array)
 * ========================================================================== */
import { useEffect, useRef } from "react";

export function useDismiss(open, refs, onClose) {
  const cb = useRef(onClose);
  cb.current = onClose;
  useEffect(() => {
    if (!open) return undefined;
    const list = Array.isArray(refs) ? refs : [refs];
    const onDown = (e) => {
      if (list.some((r) => r.current && r.current.contains(e.target))) return;
      cb.current();
    };
    const onKey = (e) => { if (e.key === "Escape") cb.current(); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown, { passive: true });
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, refs]);
}
