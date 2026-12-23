
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
} from "chart.js";

import { Line } from "react-chartjs-2";
import { useTheme } from "../../context/ThemeContext";
import { useTasks } from "../../context/TasksContext";
import { useDashboardDate } from "../../context/DashboardDateContext";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip
);

// Convert a date into a local YYYY-MM-DD key
function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function Productivity() {
  const { isDark } = useTheme();
  const { tasks = [] } = useTasks();
  const { dateRange } = useDashboardDate();

  const colors = {
    primary: isDark ? "#818CF8" : "#2563EB",
    label: isDark ? "#A5B4FC" : "#64748B",
    grid: isDark ? "#26345C" : "#E2E8F0",
    surface: isDark ? "#111A38" : "#FFFFFF",
    buttonText: isDark ? "#C7D2FE" : "#475569",
    buttonBorder: isDark ? "#26345C" : "#E2E8F0",
    gradientStart: isDark
      ? "rgba(129, 140, 248, 0.25)"
      : "rgba(37, 99, 235, 0.20)",
  };

  // Generate every date in the selected range
  const dates = [];

  if (dateRange?.from && dateRange?.to) {
    const currentDate = new Date(dateRange.from);
    const endDate = new Date(dateRange.to);

    currentDate.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);

    while (currentDate <= endDate) {
      dates.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }
  }

  // Count tasks completed on each date
  const completedTasksByDate = {};

  tasks.forEach((task) => {
    if (task.status !== "Done" || !task.completedAt) return;

    const completedDate = new Date(task.completedAt);

    if (Number.isNaN(completedDate.getTime())) return;

    const dateKey = getDateKey(completedDate);

    completedTasksByDate[dateKey] =
      (completedTasksByDate[dateKey] || 0) + 1;
  });

  const labels = dates.map((date) =>
    date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    })
  );

  const values = dates.map(
    (date) => completedTasksByDate[getDateKey(date)] || 0
  );

  const data = {
    labels,

    datasets: [
      {
        label: "Tasks completed",
        data: values,
        borderColor: colors.primary,
        borderWidth: 2,
        tension: 0.45,
        fill: true,

        backgroundColor: (context) => {
          const { ctx, chartArea } = context.chart;

          if (!chartArea) return "transparent";

          const gradient = ctx.createLinearGradient(
            0,
            chartArea.top,
            0,
            chartArea.bottom
          );

          gradient.addColorStop(0, colors.gradientStart);
          gradient.addColorStop(1, "rgba(0, 0, 0, 0)");

          return gradient;
        },

        pointRadius: 3,
        pointHoverRadius: 5,
        pointBackgroundColor: colors.primary,
        pointBorderColor: colors.primary,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,

    plugins: {
      legend: {
        display: false,
      },

      tooltip: {
        enabled: true,
        backgroundColor: colors.surface,
        titleColor: isDark ? "#F8FAFC" : "#0F172A",
        bodyColor: colors.buttonText,
        borderColor: colors.buttonBorder,
        borderWidth: 1,
        padding: 10,
        displayColors: false,

        callbacks: {
          label: (context) =>
            `${context.parsed.y} ${
              context.parsed.y === 1 ? "task" : "tasks"
            } completed`,
        },
      },
    },

    scales: {
      x: {
        grid: {
          display: false,
        },

        border: {
          display: false,
        },

        ticks: {
          color: colors.label,
          autoSkip: true,
          maxTicksLimit: 7,

          font: {
            size: 11,
          },
        },
      },

      y: {
        beginAtZero: true,

        ticks: {
          precision: 0,
          color: colors.label,

          font: {
            size: 10,
          },
        },

        grid: {
          color: colors.grid,
          drawTicks: false,
        },

        border: {
          display: false,
        },
      },
    },
  };

  return (
    <section
      id="Productivity"
      className="flex h-64 w-full flex-col rounded-xl border border-border bg-surface p-5 shadow-sm"
    >
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-heading">
          Productivity
        </h2>

        <span className="text-xs text-muted">
          Tasks completed per day
        </span>
      </div>

      {/* Chart */}
      <div className="mt-4 min-h-0 w-full flex-1">
        {dates.length > 0 ? (
          <Line
            key={isDark ? "dark" : "light"}
            data={data}
            options={options}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-muted">
            Select a valid date range to view productivity.
          </div>
        )}
      </div>
    </section>
  );
}

export default Productivity;
