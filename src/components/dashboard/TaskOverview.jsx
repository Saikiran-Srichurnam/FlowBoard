
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Doughnut } from "react-chartjs-2";

import { useTheme } from "../../context/ThemeContext";
import { useTasks } from "../../context/TasksContext";
import { useDashboardDate } from "../../context/DashboardDateContext";

ChartJS.register(ArcElement, Tooltip, Legend);

function TaskOverview() {
  const { isDark } = useTheme();
  const { tasks = [] } = useTasks();
  const { dateRange } = useDashboardDate();

  // Status colors
  const statusColors = {
    "To Do": "#F87171",
    "In Progress": "#FBBF24",
    Review: "#818CF8",
    Done: "#34D399",
  };

  const statuses = ["To Do", "In Progress", "Review", "Done"];

  // Parse task due dates safely
  const parseTaskDate = (value) => {
    if (!value) return null;

    const date =
      /^\d{4}-\d{2}-\d{2}$/.test(value)
        ? new Date(`${value}T12:00:00`)
        : new Date(value);

    return Number.isNaN(date.getTime()) ? null : date;
  };

  // Filter tasks using the selected Dashboard date range
  const filteredTasks = tasks.filter((task) => {
    if (!dateRange?.from || !dateRange?.to) return false;

    const dueDate = parseTaskDate(task.dueDate);

    if (!dueDate) return false;

    return (
      dueDate >= dateRange.from &&
      dueDate <= dateRange.to
    );
  });

  // Calculate task counts for each status
  const statusCounts = statuses.map(
    (status) =>
      filteredTasks.filter((task) => task.status === status).length
  );

  const total = statusCounts.reduce(
    (sum, count) => sum + count,
    0
  );

  // Theme-aware chart colors
  const chartColors = {
    centerHeading: isDark ? "#F8FAFC" : "#0F172A",
    centerBody: isDark ? "#A5B4FC" : "#64748B",
    surface: isDark ? "#111A38" : "#FFFFFF",
    tooltipBackground: isDark ? "#080D20" : "#0F172A",
    tooltipText: "#F8FAFC",
  };

  // Center Text Plugin
  const centerTextPlugin = {
    id: "centerText",

    beforeDraw(chart) {
      const { ctx, chartArea } = chart;

      if (!chartArea) return;

      const centerX = (chartArea.left + chartArea.right) / 2;
      const centerY = (chartArea.top + chartArea.bottom) / 2;

      ctx.save();

      // Total number
      ctx.font = "bold 24px Arial";
      ctx.fillStyle = chartColors.centerHeading;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      ctx.fillText(total, centerX, centerY - 7);

      // Total Tasks
      ctx.font = "11px Arial";
      ctx.fillStyle = chartColors.centerBody;

      ctx.fillText("Total Tasks", centerX, centerY + 13);

      ctx.restore();
    },
  };

  const chartData = {
    labels: statuses,

    datasets: [
      {
        data: statusCounts,
        backgroundColor: statuses.map(
          (status) => statusColors[status]
        ),
        borderColor: chartColors.surface,
        borderWidth: 2,
        hoverOffset: 5,
      },
    ],
  };

  const chartOptions = {
    cutout: "68%",
    maintainAspectRatio: false,

    plugins: {
      legend: {
        display: false,
      },

      tooltip: {
        enabled: true,
        backgroundColor: chartColors.tooltipBackground,
        titleColor: chartColors.tooltipText,
        bodyColor: chartColors.tooltipText,
        padding: 10,
        cornerRadius: 8,
      },
    },
  };

  return (
    <section
      id="TaskOverview"
      className="h-64 w-full rounded-xl border border-border bg-surface p-5 shadow-sm md:h-full"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-heading">
          Task Overview
        </h2>
      </div>

      {/* Chart + Custom Legend */}
      <div className="mt-8 flex items-center justify-center gap-4">

        {/* Doughnut */}
        <div className="h-32 w-32 shrink-0">
          <Doughnut
            key={isDark ? "dark" : "light"}
            data={chartData}
            plugins={[centerTextPlugin]}
            options={chartOptions}
          />
        </div>

        {/* Custom Legend */}
        <div className="flex min-w-32 flex-col gap-4">
          {statuses.map((status, index) => {
            const count = statusCounts[index];

            const percentage =
              total > 0
                ? Math.round((count / total) * 100)
                : 0;

            return (
              <div
                key={status}
                className="grid grid-cols-[10px_1fr_auto] items-center gap-x-2 text-xs"
              >
                {/* Color */}
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{
                    backgroundColor: statusColors[status],
                  }}
                />

                {/* Label */}
                <span className="text-body">
                  {status}
                </span>

                {/* Value */}
                <span className="text-right font-medium text-heading">
                  {count}
                  <span className="ml-1 text-muted">
                    ({percentage}%)
                  </span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default TaskOverview;
