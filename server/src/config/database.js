import mysql from "mysql2/promise";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";
import logger from "../utils/logger.js";

// Charger .env relatif au dossier server/ si présent, puis fallback sur process.cwd()
try {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  // server/src/config -> ../../.env (server/.env)
  const serverEnv = path.join(__dirname, "..", "..", ".env");
  dotenv.config({ path: serverEnv });
} catch (err) {
  // fallback to default behavior
  dotenv.config();
}

const {
  DB_HOST,
  DB_PORT,
  DB_USER,
  DB_PASSWORD,
  DB_NAME,
  DB_CONNECTION_LIMIT = "10",
  DB_QUEUE_LIMIT = "0"
} = process.env;

if (!DB_NAME) {
  throw new Error("[config/database] DB_NAME est requis");
}

const parseIntSafe = (value, fallback) => {
  const parsed = Number.parseInt(String(value), 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const pool = mysql.createPool({
  host: DB_HOST,
  port: parseIntSafe(DB_PORT, 3306),
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
  connectionLimit: parseIntSafe(DB_CONNECTION_LIMIT, 10),
  queueLimit: parseIntSafe(DB_QUEUE_LIMIT, 0),
  waitForConnections: true,
  enableKeepAlive: true
});

pool.on?.("error", (err) => {
  logger.error("[mysql] pool error", err);
});

export default pool;
