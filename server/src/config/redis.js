import IORedis from "ioredis";
import dotenv from "dotenv";
import logger from "../utils/logger.js";

dotenv.config();

const {
  REDIS_URL,
  REDIS_HOST = "127.0.0.1",
  REDIS_PORT = "6379",
  REDIS_PASSWORD,
  REDIS_DB
} = process.env;

const resolveRedisUrl = () => {
  if (REDIS_URL) return REDIS_URL;
  const credentials = REDIS_PASSWORD ? `:${encodeURIComponent(REDIS_PASSWORD)}@` : "";
  const dbSegment = REDIS_DB ? `/${REDIS_DB}` : "";
  return `redis://${credentials}${REDIS_HOST}:${REDIS_PORT}${dbSegment}`;
};

const redis = new IORedis(resolveRedisUrl(), {
  maxRetriesPerRequest: null
});

redis.on("connect", () => logger.info("[redis] connected"));
redis.on("error", (err) => logger.error("[redis] error", err));

export default redis;
