"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function changePassword(formData: FormData) {
  const session = await auth();
  if (!session) throw new Error("Unauthorized");

  const current = formData.get("current") as string;
  const newPass = formData.get("new") as string;
  const confirm = formData.get("confirm") as string;

  if (newPass !== confirm) {
    return { error: "הסיסמאות אינן תואמות" };
  }
  if (newPass.length < 6) {
    return { error: "הסיסמה חייבת להכיל לפחות 6 תווים" };
  }

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) return { error: "משתמש לא נמצא" };

  const valid = await bcrypt.compare(current, user.passwordHash);
  if (!valid) return { error: "הסיסמה הנוכחית שגויה" };

  const hash = await bcrypt.hash(newPass, 10);
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: hash } });

  revalidatePath("/profile");
  return { success: true };
}
