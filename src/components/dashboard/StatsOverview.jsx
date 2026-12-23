
import {
  ClipboardPenLine,
  CircleCheck,
  Hourglass,
  Users2,
} from "lucide-react";

import { useProjects } from "../../context/ProjectContext";
import { useTasks } from "../../context/TasksContext";
import { useDashboardDate } from "../../context/DashboardDateContext";

function StatsOverview() {
  const { projects = [] } = useProjects();
  const { tasks = [] } = useTasks();
  const { dateRange } = useDashboardDate();

  // Filter tasks by their due dates
  const filteredTasks = tasks.filter((task) => {
    if (!task.dueDate || !dateRange?.from || !dateRange?.to) {
      return false;
    }

    const dueDate = new Date(`${task.dueDate}T12:00:00`);

    return (
      dueDate >= dateRange.from &&
      dueDate <= dateRange.to
    );
  });

  const completedTasks = filteredTasks.filter(
    (task) => task.status === "Done"
  ).length;

  const inProgressTasks = filteredTasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const teamMembers = new Set(
    projects.flatMap((project) =>
      Array.isArray(project.members)
        ? project.members
        : []
    )
  ).size;

  const statsData = [
    {
      symbol: ClipboardPenLine,
      symbolClass: "bg-primary/10 text-primary",
      name: "Total Projects",
      total: projects.length,
    },
    {
      symbol: CircleCheck,
      symbolClass: "bg-success/10 text-success",
      name: "Tasks Completed",
      total: completedTasks,
    },
    {
      symbol: Hourglass,
      symbolClass: "bg-warning/10 text-warning",
      name: "In Progress",
      total: inProgressTasks,
    },
    {
      symbol: Users2,
      symbolClass: "bg-primary/10 text-primary",
      name: "Team Members",
      total: teamMembers,
    },
  ];

  return (
    <section
      id="StatsOverview"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {statsData.map((data) => {
        const Icon = data.symbol;

        return (
          <div
            key={data.name}
            className="min-w-0 space-y-4 rounded-xl border border-border bg-surface p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${data.symbolClass}`}
              >
                <Icon size={23} />
              </div>

              <div className="min-w-0">
                <h2 className="truncate text-sm font-medium text-muted">
                  {data.name}
                </h2>

                <p className="text-2xl font-semibold text-heading">
                  {data.total}
                </p>
              </div>
            </div>

            <div className="text-xs text-muted">
              {data.name === "Total Projects" ||
                data.name === "Team Members"
                ? "Current workspace"
                : "Within selected date range"}
            </div>
          </div>
        );
      })}
    </section>
  );
}

export default StatsOverview;
