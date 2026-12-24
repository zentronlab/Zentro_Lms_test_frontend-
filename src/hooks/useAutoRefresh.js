/* =============================================================================
 * FILE    : src/hooks/useAutoRefresh.js
 * PURPOSE : zentro_auto_refresh - run fn every N seconds while the page is open,
 *           skipped while the browser tab is in the background (wall screens).
 * ========================================================================== */
import { useEffect, useRef } from "react";

export function useAutoRefresh(fn, seconds = 60) {
  const fnRef = useRef(fn);
  fnRef.current = fn;
  useEffect(() => {
    const t = setInterval(() => { if (!document.hidden) fnRef.current(); }, seconds * 1000);
    return () => clearInterval(t);
  }, [seconds]);
}
