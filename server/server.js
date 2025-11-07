// Charger les variables d'environnement dès que possible
import "dotenv/config";

import app from "./src/app.js";
import pool from "./src/config/database.js";
import redis from "./src/config/redis.js";
import logger from "./src/utils/logger.js";
import daliRoutes from './api/dali.js';
import { startEmailWorker } from "./src/services/queue.service.js";

const { PORT = 3001 } = process.env;

let emailWorker;
app.use('/api/dali', daliRoutes);
async function startServer() {
  try {
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    logger.info("[startup] MySQL connected");
    console.log("[startup] MySQL connected");

    await redis.ping();
    logger.info("[startup] Redis connected");
    console.log("[startup] Redis connected");

    emailWorker = startEmailWorker();
    logger.info("[startup] Email worker started");
    console.log("[startup] Email worker started");

    await new Promise((resolve, reject) => {
      const server = app.listen(Number(PORT), () => {
        const readyMessage = `Smart Usine API listening on http://localhost:${PORT}`;
        logger.info("[startup] Smart Usine API listening", { port: PORT });
        console.log(readyMessage);
        resolve();
      });

      server.on("error", (err) => {
        if (err.code === "EADDRINUSE") {
          logger.error(`[startup] Port ${PORT} already in use. Try PORT=${Number(PORT) + 1}.`);
        }
        reject(err);
      });

      process.once("SIGINT", () => shutdown(server, "SIGINT"));
      process.once("SIGTERM", () => shutdown(server, "SIGTERM"));
    });
  } catch (error) {
    logger.error("[startup] Failed to start server", error);
    process.exit(1);
  }
}

const shutdown = async (server, signal) => {
  logger.info(`[shutdown] Received ${signal}.`);
  server?.close?.();
  try {
    await emailWorker?.close?.();
    await pool.end();
    await redis.quit();
    logger.info("[shutdown] Closed gracefully.");
    process.exit(0);
  } catch (error) {
    logger.error("[shutdown] Error while closing", error);
    process.exit(1);
  }
};

startServer();
