import {
  ArcElement,
  Chart,
  Colors,
  DoughnutController,
  Legend,
  Tooltip,
} from "chart.js";
import { useEffect, useRef } from "react";

Chart.register(ArcElement, Colors, DoughnutController, Legend, Tooltip);

type DoughnutChartProps = { labels: string[]; counts: number[] };

export function DoughnutChart({ labels, counts }: DoughnutChartProps) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvas.current) return;
    const total = counts.reduce((sum, count) => sum + count, 0);

    const chart = new Chart(canvas.current, {
      type: "doughnut",
      data: {
        labels,
        datasets: [{ label: "Total selections", data: counts, hoverOffset: 4 }],
      },
      options: {
        cutout: "60%",
        plugins: {
          tooltip: {
            callbacks: {
              label: ({ label, parsed }) =>
                `${label}: ${parsed} (${((parsed / total) * 100).toFixed(1)}%)`,
            },
          },
        },
      },
    });
    return () => chart.destroy();
  }, [labels, counts]);

  const summary = labels.map((label, i) => `${label}: ${counts[i]}`).join(", ");
  return <canvas ref={canvas} role="img" aria-label={summary} />;
}
