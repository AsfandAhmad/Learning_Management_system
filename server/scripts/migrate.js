import fs from "fs";
import { pool } from "../src/config/db.js";

// Every statement must be an ALTER TABLE that adds one column or one constraint.
const MIGRATIONS = ["20261226_lesson_visibility.sql"];

const LOOKUPS = {
  COLUMN: `SELECT 1 FROM information_schema.COLUMNS
           WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
  CONSTRAINT: `SELECT 1 FROM information_schema.TABLE_CONSTRAINTS
               WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND CONSTRAINT_NAME = ?`
};

const readStatements = (file) =>
  fs
    .readFileSync(new URL(`../src/db/migrations/${file}`, import.meta.url), "utf-8")
    .replace(/^--.*$/gm, "")
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean);

async function applyStatement(statement) {
  const match = /^ALTER TABLE (\w+)\s+ADD (COLUMN|CONSTRAINT) (\w+)/i.exec(statement);
  if (!match) throw new Error(`Unsupported migration statement: ${statement}`);
  const [, table, kind, name] = match;
  const label = `${kind.toLowerCase()} ${table}.${name}`;

  const [existing] = await pool.query(LOOKUPS[kind.toUpperCase()], [table, name]);
  if (existing.length) return console.log(`  Skipped ${label}: already exists`);
  await pool.query(statement);
  console.log(`  Added ${label}`);
}

try {
  console.log(`Migrating database ${process.env.DB_NAME} on ${process.env.DB_HOST}`);
  for (const file of MIGRATIONS) {
    console.log(file);
    for (const statement of readStatements(file)) await applyStatement(statement);
  }
  console.log("Database is up to date");
} catch (e) {
  console.error("Migration failed:", e.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
