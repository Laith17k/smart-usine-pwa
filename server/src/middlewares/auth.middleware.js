// server/src/middlewares/auth.middleware.js
import jwt from "jsonwebtoken";
import logger from "../utils/logger.js";

export const parseToken = (req) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return null;
  }

  return header.split(" ")[1];
};

export const authenticateToken = (req, res, next) => {
  try {
    const token = parseToken(req);
    if (!token) {
      return res.status(401).json({
        message: "Authentification requise. Veuillez vous reconnecter."
      });
    }

    jwt.verify(token, process.env.JWT_SECRET || "super_secret_key", (err, decoded) => {
      if (err) {
        logger.warn("[auth] token invalide:", err.message);
        return res.status(401).json({
          message: "Session expirée. Veuillez vous reconnecter."
        });
      }
      
      req.user = decoded;
      next();
    });
  } catch (error) {
    logger.error("[auth] erreur auth:", error);
    next(error);
  }
};

export const requireRole = (role) => (req, res, next) => {
  if (req.user?.role !== role) {
    return res.status(403).json({
      message: "Permission insuffisante."
    });
  }
  next();
};