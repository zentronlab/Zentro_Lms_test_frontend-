/* =============================================================================
 * FILE    : src/components/forms/SearchPanel.jsx
 * PURPOSE : The layout of every list page:
 *     [ filter toolbar  (.lbs5_search_form_outer.ui-toolbar) ]
 *     [ result card     (.lbs5_search_result_outer.ui-results) ]   or a detail view in its place
 *   Look: src/assets/css/ui.css ("TOOLBAR").
 *
 *   <SearchPanel formId={11} filters={<>...<FilterField/>...<SearchButtons/></>}>
 *     <ResultBox loading={q.loading} error={q.error}> <DataTable .../> </ResultBox>
 *   </SearchPanel>
 * ========================================================================== */
import { useEffect, useState } from "react";
import { ITEMS_PER_PAGE_OPTIONS } from "../../config/appConfig.js";
import { useInlinePanel } from "../../context/InlinePanelContext.jsx";
import SelectPicker from "./SelectPicker.jsx";

export function SearchPanel({ formId, filters, children, detail = null, onBack }) {
  const hide = detail ? " d-none" : "";
  const inline = useInlinePanel();
  return (
    <div className="row">
      <div className="col-12 px-2" id={`search_form_div_${formId}`}>
        <div className="container-fluid px-2 mx-0" data-searchlbs5formid={formId}>
          <div className="row">
            <div className={`lbs5_search_form_outer ui-toolbar col-12 d-print-none${hide}`}>
              <form className="row g-2 align-items-end" onSubmit={(e) => e.preventDefault()} noValidate>{filters}</form>
            </div>
            <div ref={inline?.registerTableSlot} className={`col-12 px-0 ds-table-inline-slot d-print-none${hide}`} />
            <div className={`lbs5_search_result_outer ui-results col-12${hide}`}>
              {children}
            </div>
            {detail && (
              <div className="lbs5_search_result_item_outer col-12 p-0 mb-2 px-1">
                <div className="lbs5_search_result_item_back_btn col-12 p-0">
                  <button type="button" className="ui-tool-btn mb-2 mt-1" onClick={onBack}><i className="fas fa-arrow-left" /> Back To List</button>
                </div>
                <div className="lbs5_search_result_item_inner col-12 py-0 px-4">{detail}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* one filter: small label above the control */
export function FilterField({ label, children, className = "col-12 col-sm-6 col-md-4 col-xl-3" }) {
  return (
    <div className={`${className} ui-filter`}>
      <label className="ui-filter-label">{label}</label>
      {children}
    </div>
  );
}

/* text search box: searches when the text is committed (Enter / leaving the box /
   clearing it with the x) - the old onchange="lbs5_search(..)" */
export function SearchInput({ value, onSearch, placeholder = "Search..", name = "search" }) {
  const [text, setText] = useState(value ?? "");
  useEffect(() => { setText(value ?? ""); }, [value]);
  const commit = (v) => { if (v !== (value ?? "")) onSearch(v); };
  return (
    <div className="ui-search-input">
      <i className="fas fa-magnifying-glass" />
      <input type="search" name={name} placeholder={placeholder} className="form-control form-control-sm" value={text}
        onChange={(e) => { setText(e.target.value); if (e.target.value === "" && (value ?? "") !== "") onSearch(""); }}
        onBlur={(e) => commit(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); commit(e.currentTarget.value); } }} />
    </div>
  );
}

/* "Per Page" select (functions.getitem_per_page_list) */
export function PerPageSelect({ value, onChange }) {
  return (
    <SelectPicker name="items_per_page" className="form-select form-select-sm" value={String(value)}
      onChange={(v) => onChange(Number(v))}
      options={ITEMS_PER_PAGE_OPTIONS.map((n) => ({ value: String(n), label: String(n) }))} />
  );
}

/* toolbar buttons: [Refresh] [Reset] [Print] ............ [extra] [+ Add] */
export function SearchButtons({ addLabel, onAdd, onRefresh, onReset, extra = null, print = true }) {
  return (
    <div className="col-12 ui-search-actions">
      <div className="ui-search-actions-left">
        {onRefresh && (
          <button type="button" className="ui-tool-btn" title="Search again" onClick={onRefresh}>
            <i className="fas fa-rotate-right" /><span className="d-none d-sm-inline">Refresh</span>
          </button>
        )}
        {onReset && (
          <button type="button" className="ui-tool-btn" title="Clear all filters" onClick={onReset}>
            <i className="fas fa-filter-circle-xmark" /><span className="d-none d-sm-inline">Reset</span>
          </button>
        )}
        {print && (
          <button type="button" className="ui-tool-btn" title="Print" onClick={() => window.print()}>
            <i className="fas fa-print" /><span className="d-none d-sm-inline">Print</span>
          </button>
        )}
      </div>
      <div className="ui-search-actions-right">
        {extra}
        {onAdd && (
          <button type="button" className="btn btn-primary ui-add-btn" onClick={onAdd}>
            <i className="fas fa-plus" /><span>{addLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
}

/* loading / error / content for the result box */
export function ResultBox({ loading, error, children, keepContent = false }) {
  if (error) return <ErrorCard message={error} />;
  if (loading && !keepContent) return <TableSkeleton />;
  return <>{children}</>;
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="ui-skeleton" aria-label="Loading">
      <div className="ui-skel-line w-25 mb-3" />
      {Array.from({ length: rows }).map((_, i) => (
        <div className="ui-skel-row" key={i}><span className="ui-skel-dot" /><div className="ui-skel-line" /><div className="ui-skel-line short" /></div>
      ))}
    </div>
  );
}

export function ErrorCard({ message }) {
  return (
    <div className="ui-error-card">
      <span className="ui-error-icon"><i className="fas fa-triangle-exclamation" /></span>
      <div><div className="fw-semibold">Something went wrong</div><div className="small">{message}</div></div>
    </div>
  );
}
