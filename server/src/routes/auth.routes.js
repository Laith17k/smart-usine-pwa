import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  register,
  verifyCode,
  login,
  confirmLogin,
  refreshToken,
  logout,
  resendCode
} from "../controllers/auth.controller.js";

const router = Router();

const limiter = (max, message) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max,
    message: { message },
    standardHeaders: "draft-7",
    legacyHeaders: false
  });

router.post("/register", limiter(10, "Trop de tentatives d'inscription. Réessayez plus tard."), register);
router.post("/verify-code", limiter(30, "Trop de tentatives de vérification. Réessayez plus tard."), verifyCode);
router.post("/login", limiter(10, "Trop de tentatives de connexion. Réessayez plus tard."), login);
router.post("/login/verify-code", limiter(30, "Trop de tentatives. Réessayez plus tard."), confirmLogin);
router.post("/refresh-token", refreshToken);
router.post("/logout", logout);
router.post("/resend-code", limiter(20, "Trop de demandes. Réessayez plus tard."), resendCode);

export default router;
