/* =============================================================================
 * FILE    : src/components/tables/DataTable.jsx
 * PURPOSE : React version of zentro_table (create_bs_table type 2 / 3). Same markup and
 *           classes, so style.css sections 8 + 22 apply unchanged.
 *
 *   Header     : [title / sub-title]  ....  [Filter rows | Columns | Excel | Refresh]
 *   Footer     : ["Showing 21-40 of 114"]  ....  [Page x of n | < | >]   (when `pagination` given)
 *   Look       : modern card table (src/assets/css/ui.css "TABLES"); print keeps borders
 *   Sorting    : click a header (asc / desc); the Sl No column keeps 1, 2, 3 ...
 *   Quick filter: filters the rows on screen (auto when 6+ rows; quickSearch true/false)
 *   Columns    : show / hide / move columns, saved in cookie zentro_cols_<key> (o:0.2.1|h:4)
 *   Totals     : type 3 - columns with `sum: true` get a SUM row of the visible rows
 *   Excel      : "Download as excel" (ExcelJS) - title + sub-title rows, visible rows only
 *   Print      : columns with noPrint (Action) are left out of print and Excel
 *
 *   <DataTable
 *     title="Item Categories" rows={q.rows} pagination={q.pagination}
 *     onPage={(p) => q.search(p)} download columnsKey="item-categories"
 *     columns={[
 *       { key: "slno", label: "Sl No", slno: true, thClass: "text-center w-60p", tdClass: "text-center" },
 *       { key: "code", label: "Code", thClass: "text-center", tdClass: "text-center fw-semibold" },
 *       { key: "qty",  label: "Qty", tdClass: "text-end", sum: true, render: (r) => num(r.qty, 2) },
 *       { key: "act",  label: "Action", noPrint: true, render: (r) => <i .../> },
 *     ]} />
 * ========================================================================== */
import { useEffect, useMemo, useRef, useState } from "react";
import SelectPicker from "../forms/SelectPicker.jsx";
import { useDismiss } from "../../hooks/useDismiss.js";
import { cookieGet, cookieSet } from "../../utils/storage.js";
import { sortKey, compareKeys, plain, exportTableToExcel } from "./tableUtils.js";

const nf = (n) => Number(n).toLocaleString("en-IN");
const round2 = (n) => Math.round(n * 100) / 100;

export default function DataTable({
  columns, rows = [], rowKey = (r, i) => r.id ?? i, rowClass,
  title = "", subtitle = null, exportSubtitle,
  titleClass = "h5 fw-bold col-12 text-center mt-2 mb-0", subtitleClass = "small text-muted text-center mb-1",
  pagination = null, onPage, onRefresh, titleInPager = true,
  download = false, filename,
  tableClass = "align-middle table-hover mb-0",
  headClass = "align-middle",
  columnsKey, columnsChooser = true, quickSearch, sortable = true, sticky = false,
  wrap = true, emptyText = "No records found", footer = null, id,
  pinnedRows = [],     // rows always shown first, never sorted / filtered (e.g. ledger "Opening balance")
}) {
  const tableRef = useRef(null);
  const [sort, setSort] = useState({ col: null, dir: null });
  const [qs, setQs] = useState("");
  const n = columns.length;
  const defaultOrder = useMemo(() => columns.map((_, i) => i), [columns]);
  const cookieName = useMemo(() => "zentro_cols_" + String(columnsKey || `${window.location.pathname}_${id || "table"}`).replace(/[^A-Za-z0-9_-]/g, "_"), [columnsKey, id]);

  /* saved column layout (ignored when the column count changed) */
  const [layout, setLayout] = useState(() => {
    const saved = cookieGet(cookieName);
    if (saved) {
      const parts = {};
      saved.split("|").forEach((p) => { const [k, v] = p.split(":"); parts[k] = (v || "").split(".").filter((x) => x !== "").map(Number); });
      const o = parts.o || [];
      if (o.length === n && [...o].sort((a, b) => a - b).every((v, i) => v === i)) return { order: o, hidden: parts.h || [] };
    }
    return { order: defaultOrder, hidden: [] };
  });
  const saveLayout = (next) => {
    setLayout(next);
    const isDefault = next.hidden.length === 0 && next.order.every((v, i) => v === i);
    cookieSet(cookieName, isDefault ? "" : `o:${next.order.join(".")}|h:${next.hidden.join(".")}`);
  };
  useEffect(() => { setSort({ col: null, dir: null }); }, [rows]);

  const offset = pagination ? (pagination.page - 1) * pagination.limit : 0;
  const slnoCol = columns.findIndex((c) => c.slno);

  /* text of each cell (quick filter, sort, totals) */
  const cellText = (c, r, i) => {
    if (c.text) return String(c.text(r) ?? "");
    if (c.slno) return String(offset + i + 1);
    if (c.render) { const v = plain(c.render(r, i)); if (v !== "") return v; }
    return plain(r[c.key]);
  };

  const view = useMemo(() => {
    let list = rows.map((r, i) => ({ r, i }));
    const words = qs.toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length) {
      list = list.filter(({ r, i }) => {
        const hay = columns.map((c) => cellText(c, r, i)).join(" ").toLowerCase();
        return words.every((w) => hay.includes(w));
      });
    }
    if (sort.col !== null) {
      const c = columns[sort.col];
      const sign = sort.dir === "asc" ? 1 : -1;
      list = list.map((x) => ({ ...x, k: sortKey(c.sortValue ? c.sortValue(x.r) : cellText(c, x.r, x.i)) }))
        .sort((a, b) => { const d = compareKeys(a.k, b.k); return d !== 0 ? sign * d : a.i - b.i; });
    }
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, qs, sort, columns, offset]);

  const sumCols = columns.map((c, i) => (c.sum ? i : -1)).filter((i) => i >= 0);
  const sums = useMemo(() => {
    const out = {};
    sumCols.forEach((ci) => {
      const c = columns[ci];
      out[ci] = round2(view.reduce((s, { r, i }) => {
        const v = c.sumValue ? Number(c.sumValue(r)) : parseFloat(cellText(c, r, i).replace(/,/g, ""));
        return s + (Number.isFinite(v) ? v : 0);
      }, 0));
    });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, columns]);

  const canSort = (c) => sortable && !c.slno && !c.noPrint && !/^actions?$/i.test(String(c.label)) && c.label !== "" && c.sortable !== false;
  const clickSort = (ci) => setSort((s) => ({ col: ci, dir: s.col === ci && s.dir === "asc" ? "desc" : "asc" }));

  const showQs = quickSearch === true || (quickSearch !== false && rows.length >= 6);
  const range = pagination
    ? (pagination.total ? <>Showing <b>{nf(offset + 1)}&ndash;{nf(Math.min(pagination.page * pagination.limit, pagination.total))}</b> of <b>{nf(pagination.total)}</b></> : "No records found")
    : null;
  const subNode = range ? <>{range}{subtitle ? <> &nbsp;|&nbsp; {subtitle}</> : null}</> : subtitle;
  const subText = (range ? (pagination.total ? `Showing ${nf(offset + 1)}–${nf(Math.min(pagination.page * pagination.limit, pagination.total))} of ${nf(pagination.total)}` : "No records found") : "")
    + (exportSubtitle ? (range ? " | " : "") + exportSubtitle : "");

  /* a saved layout for a different column count (columns changed) falls back to the default */
  const order = layout.order.length === n && layout.order.every((ci) => columns[ci]) ? layout.order : defaultOrder;
  const ordered = order.map((ci) => ({ c: columns[ci], ci }));
  const hiddenCls = (ci) => (layout.hidden.includes(ci) ? " zentro-col-hidden" : "");
  const printCls = (c) => (c.noPrint ? " d-print-none" : "");
  const tdCls = (c, r) => (typeof c.tdClass === "function" ? c.tdClass(r) : c.tdClass || "");

  const pages = pagination?.totalPages || 0;
  const pageOptions = useMemo(() => {
    if (!pagination) return [];
    const cur = pagination.page;
    let from = 1, to = pages;
    if (pages > 100) { from = Math.max(1, (Math.round(cur / 50) - 1) * 50 - 50); to = Math.min(pages, (Math.round(cur / 50) + 1) * 50 + 50); }
    const out = [];
    for (let i = from; i <= to; i++) out.push({ value: String(i), label: `Page ${i} of ${pages}` });
    if (!out.length) out.push({ value: "1", label: "Page 1 of 1" });
    return out;
  }, [pagination, pages]);

  const exportXls = () => exportTableToExcel(tableRef.current, filename || title || "export_report");
  const refresh = pagination ? () => (onRefresh ? onRefresh() : onPage?.(pagination.page)) : onRefresh;
  const titleSub = pagination ? subtitle : subNode;
  const hasHead = title || titleSub || showQs || columnsChooser || download || refresh;

  /* header: [title / sub-title]  ............  [filter rows] [columns] [excel] [refresh] */
  const head = hasHead && (
    <div className={`zentro-table-bar ui-table-head ${title ? "has-title" : ""}`}>
      {(title || titleSub) && (
        <div className="zentro-table-bar-title ui-table-title-wrap">
          {title && <div className="zentro-table-title ui-table-title">{title}</div>}
          {titleSub && <div className="zentro-table-subtitle ui-table-sub">{titleSub}</div>}
        </div>
      )}
      <div className="zentro-table-bar-right ui-table-tools d-print-none">
        {showQs && (
          <div className="zentro-table-qs">
            <i className="fas fa-magnifying-glass" />
            <input type="search" className="zentro-qs-input" placeholder="Filter rows..." aria-label="Filter rows" autoComplete="off"
              value={qs} onChange={(e) => setQs(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape") setQs(""); }} />
            <span className="zentro-qs-count">{qs.trim() ? `${view.length} / ${rows.length}` : ""}</span>
          </div>
        )}
        {columnsChooser && <ColumnsChooser columns={columns} layout={layout} onChange={saveLayout} defaultOrder={defaultOrder} />}
        {download && (
          <button type="button" className="ui-tool-btn" title="Download as Excel" onClick={exportXls}>
            <i className="fas fa-file-excel" /><span className="d-none d-lg-inline">Excel</span>
          </button>
        )}
        {refresh && (
          <button type="button" className="ui-tool-btn" title="Refresh" onClick={refresh}><i className="fas fa-rotate-right" /></button>
        )}
      </div>
    </div>
  );

  /* footer: "Showing 1-20 of 114"  ............  [page x of n] [<] [>] */
  const foot = pagination && (
    <div className="ui-table-foot">
      <div className="ui-table-range">{range}</div>
      {pages > 1 && (
        <div className="ui-pager d-print-none">
          <SelectPicker className="zentro-page-select" buttonClass="btn-outline-secondary" value={String(pagination.page)}
            options={pageOptions} onChange={(v) => onPage?.(Number(v))} />
          <button type="button" className="ui-tool-btn" title="Previous page" disabled={pagination.page <= 1} onClick={() => onPage?.(pagination.page - 1)}>
            <i className="fas fa-chevron-left" />
          </button>
          <button type="button" className="ui-tool-btn" title="Next page" disabled={pagination.page >= pages} onClick={() => onPage?.(pagination.page + 1)}>
            <i className="fas fa-chevron-right" />
          </button>
        </div>
      )}
    </div>
  );

  const table = (
    <div className="ui-table-card">
      {head}
      <div className={`table-responsive ${sticky ? "zentro-sticky-wrap" : ""}`}>
        <table ref={tableRef} id={id} className={`table ui-table ${tableClass} ${sticky ? "zentro-sticky" : ""}`}
          data-export-title={title} data-export-subtitle={subText}>
          <thead>
            <tr className={`ui-thead ${headClass}`}>
              {ordered.map(({ c, ci }) => {
                const s = canSort(c);
                const dir = sort.col === ci ? sort.dir : null;
                return (
                  <td key={ci} className={`${c.thClass || ""}${printCls(c)}${hiddenCls(ci)}${s ? " zentro-sort-th" : ""}`}
                    onClick={s ? () => clickSort(ci) : undefined} data-sort-dir={dir || undefined}>
                    {c.label}
                    {s && <i className={`fas ${dir === "asc" ? "fa-sort-up" : dir === "desc" ? "fa-sort-down" : "fa-sort"} zentro-sort-icon ${dir ? "active" : ""}`} aria-hidden="true" />}
                  </td>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {pinnedRows.map((r, pi) => (
              <tr key={`pin-${pi}`} className={rowClass ? rowClass(r) : undefined}>
                {ordered.map(({ c, ci }) => (
                  <td key={ci} className={`${tdCls(c, r)}${printCls(c)}${hiddenCls(ci)}`} data-label={c.label || ""}>
                    {c.slno ? "" : c.render ? c.render(r, -1) : r[c.key]}
                  </td>
                ))}
              </tr>
            ))}
            {view.map(({ r, i }, pos) => (
              <tr key={rowKey(r, i)} className={rowClass ? rowClass(r) : undefined}>
                {ordered.map(({ c, ci }) => (
                  <td key={ci} className={`${tdCls(c, r)}${printCls(c)}${hiddenCls(ci)}`} data-label={c.label || ""}>
                    {c.slno ? <span className="ui-slno">{offset + pos + 1}</span> : c.render ? c.render(r, i) : r[c.key]}
                  </td>
                ))}
              </tr>
            ))}
            {!rows.length && !pinnedRows.length && (
              <tr className="ui-empty-row"><td colSpan={n}>
                <div className="ui-empty"><i className="fas fa-inbox" /><div>{emptyText}</div></div>
              </td></tr>
            )}
          </tbody>
          {sumCols.length > 0 && rows.length > 0 && (
            <thead>
              <tr className="zentro-total-sum">
                {ordered.map(({ c, ci }) => (
                  <td key={ci} className={`text-end${printCls(c)}${hiddenCls(ci)}`}>
                    {c.sum ? (c.formatSum ? c.formatSum(sums[ci]) : sums[ci]) : (ci === (slnoCol >= 0 ? slnoCol : 0) && c.totalLabel !== false ? (c.totalLabel || "") : "")}
                  </td>
                ))}
              </tr>
            </thead>
          )}
        </table>
      </div>
      {foot}
      {footer}
    </div>
  );

  if (!wrap) return table;
  return <div className="app-result-wrap ui-result-wrap">{table}</div>;
}

/* "Columns" button + panel: tick to show / hide, arrows to move, Reset, Done */
function ColumnsChooser({ columns, layout, onChange, defaultOrder }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useDismiss(open, ref, () => setOpen(false));
  const toggle = (ci) => {
    const hidden = layout.hidden.includes(ci) ? layout.hidden.filter((x) => x !== ci) : [...layout.hidden, ci];
    if (hidden.length >= columns.length) return;          // keep at least one column
    onChange({ ...layout, hidden });
  };
  const move = (pos, delta) => {
    const to = pos + delta;
    if (to < 0 || to >= layout.order.length) return;
    const order = [...layout.order];
    const [ci] = order.splice(pos, 1);
    order.splice(to, 0, ci);
    onChange({ ...layout, order });
  };
  const label = (c, ci) => (typeof c.label === "string" && c.label ? c.label : c.chooserLabel || `Column ${ci + 1}`);
  return (
    <div className="zentro-cols d-print-none" ref={ref}>
      <button type="button" className="btn btn-outline-secondary btn-sm zentro-cols-btn" title="Show / hide / move columns" onClick={() => setOpen((o) => !o)}>
        <i className="fas fa-table-columns" /><span className="d-none d-md-inline"> Columns</span>
      </button>
      {open && (
        <div className="zentro-cols-panel">
          <div className="zentro-cols-head">Columns</div>
          <div className="zentro-cols-list">
            {layout.order.map((ci, pos) => (
              <div className="zentro-cols-item" key={ci}>
                <label>
                  <input type="checkbox" className="form-check-input zentro-cols-chk" checked={!layout.hidden.includes(ci)} onChange={() => toggle(ci)} />
                  <span>{label(columns[ci], ci)}</span>
                </label>
                <span className="zentro-cols-move">
                  <button type="button" title="Move left" disabled={pos === 0} onClick={() => move(pos, -1)}><i className="fas fa-arrow-up" /></button>
                  <button type="button" title="Move right" disabled={pos === layout.order.length - 1} onClick={() => move(pos, 1)}><i className="fas fa-arrow-down" /></button>
                </span>
              </div>
            ))}
          </div>
          <div className="zentro-cols-foot">
            <button type="button" className="btn btn-sm btn-outline-danger zentro-cols-reset" onClick={() => onChange({ order: defaultOrder, hidden: [] })}><i className="fas fa-rotate-left" /> Reset</button>
            <button type="button" className="btn btn-sm btn-primary zentro-cols-close" onClick={() => setOpen(false)}>Done</button>
          </div>
        </div>
      )}
    </div>
  );
}
