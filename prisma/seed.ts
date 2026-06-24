import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { createClient } from "@libsql/client";
import bcrypt from "bcryptjs";
import path from "path";

const dbPath = path.resolve(__dirname, "../prisma/dev.db");
const libsql = createClient({ url: `file:${dbPath}` });
const adapter = new PrismaLibSql(libsql);
const prisma = new PrismaClient({ adapter } as never);

async function main() {
  const existing = await prisma.user.findUnique({ where: { username: "admin" } });
  if (!existing) {
    await prisma.user.create({
      data: {
        name: "מנהלת",
        username: "admin",
        passwordHash: await bcrypt.hash("admin123", 10),
        role: "MANAGER",
      },
    });
    console.log("✓ Created admin user: admin / admin123");
  } else {
    console.log("Admin user already exists");
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
