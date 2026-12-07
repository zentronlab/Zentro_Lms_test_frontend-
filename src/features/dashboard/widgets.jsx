/* =============================================================================
 * FILE    : src/features/dashboard/widgets.jsx
 * PURPOSE : Building blocks of the role dashboards (src/pages/<role>/*Dashboard.jsx):
 *   useDashboard()   GET /api/dashboard (+ refresh every 60 s)
 *   <DashHead/> <KpiTile/> <Panel/> <ClassList/> <ExamList/> <ResultList/> <EnrollmentChart/>
 * ========================================================================== */
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { dashboardService } from "../../services/dashboardService.js";
import { useAutoRefresh } from "../../hooks/useAutoRefresh.js";
import ThemedChart from "../../components/charts/ThemedChart.jsx";
import { ErrorCard } from "../../components/forms/SearchPanel.jsx";
import { Badge, JoinButton, fmtDateTime } from "../lms/shared.jsx";

export function useDashboard() {
  const [d, setD] = useState(null);
  const [error, setError] = useState("");
  const seq = useRef(0);
  const load = useCallback(async () => {
    const my = ++seq.current;
    try { const r = await dashboardService.get(); if (my === seq.current) { setD(r.data); setError(""); } } catch (e) { if (my === seq.current) setError(e.message); }
  }, []);
  useEffect(() => { load(); }, [load]);
  useAutoRefresh(load, 60);
  return { d, error, load };
}

export function DashHead({ title, d, load, error }) {
  return (
    <>
      <div className="app-page-head">
        <h4>{title} <small className="text-muted fw-normal fs-6 ms-1">{d ? `updated ${d.updated}` : ""}</small></h4>
        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={load}><i className="fas fa-rotate" /><span className="d-none d-sm-inline"> Refresh</span></button>
      </div>
      {error && <ErrorCard message={error} />}
    </>
  );
}

export function KpiTile({ icon, label, value, sub, cls = "", col = "col-6 col-xl-3", to }) {
  const navigate = useNavigate();
  return (
    <div className={col}>
      <div className={`kpi-tile ${cls} ${to ? "pointer" : ""}`} onClick={to ? () => navigate(to) : undefined} role={to ? "link" : undefined} tabIndex={to ? 0 : undefined} onKeyDown={to ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); navigate(to); } } : undefined}>
        <div className="kpi-icon"><i className={`fas ${icon}`} /></div>
        <div className="min-w-0">
          <div className="kpi-label">{label}</div>
          <div className="kpi-value">{value ?? "--"}</div>
          <div className="kpi-sub">{sub ?? " "}</div>
        </div>
      </div>
    </div>
  );
}

export function Panel({ title, icon, col = "col-12 col-lg-6", children, to, toLabel = "View all" }) {
  const navigate = useNavigate();
  return (
    <div className={col}>
      <div className="card h-100"><div className="card-body">
        <div className="card-title d-flex justify-content-between align-items-center">
          <span>{icon && <i className={`${icon} me-1`} />}{title}</span>
          {to && <button type="button" className="btn btn-link btn-sm p-0" onClick={() => navigate(to)}>{toLabel}</button>}
        </div>
        {children}
      </div></div>
    </div>
  );
}

const Empty = ({ text }) => <div className="text-center text-muted py-4 small">{text}</div>;

export function ClassList({ rows, join = false, empty = "No upcoming classes." }) {
  if (!rows?.length) return <Empty text={empty} />;
  return (
    <ul className="list-unstyled mb-0">
      {rows.map((c) => (
        <li key={c.id} className="d-flex justify-content-between align-items-center border-bottom py-2 gap-2">
          <div className="min-w-0">
            <div className="fw-semibold text-truncate">{c.title} {c.is_live && <span className="badge-status ok ms-1"><i className="fas fa-circle fa-beat me-1" />Live</span>}</div>
            <div className="small text-muted">{c.course_code} · {fmtDateTime(c.start_at)} · {c.duration_min} min</div>
          </div>
          {join && <JoinButton cls={{ ...c, status: "Scheduled" }} />}
        </li>
      ))}
    </ul>
  );
}

export function ExamList({ rows, empty = "No upcoming exams." }) {
  if (!rows?.length) return <Empty text={empty} />;
  return (
    <ul className="list-unstyled mb-0">
      {rows.map((x) => (
        <li key={x.id} className="d-flex justify-content-between align-items-center border-bottom py-2 gap-2">
          <div className="min-w-0">
            <div className="fw-semibold text-truncate">{x.title}</div>
            <div className="small text-muted">{x.course_code} · {fmtDateTime(x.start_at)} · {x.duration_min} min</div>
          </div>
          <Badge value={x.mode} />
        </li>
      ))}
    </ul>
  );
}

export function ResultList({ rows, showStudent = false, empty = "No results yet." }) {
  if (!rows?.length) return <Empty text={empty} />;
  return (
    <ul className="list-unstyled mb-0">
      {rows.map((r, i) => (
        <li key={`${r.exam_id}_${i}`} className="d-flex justify-content-between align-items-center border-bottom py-2 gap-2">
          <div className="min-w-0">
            <div className="fw-semibold text-truncate">{r.exam}</div>
            <div className="small text-muted">{showStudent ? `${r.student} · ` : ""}{r.course_code}</div>
          </div>
          <div className="text-end text-nowrap">
            <b>{r.marks}</b> / {r.total_marks}{" "}
            {r.passed ? <Badge value="Completed">Pass</Badge> : <Badge value="Absent">Fail</Badge>}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function EnrollmentChart({ rows, id }) {
  if (!rows?.length) return <Empty text="No courses yet." />;
  return (
    <div className="chart-box" aria-label="Bar chart of students per course">
      <ThemedChart id={id} height="100%" deps={[rows]} build={(c) => ({
        type: "bar",
        data: { labels: rows.map((r) => r.code), datasets: [{ label: "Students", data: rows.map((r) => r.students), backgroundColor: c.series[0], borderRadius: 4, maxBarThickness: 36 }] },
        options: {
          maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: { callbacks: { title: (x) => rows[x[0].dataIndex].title, label: (x) => `Students: ${x.parsed.y}` } } },
          scales: { x: { grid: { display: false } }, y: { beginAtZero: true, ticks: { precision: 0 } } },
        },
      })} />
    </div>
  );
}
