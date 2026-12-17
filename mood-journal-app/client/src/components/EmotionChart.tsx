import { BarElement, CategoryScale, Chart as ChartJS, LinearScale, Tooltip } from "chart.js";
import { Bar } from "react-chartjs-2";
import type { ChartTheme, EmotionRow } from "../pages/StatsPage";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip);

interface Props {
  rows: EmotionRow[];
  theme: ChartTheme;
}

export default function EmotionChart({ rows, theme }: Props) {
  const labels = rows.map(row => `${row.label}  ${row.value.toFixed(1)}%`);
  return (
    <div className="relative" style={{ height: rows.length * 36 + 32 }}>
      <Bar
        aria-label={labels.join(", ")}
        data={{
          labels,
          datasets: [{
            label: "평균 감정 비율",
            data: rows.map(row => row.value),
            backgroundColor: rows.map(row => row.color),
            borderRadius: 8,
            borderSkipped: false,
            maxBarThickness: 16,
          }],
        }}
        options={{
          indexAxis: "y",
          maintainAspectRatio: false,
          animation: theme.motion ? { duration: 300 } : false,
          plugins: {
            legend: { display: false },
            tooltip: { enabled: false },
          },
          scales: {
            x: {
              min: 0, max: 100,
              grid: { color: theme.grid },
              border: { display: false },
              ticks: {
                font: theme.font, color: theme.text, maxTicksLimit: 5,
                callback: value => `${value}%`,
              },
            },
            y: {
              grid: { display: false },
              border: { display: false },
              ticks: { font: theme.font, color: theme.ink, autoSkip: false },
            },
          },
        }}
      />
    </div>
  );
}
