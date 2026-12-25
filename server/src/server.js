import app from "./app.js";
import { pool } from "./config/db.js";

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    const connection = await pool.getConnection();
    connection.release();
    console.log("Database connected");
  } catch (err) {
    console.error("Failed to connect to database, requests that need it will fail:", err.message || err);
  }

  const server = app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  server.on("error", (err) => {
    console.error("Failed to start server:", err.message || err);
    process.exit(1);
  });
}

start();
