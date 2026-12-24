/* =============================================================================
 * FILE    : src/components/forms/AjaxSelect.jsx
 * PURPOSE : TYPE-TO-SEARCH picker for large lists (items ...). React version of
 *           zentro_select_ajax (jQuery UI autocomplete): the server is asked as the user
 *           types (250 ms delay) and answers [{ k, v, s }] (value, label, small text).
 *           Typing text that is not picked from the list = no value, and a required
 *           picker reports "Please pick a value from the list".
 *
 *   <AjaxSelect name="itemid" value={{ id: 5, label: "SP-001 - Bearing" }}
 *               onChange={(v) => ...  v = { id, label } | null}
 *               fetchOptions={(q) => itemService.lookup(q).then((r) => r.data)} required />
 * ========================================================================== */
import { useEffect, useRef, useState } from "react";
import { useDismiss } from "../../hooks/useDismiss.js";

export default function AjaxSelect({
  name, value, onChange, fetchOptions, required = false, disabled = false,
  placeholder = "Type to search...", minChars = 1, size = "sm", autoFocus = false, inputRef,
}) {
  const [text, setText] = useState(value?.label || "");
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [active, setActive] = useState(-1);
  const wrapRef = useRef(null);
  const ownInput = useRef(null);
  const input = inputRef || ownInput;
  const timer = useRef(null);
  const seq = useRef(0);
  useDismiss(open, wrapRef, () => setOpen(false));

  /* value changed from outside (edit form loaded, form reset) */
  useEffect(() => { setText(value?.label || ""); input.current?.setCustomValidity(""); }, [value?.id, value?.label, input]);

  const load = (term) => {
    clearTimeout(timer.current);
    if (term.length && term.length < minChars) { setItems([]); return; }
    timer.current = setTimeout(async () => {
      const my = ++seq.current;
      try {
        const rows = await fetchOptions(term);
        if (my !== seq.current) return;
        setItems(rows || []); setActive(-1); setOpen(true);
      } catch { if (my === seq.current) { setItems([]); setOpen(true); } }
    }, 250);
  };

  const choose = (r) => {
    setText(r.v); setOpen(false); input.current?.setCustomValidity("");
    onChange?.({ id: r.k, label: r.v, sub: r.s || "" });
  };

  const onInput = (e) => {
    const t = e.target.value;
    setText(t);
    if (t === (value?.label || "")) return;
    const had = value && value.id !== "" && value.id !== null && value.id !== undefined;
    e.target.setCustomValidity(t === "" ? "" : "Please pick a value from the list");
    if (had) onChange?.(null);
    load(t);
  };

  const onKey = (e) => {
    if (!open) { if (e.key === "ArrowDown") { load(text === (value?.label || "") ? "" : text); } return; }
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, items.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter") { if (items[active]) { e.preventDefault(); choose(items[active]); } }
    else if (e.key === "Escape") setOpen(false);
  };

  return (
    <div ref={wrapRef} className="position-relative flex-grow-1" style={{ minWidth: 0, flex: "1 1 auto", width: "1%" }}>
      <input
        ref={input} type="search" name={name ? `${name}_text` : undefined}
        className={`form-control zentro-ajax-text ${size === "sm" ? "form-control-sm" : ""}`}
        style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }}
        autoComplete="off" spellCheck={false} placeholder={placeholder} aria-label={placeholder}
        value={text} required={required} disabled={disabled} autoFocus={autoFocus}
        onChange={onInput} onKeyDown={onKey}
        onFocus={() => { if (!open) load(text === (value?.label || "") ? "" : text); }}
        onClick={() => { if (!open) load(text === (value?.label || "") ? "" : text); }}
      />
      {name && <input type="hidden" name={name} value={value?.id ?? ""} />}
      {open && (
        <ul className="ui-menu ui-widget ui-widget-content ui-autocomplete ui-front" role="listbox"
          style={{ position: "absolute", top: "100%", left: 0, right: 0, display: "block", listStyle: "none", margin: 0 }}>
          {items.length ? items.map((r, i) => (
            <li key={String(r.k)} className="ui-menu-item" role="option" aria-selected={i === active}>
              <div className={`ui-menu-item-wrapper ${i === active ? "ui-state-active" : ""}`}
                onMouseEnter={() => setActive(i)} onMouseDown={(e) => { e.preventDefault(); choose(r); }}>
                {r.v}{r.s ? <small className="text-muted ms-2">{r.s}</small> : null}
              </div>
            </li>
          )) : <li className="ui-menu-item ui-state-disabled"><div>No match found</div></li>}
        </ul>
      )}
    </div>
  );
}
