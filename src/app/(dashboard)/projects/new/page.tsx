import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createProject } from "@/app/actions/projects";
import ProjectForm from "@/components/ProjectForm";

export default async function NewProjectPage() {
  const session = await auth();
  if (session?.user.role !== "MANAGER") redirect("/");

  const [employees, engineers] = await Promise.all([
    prisma.user.findMany({ where: { role: "EMPLOYEE" }, orderBy: { name: "asc" } }),
    prisma.engineer.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">פרויקט חדש</h2>
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <ProjectForm
          action={createProject}
          employees={employees}
          engineers={engineers}
          submitLabel="צור פרויקט"
        />
      </div>
    </div>
  );
}
