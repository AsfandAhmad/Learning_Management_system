import { pool } from "../config/db.js";
import { hashPassword, parseRegistration } from "../utils/accounts.js";

async function seedAdmin() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD before seeding the admin account");
  }
  const { fullName, email, password } = parseRegistration({
    fullName: ADMIN_NAME || "Administrator",
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD
  });

  const [existing] = await pool.query("SELECT AdminID FROM Admin WHERE Email = ?", [email]);
  if (existing.length) {
    console.log(`Admin ${email} already exists, nothing to do`);
    return;
  }

  const [result] = await pool.query(
    "INSERT INTO Admin (FullName, Email, PasswordHash) VALUES (?, ?, ?)",
    [fullName, email, await hashPassword(password)]
  );
  console.log(`Admin ${email} created with ID ${result.insertId}`);
}

try {
  await seedAdmin();
} catch (error) {
  console.error("Could not seed admin:", error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
