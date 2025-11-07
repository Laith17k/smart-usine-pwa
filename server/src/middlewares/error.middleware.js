import logger from "../utils/logger.js";

export default function errorMiddleware(err, _req, res, _next) {
  logger.error("[express] unexpected error", err);
  console.error("[express] unexpected error:", err);

  const status = err.statusCode || 500;
  const message = err.expose ? err.message : "Internal server error";

  res.status(status).json({ message });
}
