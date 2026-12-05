/* =============================================================================
 * FILE    : src/components/modals/Modal.jsx
 * PURPOSE : Bootstrap 5 modal driven by React state (no Bootstrap JS / jQuery).
 *           Same markup as the liri_form modal (#create_lbs5_form_modal), so
 *           style.css section 11 applies. Escape / backdrop click close it.
 *
 *   <Modal show={open} onClose={() => setOpen(false)} title="Edit Item" dialogClass="modal-md modal-fullscreen-sm-down">
 *     ...body...
 *   </Modal>
 * ========================================================================== */
import { useEffect } from "react";
import { createPortal } from "react-dom";

export default function Modal({ show, onClose, title, dialogClass = "", contentClass = "", children, footer = null, closeOnBackdrop = true, scrollable = false }) {
  useEffect(() => {
    if (!show) return undefined;
    document.body.classList.add("modal-open");
    const onKey = (e) => { if (e.key === "Escape") onClose?.(); };
    document.addEventListener("keydown", onKey);
    return () => { document.body.classList.remove("modal-open"); document.removeEventListener("keydown", onKey); };
  }, [show, onClose]);

  if (!show) return null;
  return createPortal(
    <>
      <div className="modal fade show" tabIndex={-1} role="dialog" aria-modal="true" style={{ display: "block" }}
        onMouseDown={(e) => { if (closeOnBackdrop && e.target === e.currentTarget) onClose?.(); }}>
        <div className={`modal-dialog ${scrollable ? "modal-dialog-scrollable" : ""} ${dialogClass}`}>
          <div className={`modal-content ${contentClass}`}>
            <div className="modal-header py-3">
              <div className="fw-bold h6 text-center pt-1 pb-0 my-0 flex-grow-1">{title}</div>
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
