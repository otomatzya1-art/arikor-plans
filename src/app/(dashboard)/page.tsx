import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { StatusBadge, PriorityBadge } from "@/components/StatusBadge";
import ProjectFilters from "@/components/ProjectFilters";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const session = await auth();
  const sp = await searchParams;
  const isManager = session?.user.role === "MANAGER";

  const statusFilter = sp.status ?? "";
  const priorityFilter = sp.priority ?? "";
  const employeeFilter = sp.employee ?? "";

  const where: Record<string, unknown> = {};

  if (!isManager) {
    where.projectUsers = { some: { userId: session!.user.id } };
  } else if (employeeFilter) {
    where.projectUsers = { some: { userId: employeeFilter } };
  }

  if (statusFilter) where.status = statusFilter;
  if (priorityFilter) where.priority = priorityFilter;

  const [projects, employees] = await Promise.all([
    prisma.project.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        projectUsers: { include: { user: { select: { id: true, name: true } } } },
        engineer: { select: { id: true, name: true } },
        hoursEntries: { select: { hours: true } },
      },
    }),
    isManager
      ? prisma.user.findMany({ where: { role: "EMPLOYEE" }, orderBy: { name: "asc" } })
      : Promise.resolve([]),
  ]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">פרויקטים</h2>
        {isManager && (
          <Link
            href="/projects/new"
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition"
          >
            + פרויקט חדש
          </Link>
        )}
      </div>

      <ProjectFilters employees={employees} />

      {projects.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">📋</p>
          <p>אין פרויקטים להצגה</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => {
            const totalHours = project.hoursEntries.reduce((s, e) => s + e.hours, 0);
            return (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition block"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-semibold text-gray-900 leading-tight">{project.name}</h3>
                  <StatusBadge status={project.status} />
                </div>
                <p className="text-sm text-gray-500 mb-1">{project.client}</p>
                {project.status === "WAITING_FOR" && project.waitingForText && (
                  <p className="text-xs text-yellow-700 bg-yellow-50 rounded px-2 py-0.5 mb-2 inline-block">
                    ממתין ל: {project.waitingForText}
                  </p>
                )}
                <div className="flex flex-wrap gap-2 mt-2 mb-3">
                  <PriorityBadge priority={project.priority} />
                  {project.referenceNumber != null && (
                    <span className="text-xs text-gray-400">#{project.referenceNumber}</span>
                  )}
                </div>
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span>{project.projectUsers.map((pu) => pu.user.name).join(", ") || "—"}</span>
                  <span className="font-medium text-indigo-600">{totalHours} שע&apos;</span>
                </div>
                {project.dueDate && (
                  <p className="text-xs text-gray-400 mt-1">
                    תאריך: {new Date(project.dueDate).toLocaleDateString("he-IL")}
                  </p>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
