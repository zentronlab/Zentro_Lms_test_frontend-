/* =============================================================================
 * FILE    : src/components\charts\ThemedChart.jsx
 * PURPOSE : Chart.js chart that follows the theme (zentro_chart / zentro_chart_colors):
 *           re-drawn with the new colours whenever theme / accent / density change.
 *
 *   <ThemedChart height={260} build={(c) => ({ type: "line", data: {...}, options: {...} })} />
 *   c = { series: [3 colours], text, muted, grid, surface }
 * ========================================================================== */
import { useEffect, useRef } from "react";
import Chart from "chart.js/auto";
import { useTheme, cssVar } from "../../context/ThemeContext.jsx";

export const chartColors = () => ({
  series: [cssVar("--app-chart-1"), cssVar("--app-chart-2"), cssVar("--app-chart-3")],
  text: cssVar("--app-text"),
  muted: cssVar("--app-text-muted"),
  grid: cssVar("--app-chart-grid"),
  surface: cssVar("--app-surface"),
});

export default function ThemedChart({ build, height = 260, id, deps = [] }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);
  const { version } = useTheme();

  useEffect(() => {
    if (!canvasRef.current) return undefined;
    const c = chartColors();
    Chart.defaults.color = c.muted;
    Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
    Chart.defaults.borderColor = c.grid;
    chartRef.current?.destroy();
    chartRef.current = new Chart(canvasRef.current, build(c));
    return () => { chartRef.current?.destroy(); chartRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, ...deps]);

  return <div style={{ position: "relative", height }}><canvas id={id} ref={canvasRef} /></div>;
}
