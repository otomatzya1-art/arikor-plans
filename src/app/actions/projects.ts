"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function createProject(formData: FormData) {
  const session = await auth();
  if (session?.user.role !== "MANAGER") throw new Error("Unauthorized");

  const name = formData.get("name") as string;
  const client = formData.get("client") as string;
  const dueDate = formData.get("dueDate") as string;
  const description = formData.get("description") as string;
  const priority = formData.get("priority") as string;
  const referenceNumber = formData.get("referenceNumber") as string;
  const status = formData.get("status") as string;
  const waitingForText = formData.get("waitingForText") as string;
  const engineerId = formData.get("engineerId") as string;
  const employeeIds = formData.getAll("employeeIds") as string[];

  await prisma.project.create({
    data: {
      name,
      client,
      dueDate: dueDate ? new Date(dueDate) : null,
      description: description || null,
      priority: priority as never,
      referenceNumber: referenceNumber ? parseInt(referenceNumber) : null,
      status: status as never,
      waitingForText: status === "WAITING_FOR" ? waitingForText || null : null,
      engineerId: engineerId || null,
      projectUsers: {
        create: employeeIds.map((id) => ({ userId: id })),
      },
    },
  });

  revalidatePath("/");
  redirect("/");
}

export async function updateProject(id: string, formData: FormData) {
  const session = await auth();
  if (!session) throw new Error("Unauthorized");
  const isManager = session.user.role === "MANAGER";

  if (!isManager) {
    // Verify employee is assigned to this project
    const membership = await prisma.projectUser.findFirst({
      where: { projectId: id, userId: session.user.id },
    });
    if (!membership) throw new Error("Unauthorized");
  }

  const name = formData.get("name") as string;
  const client = formData.get("client") as string;
  const dueDate = formData.get("dueDate") as string;
  const description = formData.get("description") as string;
  const priority = formData.get("priority") as string;
  const referenceNumber = formData.get("referenceNumber") as string;
  const status = formData.get("status") as string;
  const waitingForText = formData.get("waitingForText") as string;
  const engineerId = formData.get("engineerId") as string;

  const baseData = {
    name,
    client,
    dueDate: dueDate ? new Date(dueDate) : null,
    description: description || null,
    priority: priority as never,
    referenceNumber: referenceNumber ? parseInt(referenceNumber) : null,
    status: status as never,
    waitingForText: status === "WAITING_FOR" ? waitingForText || null : null,
    engineerId: engineerId || null,
  };

  if (isManager) {
    const employeeIds = formData.getAll("employeeIds") as string[];
    await prisma.$transaction([
      prisma.projectUser.deleteMany({ where: { projectId: id } }),
      prisma.project.update({
        where: { id },
        data: {
          ...baseData,
          projectUsers: { create: employeeIds.map((uid) => ({ userId: uid })) },
        },
      }),
    ]);
  } else {
    // Employee: update project fields only, keep existing assignments
    await prisma.project.update({ where: { id }, data: baseData });
  }

  revalidatePath(`/projects/${id}`);
  revalidatePath("/");
  redirect(`/projects/${id}`);
}

export async function deleteProject(id: string) {
  const session = await auth();
  if (session?.user.role !== "MANAGER") throw new Error("Unauthorized");
  await prisma.project.delete({ where: { id } });
  revalidatePath("/");
  redirect("/");
}

export async function addHoursEntry(projectId: string, formData: FormData) {
  const session = await auth();
  if (!session) throw new Error("Unauthorized");

  const date = formData.get("date") as string;
  const hours = parseFloat(formData.get("hours") as string);
  const note = formData.get("note") as string;

  await prisma.hoursEntry.create({
    data: {
      projectId,
      userId: session.user.id,
      date: new Date(date),
      hours,
      note: note || null,
    },
  });

  revalidatePath(`/projects/${projectId}`);
}

export async function deleteHoursEntry(entryId: string, projectId: string) {
  const session = await auth();
  if (!session) throw new Error("Unauthorized");

  const entry = await prisma.hoursEntry.findUnique({ where: { id: entryId } });
  if (!entry) return;
  if (session.user.role !== "MANAGER" && entry.userId !== session.user.id) {
    throw new Error("Unauthorized");
  }

  await prisma.hoursEntry.delete({ where: { id: entryId } });
  revalidatePath(`/projects/${projectId}`);
}
