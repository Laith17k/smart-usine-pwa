import { Worker } from "bullmq";
import IORedis from "ioredis";
import dotenv from "dotenv";
import { sendVerificationCodeEmail } from "../mailer/mailer.js";

dotenv.config(process.env.DOTENV_CONFIG_PATH ? { path: process.env.DOTENV_CONFIG_PATH } : undefined);

const {
  REDIS_URL = "redis://127.0.0.1:6379",
  EMAIL_QUEUE_NAME = "email"
} = process.env;

const connection = new IORedis(REDIS_URL, {
  maxRetriesPerRequest: null
});

const worker = new Worker(
  EMAIL_QUEUE_NAME,
  async (job) => {
    const { email, code, context } = job.data;
    if (!email || !code) {
      throw new Error("Email and code are required to send verification email.");
    }
    await sendVerificationCodeEmail(email, code, context ?? "verification");
  },
  { connection }
);

worker.on("completed", (job) => {
  console.log(`[emailWorker] Job ${job.id} completed`);
});

worker.on("failed", (job, err) => {
  console.error(`[emailWorker] Job ${job?.id ?? "unknown"} failed`, err);
});
