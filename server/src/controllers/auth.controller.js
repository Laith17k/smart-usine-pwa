import bcrypt from "bcryptjs";
import {
  findUserByEmail,
  createUser,
  storeVerificationCode,
  verifyAccount,
  prepareLoginCode,
  validateLoginCode,
  generateAuthPayload,
  findUserByRefreshToken,
  revokeRefreshToken
} from "../services/auth.service.js";
import { enqueueEmailJob } from "../services/queue.service.js";

const isValidPassword = (password) => typeof password === "string" && password.length >= 6;
const isValidName = (name) => typeof name === "string" && name.trim().length >= 2;
const isValidEmail = (email) => /\S+@\S+\.\S+/.test(email ?? "");

const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};

    if (!isValidName(name) || !isValidEmail(email) || !isValidPassword(password)) {
      return res.status(400).json({ message: "Nom, email ou mot de passe invalide." });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ message: "Un compte existe déjà avec cet email." });
    }

    console.log(`[Register] Nouvelle inscription: ${email}`);
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await createUser({ name, email, passwordHash });
    const code = generateOtp();
    console.log(`[Register] Code OTP généré: ${code} (à retirer en production)`);
    await storeVerificationCode(user.id, code);
    console.log("[Register] Ajout job email à la queue");
    await enqueueEmailJob({ email: user.email, code, context: "verification" });

    console.log(`[Register] ✓ Inscription réussie pour: ${email}`);
    return res.status(201).json({
      message: "Inscription réussie. Un code de vérification a été envoyé à votre email.",
      email: user.email
    });
  } catch (error) {
    console.error("[auth/register] erreur lors de l'inscription:", error);
    next(error);
  }
};

export const verifyCode = async (req, res, next) => {
  try {
    const { email, code } = req.body || {};

    if (!isValidEmail(email) || !/^\d{6}$/.test(code ?? "")) {
      return res.status(400).json({ message: "Code invalide ou expiré." });
    }

    const result = await verifyAccount({ email, code });
    if (result.status !== 200) {
      return res.status(result.status).json({ message: result.message });
    }

    return res.status(200).json({
      message: "Compte vérifié avec succès. Vous pouvez maintenant vous connecter."
    });
  } catch (error) {
    console.error("[auth/verify-code] erreur de vérification:", error);
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!isValidEmail(email) || !isValidPassword(password)) {
      return res.status(400).json({ message: "Email ou mot de passe invalide." });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: "Identifiants incorrects." });
    }

    let match = false;
    if (user.password_hash) {
      match = await bcrypt.compare(password, user.password_hash);
    }

    if (!match) {
      return res.status(401).json({ message: "Identifiants incorrects." });
    }

    if (!user.is_verified) {
      return res.status(403).json({ message: "Compte non vérifié. Merci de valider votre email." });
    }

    const code = generateOtp();
    await prepareLoginCode(user.id, code);
    await enqueueEmailJob({ email: user.email, code, context: "login" });

    return res.status(200).json({
      message: "Code de connexion envoyé par email.",
      email: user.email,
      requiresCode: true
    });
  } catch (error) {
    console.error("[auth/login] erreur de connexion:", error);
    next(error);
  }
};

export const confirmLogin = async (req, res, next) => {
  try {
    const { email, code } = req.body || {};

    if (!isValidEmail(email) || !/^\d{6}$/.test(code ?? "")) {
      return res.status(400).json({ message: "Code invalide ou expiré." });
    }

    const result = await validateLoginCode({ email, code });
    if (result.status !== 200) {
      return res.status(result.status).json({ message: result.message });
    }

    const tokens = await generateAuthPayload({ user: result.user });

    res.cookie("refreshToken", tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/api/auth/refresh-token",
      maxAge: 30 * 24 * 60 * 60 * 1000
    });

    return res.status(200).json({
      message: "Connexion confirmée.",
      token: tokens.accessToken,
      user: {
        id: result.user.id,
        name: result.user.name,
        email: result.user.email
      }
    });
  } catch (error) {
    console.error("[auth/confirm-login] erreur:", error);
    next(error);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({ message: "Refresh token manquant." });
    }

    const user = await findUserByRefreshToken({ refreshToken });
    if (!user) {
      res.clearCookie("refreshToken");
      return res.status(401).json({ message: "Session expirée. Merci de vous reconnecter." });
    }

    const tokens = await generateAuthPayload({ user });
    res.cookie("refreshToken", tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/api/auth/refresh-token",
      maxAge: 30 * 24 * 60 * 60 * 1000
    });

    return res.json({
      message: "Token renouvelé.",
      token: tokens.accessToken
    });
  } catch (error) {
    console.error("[auth/refresh-token] erreur:", error);
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      return res.json({ message: "Déconnexion réussie." });
    }

    const user = await findUserByRefreshToken({ refreshToken });
    if (user) {
      await revokeRefreshToken({ userId: user.id });
    }

    res.clearCookie("refreshToken");
    return res.json({ message: "Déconnexion réussie." });
  } catch (error) {
    console.error("[auth/logout] erreur:", error);
    next(error);
  }
};

export const resendCode = async (req, res, next) => {
  try {
    const { email, purpose = "verification" } = req.body || {};

    if (!isValidEmail(email)) {
      return res.status(400).json({ message: "Email invalide." });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ message: "Utilisateur introuvable." });
    }

    if (purpose === "verification" && user.is_verified) {
      return res.status(400).json({ message: "Compte déjà vérifié." });
    }

    const code = generateOtp();
    if (purpose === "login") {
      await prepareLoginCode(user.id, code);
    } else {
      await storeVerificationCode(user.id, code);
    }

    await enqueueEmailJob({ email: user.email, code, context: purpose });

    return res.json({ message: "Nouveau code envoyé." });
  } catch (error) {
    console.error("[auth/resend-code] erreur:", error);
    next(error);
  }
};
