/* =============================================================================
 * FILE    : src/components/modals/Modal.jsx
 * PURPOSE : Renders Add/Edit/Delete/Manage panels INLINE above the table by
 *           default (modern software UX — no blocking popup modals).
 *           Pass `popup` only for true command-palette overlays (e.g. Ctrl+K).
 * ========================================================================== */
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useInlinePanel } from "../../context/InlinePanelContext.jsx";

export default function Modal({
  show,
  onClose,
  title,
  dialogClass = "",
  contentClass = "",
  children,
  footer = null,
  closeOnBackdrop = true,
  scrollable = false,
  popup = false,
}) {
  const inline = useInlinePanel();
  const panelRef = useRef(null);
  const useInline = !popup && Boolean(inline?.slot);

  useEffect(() => {
    if (!show) return undefined;
    if (!useInline) document.body.classList.add("modal-open");
    const onKey = (e) => { if (e.key === "Escape") onClose?.(); };
    document.addEventListener("keydown", onKey);
    return () => {
      if (!useInline) document.body.classList.remove("modal-open");
      document.removeEventListener("keydown", onKey);
    };
  }, [show, onClose, useInline]);

  useEffect(() => {
    if (show && useInline && panelRef.current) {
      panelRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [show, useInline]);

  if (!show) return null;

  /* Modern inline panel above the table (no dimmed overlay / no popup modal) */
  if (useInline) {
    return createPortal(
      <section
        ref={panelRef}
        className={`ds-inline-panel ${contentClass}`}
        role="region"
        aria-label={typeof title === "string" ? title : "Form panel"}
      >
        <div className="ds-inline-panel-head">
          <div className="ds-inline-panel-title">{title}</div>
          <button
            type="button"
            className="ds-inline-panel-close"
            aria-label="Close panel"
            title="Close (Esc)"
            onClick={onClose}
          >
            <X size={16} strokeWidth={2} />
          </button>
        </div>
        <div className="ds-inline-panel-body">{children}</div>
        {footer && <div className="ds-inline-panel-foot">{footer}</div>}
      </section>,
      inline.slot,
    );
  }

  /* Overlay dialog (used only for Ctrl+K Quick Navigation palette) */
  return createPortal(
    <>
      <div
        className="modal fade show"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        style={{ display: "block" }}
        onMouseDown={(e) => { if (closeOnBackdrop && e.target === e.currentTarget) onClose?.(); }}
      >
        <div className={`modal-dialog ${scrollable ? "modal-dialog-scrollable" : ""} ${dialogClass}`}>
          <div className={`modal-content ${contentClass}`}>
            <div className="modal-header py-3">
              <h6 className="modal-title fw-semibold mb-0 flex-grow-1">{title}</h6>
              <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
            </div>
            <div className="modal-body p-3">{children}</div>
            {footer && <div className="modal-footer border-0 border-top">{footer}</div>}
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" />
    </>,
    document.body,
  );
}
