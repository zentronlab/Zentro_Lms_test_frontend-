/* =============================================================================
 * FILE    : src/components/forms/SelectPicker.jsx
 * PURPOSE : React version of bootstrap-select (every <select> of the monolith got one):
 *           live search box, max 8 rows visible, single or multiple, "N items selected"
 *           when more than 2 are chosen. Renders the same markup / classes as
 *           bootstrap-select so style.css themes it unchanged. A hidden native <select>
 *           carries `name` / `required` so HTML5 form validation still works.
 *
 *   <SelectPicker name="status" value={v} onChange={setV}
 *                 options={[{ value: "", label: "-- ALL --" }, { value: "Active", label: "Active" }]} />
 *   <SelectPicker multiple value={[1,2]} onChange={setIds} options={...} title="-- Select --" />
 * ========================================================================== */
import { useMemo, useRef, useState, useId } from "react";
import { useDismiss } from "../../hooks/useDismiss.js";

const norm = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function SelectPicker({
  name, value, onChange, options = [], multiple = false, required = false, disabled = false,
  title = "-- Select --", className = "", size = "sm", liveSearch = true, buttonClass = "", id,
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [hover, setHover] = useState(-1);
  const wrapRef = useRef(null);
  const searchRef = useRef(null);
  const autoId = useId();
  useDismiss(open, wrapRef, () => setOpen(false));

  const selected = useMemo(() => (multiple ? (Array.isArray(value) ? value : []).map(String) : [String(value ?? "")]), [value, multiple]);
  const list = useMemo(() => options.filter((o) => !q || norm(o.label).includes(norm(q))), [options, q]);

  const chosen = options.filter((o) => selected.includes(String(o.value)) && (multiple || String(o.value) !== "" || o.label));
  let text = title, placeholder = true;
  if (multiple) {
    if (chosen.length > 2) { text = `${chosen.length} items selected`; placeholder = false; }
    else if (chosen.length) { text = chosen.map((o) => o.label).join(", "); placeholder = false; }
  } else {
    const o = options.find((x) => String(x.value) === selected[0]);
    if (o) { text = o.label; placeholder = String(o.value) === "" && !o.label; }
  }

  const toggleOpen = () => {
    if (disabled) return;
    setOpen((o) => !o); setQ(""); setHover(-1);
    setTimeout(() => searchRef.current?.focus(), 0);
  };
  const pick = (o) => {
    if (multiple) {
      const v = String(o.value);
      const next = selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v];
      onChange?.(next.map((x) => (options.find((op) => String(op.value) === x)?.value ?? x)));
    } else {
      onChange?.(o.value);
      setOpen(false);
    }
  };
  const onKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setHover((h) => Math.min(h + 1, list.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setHover((h) => Math.max(h - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); if (list[hover]) pick(list[hover]); else if (list.length === 1) pick(list[0]); }
    else if (e.key === "Tab") setOpen(false);
  };

  return (
    <div ref={wrapRef} className={`dropdown bootstrap-select ${multiple ? "show-tick" : ""} ${className} ${open ? "show" : ""}`} onKeyDown={open ? onKey : undefined}>
      <select
        id={id || autoId} name={name} multiple={multiple} required={required} disabled={disabled}
        value={multiple ? selected : selected[0]} onChange={() => {}} tabIndex={-1} aria-hidden="true"
        style={{ position: "absolute", bottom: 0, left: "50%", width: 1, height: 1, opacity: 0, pointerEvents: "none", border: 0, padding: 0 }}
      >
        {!multiple && !options.some((o) => String(o.value) === "") && <option value="" />}
        {options.map((o) => <option key={String(o.value)} value={o.value}>{o.label}</option>)}
      </select>
      <button
        type="button" className={`btn dropdown-toggle btn-${size} ${placeholder ? "bs-placeholder" : ""} ${buttonClass}`}
        aria-expanded={open} disabled={disabled} title={text} onClick={toggleOpen}
        onKeyDown={(e) => { if (!open && (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ")) { e.preventDefault(); toggleOpen(); } }}
      >
        <div className="filter-option"><div className="filter-option-inner"><div className="filter-option-inner-inner">{text}</div></div></div>
      </button>
      {open && (
        <div className="dropdown-menu show" style={{ maxHeight: 360, overflow: "hidden", minWidth: "100%", position: "absolute", inset: "100% auto auto 0", margin: 0, zIndex: 1070 }}>
          {liveSearch && (
            <div className="bs-searchbox">
              <input ref={searchRef} type="search" className="form-control" autoComplete="off" aria-label="Search"
                value={q} onChange={(e) => { setQ(e.target.value); setHover(0); }} />
            </div>
          )}
          <div className="inner show" role="listbox" style={{ maxHeight: 8 * 34, overflowY: "auto" }}>
            <ul className="dropdown-menu inner show" style={{ position: "static", display: "block", border: 0, boxShadow: "none", margin: 0, padding: 0, float: "none", minWidth: 0 }}>
              {list.map((o, i) => {
                const on = selected.includes(String(o.value));
                return (
                  <li key={String(o.value)} className={on ? "selected active" : ""}>
                    <a role="option" aria-selected={on} className={`dropdown-item ${on ? "active selected" : ""} ${hover === i ? "hover" : ""}`}
                      style={hover === i && !on ? { background: "var(--app-primary-soft)" } : undefined}
                      onMouseEnter={() => setHover(i)} onClick={() => pick(o)}>
                      {multiple && <i className={`fas ${on ? "fa-square-check" : "fa-square"} me-2`} style={{ opacity: on ? 1 : 0.35 }} />}
                      <span className="text">{o.label}</span>
                    </a>
                  </li>
                );
              })}
              {!list.length && <li className="no-results px-3 py-2 small text-muted">No results matched "{q}"</li>}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
