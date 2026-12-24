/* =============================================================================
 * FILE    : src/utils/format.js  - number / date formatting (same output as the monolith)
 * ========================================================================== */

/* 1234567.5 -> "12,34,567.50" (en-IN grouping) - zentro_num / functions.number_format */
export const num = (v, decimals = 0) =>
  Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

/* "2026-12-03" -> "03/12/2026" (moment DD/MM/YYYY in the monolith) */
export const dmy = (iso) => {
  if (!iso) return "";
  const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/);
  if (!m) return String(iso);
  return `${m[3]}/${m[2]}/${m[1]}` + (m[4] ? ` ${m[4]}:${m[5]}` : "");
};

/* "Showing 21-40 of 114" (zentro_table range text) */
export const rangeText = (pagination) => {
  if (!pagination) return "";
  const { page, limit, total } = pagination;
  if (!total) return "No records found";
  const st = (page - 1) * limit + 1, en = Math.min(page * limit, total);
  return { st, en, total };
};

/* local today as yyyy-mm-dd */
export const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/* name -> "MA" avatar initials */
export const initials = (name) =>
  (name || "?").split(" ").map((w) => w.charAt(0)).join("").substring(0, 2).toUpperCase();
