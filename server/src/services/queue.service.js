import { Queue, Worker } from "bullmq";
import dotenv from "dotenv";
import redis from "../config/redis.js";
import { sendOtpEmail } from "./mail.service.js";
import logger from "../utils/logger.js";

dotenv.config();

const { REDIS_EMAIL_QUEUE = "email" } = process.env;

export const emailQueue = new Queue(REDIS_EMAIL_QUEUE, {
  connection: redis,
  defaultJobOptions: {
    attempts: 5,
    backoff: { type: "exponential", delay: 5000 },
    removeOnComplete: true
  }
});

export const enqueueEmailJob = async ({ email, code, context }) => {
  if (!email || !context) {
    throw new Error("[queue] email et context sont requis pour une tâche d'envoi.");
  }

  const payload = { email, context };
  if (typeof code === "string" && code.length > 0) {
    payload.code = code;
  }

  await emailQueue.add("send-email", payload);
  logger.info(`[queue] Tâche d'email ajoutée pour ${email} (${context}).`);
  console.log(`[Register] Ajout job email à la queue pour ${email} (${context})`);
};

export const startEmailWorker = () => {
  const worker = new Worker(
    REDIS_EMAIL_QUEUE,
    async (job) => {
      const { email, code, context } = job.data;
      console.log(`[EmailWorker] Job reçu: ${job.id} (${context})`);
      console.log(`[EmailWorker] Envoi email à: ${email}`);
      try {
        await sendOtpEmail({ to: email, code, purpose: context });
        console.log(`[EmailWorker] ✓ Email envoyé à: ${email}`);
      } catch (error) {
        console.error(`[EmailWorker] ✗ Échec envoi à ${email}: ${error.message}`);
        logger.error("[EmailWorker] Envoi échoué", { email, context, error });
        throw error;
      }
    },
    { connection: redis }
  );

  worker.on("completed", (job) => logger.info(`[worker] email job ${job.id} done`));
  worker.on("failed", (job, err) => {
    logger.error(`[worker] email job ${job?.id ?? "unknown"} failed`, err);
    console.error(`[EmailWorker] ✗ Job ${job?.id ?? "unknown"} KO: ${err.message}`);
  });
  worker.on("error", (err) => {
    logger.error("[worker] email worker runtime error", err);
    console.error("[EmailWorker] Erreur non interceptée dans le worker:", err);
  });

  console.log("[EmailWorker] Worker démarré et en attente de jobs.");

  return worker;
};
