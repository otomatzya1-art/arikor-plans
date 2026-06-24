"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import bcrypt from "bcryptjs";

async function requireManager() {
  const session = await auth();
  if (session?.user.role !== "MANAGER") throw new Error("Unauthorized");
}

export async function createEmployee(formData: FormData) {
  await requireManager();
  const name = formData.get("name") as string;
  const username = formData.get("username") as string;
  const password = formData.get("password") as string;
  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.create({ data: { name, username, passwordHash, role: "EMPLOYEE" } });
  revalidatePath("/employees");
}

export async function updateEmployee(id: string, formData: FormData) {
  await requireManager();
  const name = formData.get("name") as string;
  const username = formData.get("username") as string;
  const password = formData.get("password") as string;

  const data: Record<string, string> = { name, username };
  if (password) data.passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.update({ where: { id }, data });
  revalidatePath("/employees");
}

export async function deleteEmployee(id: string) {
  await requireManager();
  await prisma.user.delete({ where: { id } });
  revalidatePath("/employees");
}

export async function createEngineer(formData: FormData) {
  await requireManager();
  const name = formData.get("name") as string;
  const phone = formData.get("phone") as string;
  await prisma.engineer.create({ data: { name, phone: phone || null } });
  revalidatePath("/engineers");
}

export async function updateEngineer(id: string, formData: FormData) {
  await requireManager();
  const name = formData.get("name") as string;
  const phone = formData.get("phone") as string;
  await prisma.engineer.update({ where: { id }, data: { name, phone: phone || null } });
  revalidatePath("/engineers");
}

export async function deleteEngineer(id: string) {
  await requireManager();
  await prisma.engineer.delete({ where: { id } });
  revalidatePath("/engineers");
}
