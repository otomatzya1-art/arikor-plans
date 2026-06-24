const { PrismaLibSql } = require("@prisma/adapter-libsql");
const bcrypt = require("bcryptjs");
const path = require("path");
const crypto = require("crypto");

// Use the root dev.db (created by migration)
const dbPath = path.resolve(__dirname, "../dev.db");

// PrismaLibSql in v7 accepts config directly, not a client
// But for seeding we'll use direct libsql for simplicity
const { createClient } = require("@libsql/client");
const db = createClient({ url: `file:${dbPath}` });

function newId() {
  return crypto.randomBytes(12).toString("base64url").slice(0, 25);
}

async function main() {
  const existing = await db.execute({
    sql: "SELECT id FROM User WHERE username = ?",
    args: ["admin"],
  });

  if (existing.rows.length === 0) {
    const hash = await bcrypt.hash("admin123", 10);
    const id = newId();
    const now = new Date().toISOString();
    await db.execute({
      sql: "INSERT INTO User (id, name, username, passwordHash, role, createdAt) VALUES (?, ?, ?, ?, ?, ?)",
      args: [id, "מנהלת", "admin", hash, "MANAGER", now],
    });
    console.log("✓ Created admin user: admin / admin123");
  } else {
    console.log("Admin user already exists");
  }
}

main().catch(console.error).finally(() => db.close());
