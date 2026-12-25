import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const missing = ["DB_HOST", "DB_PORT", "DB_USER", "DB_PASSWORD", "DB_NAME"].filter((name) => process.env[name] === undefined);
if (missing.length) {
  throw new Error(`Database settings are missing: ${missing.join(", ")}. See server/.env.example.`);
}

export const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  // Hosted MySQL providers sign with a private CA, so the certificate is only checked when asked for.
  ssl: { rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED === "true" },
  // As a Date, a calendar day would shift by the time zone difference between server and browser.
  dateStrings: ["DATE"],
  timezone: "Z",
});

// Match the driver's time zone, or timestamps shift when the server's and MySQL's zones differ.
pool.pool.on("connection", (connection) => connection.query("SET time_zone = '+00:00'"));
