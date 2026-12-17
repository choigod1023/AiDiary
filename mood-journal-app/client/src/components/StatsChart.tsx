import { CategoryScale, Chart as ChartJS, Legend, LinearScale, LineElement, PointElement, Tooltip } from "chart.js";
import { Line } from "react-chartjs-2";
import { formatMonthDay, parseDiaryDate } from "../utils/date";
import type { ChartTheme, EmotionRow } from "../pages/StatsPage";

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Tooltip, Legend);

const lineColors = ["#E8A317", "#2E9E6B", "#7A5AF8", "#3B82F6", "#EF6A5B", "#8A8F87"];

interface Props {
  emotionData: { date: string; emotions: Record<string, number> }[];
  rows: EmotionRow[];
  theme: ChartTheme;
}

export default function StatsChart({ emotionData, rows, theme }: Props) {
  const points = emotionData
    .map(entry => ({ ...entry, time: parseDiaryDate(entry.date)?.getTime() }))
    .filter(entry => entry.time !== undefined)
    .sort((a, b) => a.time! - b.time!);

  if (!points.length) return <p className="text-body-3 text-sub">아직 추이를 보여 줄 기록이 없어요.</p>;

  return (
    <div className="relative h-72">
      <Line
        aria-label={`${formatMonthDay(points[0].date)}부터 ${formatMonthDay(points[points.length - 1].date)}까지의 감정 비율 변화`}
        data={{
          labels: points.map(point => formatMonthDay(point.date)),
          datasets: rows.map((row, index) => {
            // 파스텔은 선으로 구분이 어려워서 추이 차트는 선명한 구분 색을 써요.
            const stroke = lineColors[index % lineColors.length];
            return {
              label: row.label,
              data: points.map(point => point.emotions[row.key] ?? 0),
              borderColor: stroke,
              backgroundColor: stroke,
              borderWidth: 2,
              borderDash: index < 3 ? [] : index === 3 ? [6, 3] : [2, 3],
              pointRadius: points.length > 20 ? 0 : 3,
              tension: 0.4,
            };
          }),
        }}
        options={{
          maintainAspectRatio: false,
          animation: theme.motion ? { duration: 300 } : false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: {
              position: "bottom",
              labels: { font: theme.font, color: theme.text, boxWidth: 16, boxHeight: 4, padding: 12 },
            },
            tooltip: {
              backgroundColor: theme.ink,
              titleColor: theme.surface,
              bodyColor: theme.surface,
              titleFont: theme.font,
              bodyFont: theme.font,
              callbacks: {
                label: item => `${item.dataset.label} ${item.formattedValue}%`,
              },
            },
          },
          scales: {
            x: {
              grid: { display: false },
              border: { display: false },
              ticks: { font: theme.font, color: theme.text, maxRotation: 0, maxTicksLimit: 5 },
            },
            y: {
              min: 0, max: 100,
              grid: { color: theme.grid },
              border: { display: false },
              ticks: {
                font: theme.font, color: theme.text, stepSize: 25,
                callback: value => `${value}%`,
              },
            },
          },
        }}
      />
    </div>
  );
}
