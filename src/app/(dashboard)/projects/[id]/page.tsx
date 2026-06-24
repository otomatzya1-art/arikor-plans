import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { StatusBadge, PriorityBadge } from "@/components/StatusBadge";
import HoursSection from "@/components/HoursSection";
import ProjectForm from "@/components/ProjectForm";
import { updateProject, deleteProject, addHoursEntry, deleteHoursEntry } from "@/app/actions/projects";
import DeleteProjectButton from "@/components/DeleteProjectButton";

export default async function ProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ edit?: string }>;
}) {
  const session = await auth();
  const { id } = await params;
  const sp = await searchParams;
  const isManager = session?.user.role === "MANAGER";

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      projectUsers: { include: { user: { select: { id: true, name: true } } } },
      engineer: { select: { id: true, name: true } },
      hoursEntries: {
        include: { user: { select: { id: true, name: true } } },
        orderBy: { date: "desc" },
      },
    },
  });

  if (!project) notFound();

  const isMember = project.projectUsers.some((pu) => pu.userId === session!.user.id);
  if (!isManager && !isMember) redirect("/");

  const canEdit = isManager || isMember;
  const isEditing = canEdit && sp.edit === "1";

  const [employees, engineers] = isEditing
    ? await Promise.all([
        prisma.user.findMany({ where: { role: "EMPLOYEE" }, orderBy: { name: "asc" } }),
        prisma.engineer.findMany({ orderBy: { name: "asc" } }),
      ])
    : [[], []];

  const hoursToShow = isManager
    ? project.hoursEntries
    : project.hoursEntries.filter((e) => e.userId === session!.user.id);

  const boundUpdate = updateProject.bind(null, id);

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-6 gap-4">
        <div>
          <Link href="/" className="text-sm text-indigo-600 hover:underline">
            ← חזרה
          </Link>
          <h2 className="text-2xl font-bold mt-1">{project.name}</h2>
        </div>
        {canEdit && !isEditing && (
          <div className="flex gap-2 shrink-0">
            <Link
              href={`/projects/${id}?edit=1`}
              className="border border-indigo-600 text-indigo-600 px-3 py-1.5 rounded-lg text-sm hover:bg-indigo-50 transition"
            >
              עריכה
            </Link>
            {isManager && <DeleteProjectButton action={deleteProject.bind(null, id)} />}
          </div>
        )}
      </div>

      {isEditing ? (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">עריכת פרויקט</h3>
          <ProjectForm
            action={boundUpdate}
            employees={employees}
            engineers={engineers}
            isManager={isManager}
            project={{
              ...project,
              assignedUserIds: project.projectUsers.map((pu) => pu.userId),
              engineerId: project.engineerId ?? undefined,
            }}
            submitLabel="שמור שינויים"
          />
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="לקוח" value={project.client} />
            <div className="flex flex-col gap-1">
              <span className="text-xs text-gray-500">סטטוס</span>
              <StatusBadge status={project.status} />
              {project.status === "WAITING_FOR" && project.waitingForText && (
                <span className="text-xs text-yellow-700">ממתין ל: {project.waitingForText}</span>
              )}
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-gray-500">עדיפות</span>
              <PriorityBadge priority={project.priority} />
            </div>
            {project.dueDate && (
              <Field label="תאריך" value={new Date(project.dueDate).toLocaleDateString("he-IL")} />
            )}
            {project.referenceNumber != null && (
              <Field label="מספר תיוק" value={String(project.referenceNumber)} />
            )}
            {project.engineer && (
              <Field label="מהנדס/סוכן" value={project.engineer.name} />
            )}
            {project.description && (
              <div className="md:col-span-2">
                <span className="text-xs text-gray-500 block mb-1">תיאור / הערות</span>
                <p className="text-sm text-gray-700 whitespace-pre-line">{project.description}</p>
              </div>
            )}
            <div className="md:col-span-2">
              <span className="text-xs text-gray-500 block mb-1">עובדות</span>
              <p className="text-sm text-gray-700">
                {project.projectUsers.map((pu) => pu.user.name).join(", ") || "—"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Hours section */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <HoursSection
          projectId={id}
          entries={hoursToShow}
          currentUserId={session!.user.id}
          isManager={isManager}
          addAction={addHoursEntry}
          deleteAction={deleteHoursEntry}
        />
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="text-xs text-gray-500 block mb-1">{label}</span>
      <p className="text-sm text-gray-700">{value}</p>
    </div>
  );
}
