import dotenv from "dotenv";
import { startEmailWorker } from "../services/queue.service.js";

dotenv.config();

try {
  const worker = startEmailWorker();
  console.log("[emailWorker] Worker initialisé (process dédié).");

  process.on("SIGINT", async () => {
    console.log("[emailWorker] Arrêt demandé (SIGINT). Fermeture du worker...");
    await worker.close();
    process.exit(0);
  });

  process.on("SIGTERM", async () => {
    console.log("[emailWorker] Arrêt demandé (SIGTERM). Fermeture du worker...");
    await worker.close();
    process.exit(0);
  });
} catch (error) {
  console.error("[emailWorker] Impossible de démarrer le worker :", error);
  process.exit(1);
}
