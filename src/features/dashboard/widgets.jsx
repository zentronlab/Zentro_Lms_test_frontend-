/* =============================================================================
 * FILE    : src/features/dashboard/widgets.jsx
 * PURPOSE : Clean, education-focused building blocks shared by role dashboards.
 *           Preserves GET /api/dashboard and 60s auto-refresh.
 * ========================================================================== */
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Calendar,
  FileCheck2,
  RefreshCw,
  Video,
  Award,
} from "lucide-react";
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
    try {
      const r = await dashboardService.get();
      if (my === seq.current) {
        setD(r.data);
        setError("");
      }
    } catch (e) {
      if (my === seq.current) setError(e.message);
    }
  }, []);
  useEffect(() => { load(); }, [load]);
  useAutoRefresh(load, 60);
  return { d, error, load };
}

export function DashHead({ title, subtitle, d, load, error, actions = null }) {
  return (
    <>
      <div className="app-page-head">
        <div className="min-w-0">
          <h4>{title}</h4>
          <div className="ui-page-sub">
            {subtitle || "Academic overview and daily activity"}
            {d?.updated ? <span className="ms-2 opacity-75">&middot; Updated {d.updated}</span> : null}
          </div>
        </div>
        <div className="d-flex align-items-center gap-2 flex-wrap">
          {actions}
          <button type="button" className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1" onClick={load}>
            <RefreshCw size={14} strokeWidth={1.9} />
            <span className="d-none d-sm-inline">Refresh</span>
          </button>
        </div>
      </div>
      {error && <ErrorCard message={error} />}
    </>
  );
}

export function QuickActions({ items = [] }) {
  const navigate = useNavigate();
  if (!items.length) return null;
  return (
    <div className="ds-quick-strip mb-3">
      {items.map((it) => {
        const Icon = it.icon;
        return (
          <button
            key={it.label}
            type="button"
            className="ds-quick-chip"
            onClick={() => navigate(it.to)}
          >
            {Icon && <span className="ds-quick-chip-icon"><Icon size={15} strokeWidth={2} /></span>}
            <span>{it.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function KpiTile({ icon, lucideIcon: LucideIcon, label, value, sub, cls = "", col = "col-6 col-xl-3", to }) {
  const navigate = useNavigate();
  return (
    <div className={col}>
      <div
        className={`kpi-tile ${cls} ${to ? "pointer" : ""}`}
        onClick={to ? () => navigate(to) : undefined}
        role={to ? "link" : undefined}
        tabIndex={to ? 0 : undefined}
        onKeyDown={to ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); navigate(to); } } : undefined}
      >
        <div className="kpi-icon">
          {LucideIcon ? <LucideIcon size={18} strokeWidth={1.85} /> : <i className={`fas ${icon}`} />}
        </div>
        <div className="min-w-0 flex-grow-1">
          <div className="d-flex align-items-center justify-content-between gap-1">
            <div className="kpi-label">{label}</div>
            {to && <ArrowRight size={13} className="ds-kpi-arrow" aria-hidden="true" />}
          </div>
          <div className="kpi-value">{value ?? "--"}</div>
          {sub && <div className="kpi-sub">{sub}</div>}
        </div>
      </div>
    </div>
  );
}

export function Panel({ title, subtitle, icon, lucideIcon: LucideIcon, col = "col-12 col-lg-6", children, to, toLabel = "View all" }) {
  const navigate = useNavigate();
  return (
    <div className={col}>
      <div className="card h-100">
        <div className="card-body d-flex flex-column">
          <div className="card-title d-flex justify-content-between align-items-start gap-2">
            <div className="min-w-0">
              <div className="d-flex align-items-center gap-2">
                {LucideIcon ? (
                  <LucideIcon size={16} strokeWidth={1.9} style={{ color: "var(--app-primary)" }} />
                ) : icon ? (
                  <i className={icon} style={{ color: "var(--app-primary)" }} />
                ) : null}
                <span className="text-truncate">{title}</span>
              </div>
              {subtitle && <div className="text-muted fw-normal mt-1" style={{ fontSize: "0.75rem" }}>{subtitle}</div>}
            </div>
            {to && (
              <button
                type="button"
                className="btn btn-link btn-sm p-0 text-decoration-none d-inline-flex align-items-center gap-1 flex-shrink-0"
                style={{ fontSize: "0.78rem", fontWeight: 600 }}
                onClick={() => navigate(to)}
              >
                {toLabel}
                <ArrowRight size={13} />
              </button>
            )}
          </div>
          <div className="flex-grow-1">{children}</div>
        </div>
      </div>
    </div>
  );
}

const Empty = ({ icon: Icon = Calendar, text }) => (
  <div className="ds-empty-inline">
    <Icon size={20} strokeWidth={1.6} className="opacity-50" />
    <span>{text}</span>
  </div>
);

export function ClassList({ rows, join = false, empty = "No upcoming classes scheduled." }) {
  if (!rows?.length) return <Empty icon={Video} text={empty} />;
  return (
    <div>
      {rows.map((c) => (
        <div key={c.id} className="ds-list-row">
          <div className="d-flex align-items-center gap-2 min-w-0">
            <span className="ds-list-icon"><Video size={15} strokeWidth={1.85} /></span>
            <div className="min-w-0">
              <div className="fw-semibold text-truncate d-flex align-items-center gap-2" style={{ fontSize: "0.855rem" }}>
                <span className="text-truncate">{c.title}</span>
                {c.is_live && <span className="badge-status ok">Live</span>}
              </div>
              <div className="text-muted text-truncate" style={{ fontSize: "0.75rem" }}>
                {c.course_code} &middot; {fmtDateTime(c.start_at)} &middot; {c.duration_min} min
              </div>
            </div>
          </div>
          {join && <div className="flex-shrink-0"><JoinButton cls={{ ...c, status: "Scheduled" }} /></div>}
        </div>
      ))}
    </div>
  );
}

export function ExamList({ rows, empty = "No upcoming exams scheduled." }) {
  if (!rows?.length) return <Empty icon={FileCheck2} text={empty} />;
  return (
    <div>
      {rows.map((x) => (
        <div key={x.id} className="ds-list-row">
          <div className="d-flex align-items-center gap-2 min-w-0">
            <span className="ds-list-icon"><FileCheck2 size={15} strokeWidth={1.85} /></span>
            <div className="min-w-0">
              <div className="fw-semibold text-truncate" style={{ fontSize: "0.855rem" }}>{x.title}</div>
              <div className="text-muted text-truncate" style={{ fontSize: "0.75rem" }}>
                {x.course_code} &middot; {fmtDateTime(x.start_at)} &middot; {x.duration_min} min
              </div>
            </div>
          </div>
          <div className="flex-shrink-0"><Badge value={x.mode} /></div>
        </div>
      ))}
    </div>
  );
}

export function ResultList({ rows, showStudent = false, empty = "No results published yet." }) {
  if (!rows?.length) return <Empty icon={Award} text={empty} />;
  return (
    <div>
      {rows.map((r, i) => (
        <div key={`${r.exam_id}_${i}`} className="ds-list-row">
          <div className="d-flex align-items-center gap-2 min-w-0">
            <span className="ds-list-icon"><Award size={15} strokeWidth={1.85} /></span>
            <div className="min-w-0">
              <div className="fw-semibold text-truncate" style={{ fontSize: "0.855rem" }}>{r.exam}</div>
              <div className="text-muted text-truncate" style={{ fontSize: "0.75rem" }}>
                {showStudent ? `${r.student} · ` : ""}{r.course_code}
              </div>
            </div>
          </div>
          <div className="text-end text-nowrap flex-shrink-0">
            <span className="fw-semibold me-2" style={{ fontSize: "0.84rem", fontVariantNumeric: "tabular-nums" }}>
              {r.marks} / {r.total_marks}
            </span>
            {r.passed ? <Badge value="Completed">Pass</Badge> : <Badge value="Absent">Fail</Badge>}
          </div>
        </div>
      ))}
    </div>
  );
}

export function EnrollmentChart({ rows, id }) {
  if (!rows?.length) return <Empty icon={Calendar} text="No courses enrolled yet." />;
  return (
    <div className="chart-box" aria-label="Bar chart of students per course" style={{ minHeight: 220 }}>
      <ThemedChart id={id} height="100%" deps={[rows]} build={(c) => ({
        type: "bar",
        data: {
          labels: rows.map((r) => r.code),
          datasets: [{
            label: "Students",
            data: rows.map((r) => r.students),
            backgroundColor: c.series[0],
            borderRadius: 6,
            maxBarThickness: 34,
          }],
        },
        options: {
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: { callbacks: { title: (x) => rows[x[0].dataIndex].title, label: (x) => `Students: ${x.parsed.y}` } },
          },
          scales: {
            x: { grid: { display: false } },
            y: { beginAtZero: true, ticks: { precision: 0 } },
          },
        },
      })} />
    </div>
  );
}
