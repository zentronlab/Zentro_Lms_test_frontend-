/* =============================================================================
 * FILE    : src/components/tables/tableUtils.js
 * PURPOSE : Helpers of DataTable (ported from zentro_table_2.js):
 *   sortKey()       numbers ("1,234.50", "5 NOS"), dd/mm/yyyy [hh:mm] dates, text; empty last
 *   compareKeys()
 *   exportTableToExcel(tableEl, filename) - ExcelJS export: title + sub-title rows merged
 *       across the table, borders, alignment from text-center / text-end, bold headers,
 *       numbers as numbers, merged cells; print-hidden / hidden columns left out.
 * ========================================================================== */
export const SLNO_HEADER = /^(sl\.?\s*no\.?|s\.?\s*no\.?|sr\.?\s*no\.?|sl|#)$/i;

export const sortKey = (text) => {
  const t = String(text ?? "").replace(/ /g, " ").trim();
  if (t === "") return { empty: true, type: "s", s: "" };
  const d = t.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})(?:\s+(\d{1,2}):(\d{2}))?/);
  if (d) return { empty: false, type: "d", v: Number(d[3]) * 1e8 + Number(d[2]) * 1e6 + Number(d[1]) * 1e4 + Number(d[4] || 0) * 100 + Number(d[5] || 0), s: t };
  const n = t.replace(/,/g, "").match(/^[-+]?\d*\.?\d+(e[-+]?\d+)?/i);
  if (n && n[0] !== "") return { empty: false, type: "n", v: parseFloat(n[0]), s: t };
  return { empty: false, type: "s", s: t.toLowerCase() };
};

export const compareKeys = (a, b) => {
  if (a.empty !== b.empty) return a.empty ? 1 : -1;
  if (a.type === b.type && a.type !== "s") return a.v - b.v;
  return String(a.s).localeCompare(String(b.s), undefined, { numeric: true, sensitivity: "base" });
};

/* plain text of a React-rendered cell value (string / number / anything else -> "") */
export const plain = (v) => (typeof v === "string" || typeof v === "number" ? String(v) : "");

export async function exportTableToExcel(elt, filename = "ExportAsXLSX") {
  if (!elt) return;
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Report");
  const skipMap = {};
  let r = 1;
  const visibleCell = (c) => !c.classList.contains("d-print-none") && !c.classList.contains("zentro-col-hidden");

  let ncols = 0;
  elt.querySelectorAll("tr").forEach((row) => {
    let n = 0;
    row.querySelectorAll("th, td").forEach((c) => { if (visibleCell(c)) n += parseInt(c.getAttribute("colspan") || 1, 10); });
    if (n > ncols) ncols = n;
  });
  ncols = Math.max(ncols, 1);
  [[elt.getAttribute("data-export-title") || "", 14], [elt.getAttribute("data-export-subtitle") || "", 10]].forEach(([text, size]) => {
    if (!text) return;
    const c = ws.getCell(r, 1);
    c.value = text;
    c.font = { bold: size > 10, size };
    c.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
    if (ncols > 1) ws.mergeCells(r, 1, r, ncols);
    ws.getRow(r).height = size > 10 ? 22 : 16;
    r++;
  });
  if (r > 1) r++;

  elt.querySelectorAll("tr").forEach((row) => {
    if (row.classList.contains("d-print-none") && !row.closest("thead")) return;
    let c = 1;
    row.querySelectorAll("th, td").forEach((cell) => {
      if (!visibleCell(cell)) return;
      while (skipMap[r] && skipMap[r][c]) c++;
      const cs = parseInt(cell.getAttribute("colspan") || 1, 10);
      const rs = parseInt(cell.getAttribute("rowspan") || 1, 10);
      const val = cell.innerText.trim();
      const ec = ws.getCell(r, c);
      const isHead = cell.tagName === "TH" || !!cell.closest("thead:first-of-type");
      ec.value = !isHead && val !== "" && !isNaN(val.replace(/,/g, "")) && !/^0\d+/.test(val) ? Number(val.replace(/,/g, "")) : val;
      ec.border = { top: { style: "thin" }, left: { style: "thin" }, bottom: { style: "thin" }, right: { style: "thin" } };
      ec.alignment = { vertical: "middle", horizontal: cell.classList.contains("text-center") ? "center" : cell.classList.contains("text-end") ? "right" : "left", wrapText: true };
      if (cell.classList.contains("fw-bold") || isHead) ec.font = { bold: true };
      if (cs === 1) ws.getColumn(c).width = Math.min(Math.max((cell.getBoundingClientRect().width || 75) / 7.5, 5), 50);
      if (rs === 1) {
        const h = (cell.getBoundingClientRect().height || 20) * 0.75;
        ws.getRow(r).height = Math.min(Math.max(ws.getRow(r).height || 0, h), 400);
      }
      if (cs > 1 || rs > 1) {
        ws.mergeCells(r, c, r + rs - 1, c + cs - 1);
        for (let i = 0; i < rs; i++) for (let j = 0; j < cs; j++) if (i || j) (skipMap[r + i] = skipMap[r + i] || {})[c + j] = true;
      }
      c += cs;
    });
    r++;
  });

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `${filename}.xlsx`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
