/* =============================================================================
 * FILE    : src/context/InlinePanelContext.jsx
 * PURPOSE : Lets Modal / FormModal render cleanly inline above the data table
 *           (modern software UX) instead of opening blocking popup overlays.
 * ========================================================================== */
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

const InlinePanelContext = createContext(null);

export function InlinePanelProvider({ children }) {
  const [tableSlot, setTableSlot] = useState(null);
  const [pageSlot, setPageSlot] = useState(null);
  const registerCount = useRef(0);

  const registerTableSlot = useCallback((el) => {
    if (el) {
      registerCount.current += 1;
      setTableSlot(el);
    } else {
      registerCount.current = Math.max(0, registerCount.current - 1);
      if (registerCount.current === 0) setTableSlot(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      slot: tableSlot || pageSlot,
      registerTableSlot,
      setPageSlot,
    }),
    [tableSlot, pageSlot, registerTableSlot],
  );

  return <InlinePanelContext.Provider value={value}>{children}</InlinePanelContext.Provider>;
}

export const useInlinePanel = () => useContext(InlinePanelContext);
