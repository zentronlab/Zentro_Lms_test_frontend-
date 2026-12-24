/* =============================================================================
 * FILE    : src/components/tables/DetailTable.jsx
 * PURPOSE : zentro_table type 1 - two-column label / value table (profile, detail views).
 *   <DetailTable title="My Profile" rows={[{ label: "Name", value: user.name }, ...]} />
 * ========================================================================== */
export default function DetailTable({ title, titleClass = "h5 fw-bold col-12 text-center mt-2 mb-2", rows = [], tableClass = "table-sm table-bordered align-middle mb-0", labelClass = "w-p30" }) {
  return (
    <div className="container-fluid">
      <div className="row">
        {title && <div className={`col-12 p-0 ${titleClass}`}>{title}</div>}
        <div className="col-12 p-0">
          <div className="table-responsive">
            <table className={`table ${tableClass}`}>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    <td className={labelClass}>{r.label}</td>
                    <th>{r.value}</th>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
