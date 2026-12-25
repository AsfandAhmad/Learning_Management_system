import bcrypt from "bcrypt";
import { parseText } from "./validate.js";

const SALT_ROUNDS = 10;
const MIN_PASSWORD_LENGTH = 8;
// bcrypt ignores everything after 72 bytes, so longer passwords would be silently truncated
const MAX_PASSWORD_BYTES = 72;
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 120;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}

export function normaliseEmail(email) {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

export const parseFullName = (value) =>
  parseText(value ?? null, "Full name", { max: MAX_NAME_LENGTH, required: true });

export function validateNewPassword(password) {
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
    throw httpError(400, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
  }
  if (Buffer.byteLength(password) > MAX_PASSWORD_BYTES) {
    throw httpError(400, `Password must be at most ${MAX_PASSWORD_BYTES} bytes`);
  }
}

export function parseRegistration({ fullName, email, password }) {
  if (!fullName || !email || !password) {
    throw httpError(400, "Full name, email, and password required");
  }
  const normalised = normaliseEmail(email);
  if (!EMAIL_PATTERN.test(normalised) || normalised.length > MAX_EMAIL_LENGTH) {
    throw httpError(400, "Enter a valid email address");
  }
  validateNewPassword(password);
  return { fullName: parseFullName(fullName), email: normalised, password };
}

export const hashPassword = (password) => bcrypt.hash(password, SALT_ROUNDS);

// table and idColumn are always constants supplied by the controllers
export async function changePassword(pool, table, idColumn, id, { currentPassword, newPassword }) {
  if (typeof currentPassword !== "string" || !currentPassword) {
    throw httpError(400, "Current password is required");
  }
  validateNewPassword(newPassword);

  const [[account]] = await pool.query(
    `SELECT PasswordHash FROM ${table} WHERE ${idColumn} = ?`,
    [id]
  );
  if (!account) throw httpError(404, "Account not found");
  // 400 rather than 401: the session is valid, and clients sign out on 401
  if (!(await bcrypt.compare(currentPassword, account.PasswordHash))) {
    throw httpError(400, "Current password is incorrect");
  }
  if (currentPassword === newPassword) {
    throw httpError(400, "New password must be different from the current password");
  }

  await pool.query(
    `UPDATE ${table} SET PasswordHash = ? WHERE ${idColumn} = ?`,
    [await hashPassword(newPassword), id]
  );
}
