/**
 * Auth API routes for Smart Usine
 * Mode: DEV (mock JWT system)
 * Compatible avec le frontend AuthContext + authService.js
 */

import express from "express";
import { sendVerificationEmail } from "../services/emailService.js";

const router = express.Router();

/**
 * Mock users for development
 * (Remplace par ta base SQL plus tard)
 */
const users = [
  {
    id: 1,
    name: "Admin Demo",
    email: "admin@smartusine.local",
    password: "123456",
    role: "admin",
    isVerified: true,
    verificationCode: null,
    verificationExpiresAt: null,
  },
  {
    id: 2,
    name: "Operator Demo",
    email: "operator@smartusine.local",
    password: "123456",
    role: "operator",
    isVerified: true,
    verificationCode: null,
    verificationExpiresAt: null,
  },
];

let nextUserId = users.length + 1;
const CODE_TTL_MS = 10 * 60 * 1000;

const normalizeEmail = (email = "") => email.trim().toLowerCase();

const serializeUser = (user) => {
  const { verificationCode, verificationExpiresAt, ...safeUser } = user;
  return safeUser;
};

const generateVerificationCode = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

const assignVerificationCode = (user) => {
  user.verificationCode = generateVerificationCode();
  user.verificationExpiresAt = Date.now() + CODE_TTL_MS;
  return user.verificationCode;
};

/**
 * POST /api/auth/signup
 * Crée un compte et envoie un code par e-mail
 */
router.post("/signup", async (req, res) => {
  const { name, email, password } = req.body || {};

  if (!name || !email || !password) {
    return res.status(400).json({ error: "Nom, email et mot de passe sont requis." });
  }

  const normalizedEmail = normalizeEmail(email);
  let user = users.find((u) => normalizeEmail(u.email) === normalizedEmail);

  if (user && user.isVerified) {
    return res
      .status(409)
      .json({ error: "Un compte existe déjà avec cette adresse e-mail." });
  }

  if (user) {
    // utilisateur non vérifié : on met à jour les infos
    user.name = name;
    user.password = password;
  } else {
    user = {
      id: nextUserId++,
      name,
      email: normalizedEmail,
      password,
      role: "operator",
      isVerified: false,
      verificationCode: null,
      verificationExpiresAt: null,
    };
    users.push(user);
  }

  const code = assignVerificationCode(user);

  try {
    await sendVerificationEmail({ to: normalizedEmail, code });
  } catch (error) {
    console.error("[auth] sendVerificationEmail failed", error);
    return res
      .status(502)
      .json({ error: "Impossible d'envoyer le code de vérification. Réessayez plus tard." });
  }

  return res.status(201).json({
    message: "Compte créé. Un code de vérification vous a été envoyé par e-mail.",
    email: normalizedEmail,
  });
});

/**
 * POST /api/auth/verify-code
 * Vérifie le code reçu par e-mail
 */
router.post("/verify-code", (req, res) => {
  const { email, code } = req.body || {};

  if (!email || !code) {
    return res.status(400).json({ error: "Email et code sont requis." });
  }

  const normalizedEmail = normalizeEmail(email);
  const user = users.find((u) => normalizeEmail(u.email) === normalizedEmail);

  if (!user) {
    return res.status(404).json({ error: "Utilisateur introuvable." });
  }

  if (!user.verificationCode || !user.verificationExpiresAt) {
    return res.status(400).json({ error: "Aucun code en attente pour cet utilisateur." });
  }

  if (user.verificationExpiresAt < Date.now()) {
    return res.status(410).json({ error: "Le code a expiré. Demandez un nouveau code." });
  }

  if (user.verificationCode !== code) {
    return res.status(400).json({ error: "Code de vérification invalide." });
  }

  user.isVerified = true;
  user.verificationCode = null;
  user.verificationExpiresAt = null;

  return res.json({
    message: "Compte vérifié. Vous pouvez maintenant vous connecter.",
    email: normalizedEmail,
  });
});

/**
 * POST /api/auth/resend-code
 * Réenvoie un code de vérification
 */
router.post("/resend-code", async (req, res) => {
  const { email } = req.body || {};

  if (!email) {
    return res.status(400).json({ error: "Email requis." });
  }

  const normalizedEmail = normalizeEmail(email);
  const user = users.find((u) => normalizeEmail(u.email) === normalizedEmail);

  if (!user) {
    return res.status(404).json({ error: "Utilisateur introuvable." });
  }

  if (user.isVerified) {
    return res.status(409).json({ error: "Ce compte est déjà vérifié." });
  }

  const code = assignVerificationCode(user);

  try {
    await sendVerificationEmail({ to: normalizedEmail, code });
  } catch (error) {
    console.error("[auth] resend verification email failed", error);
    return res
      .status(502)
      .json({ error: "Impossible d'envoyer un nouveau code. Réessayez plus tard." });
  }

  return res.json({
    message: "Un nouveau code de vérification vient d'être envoyé.",
    email: normalizedEmail,
  });
});

/**
 * Génération de token (fake JWT en dev)
 */
function createFakeToken(user) {
  return Buffer.from(
    JSON.stringify({
      id: user.id,
      email: user.email,
      role: user.role,
      issuedAt: Date.now(),
    })
  ).toString("base64");
}

/**
 * POST /api/auth/login
 * Simule une connexion utilisateur
 */
router.post("/login", (req, res) => {
  const { email, password } = req.body || {};
  const normalizedEmail = normalizeEmail(email);

  const user = users.find(
    (u) => normalizeEmail(u.email) === normalizedEmail && u.password === password
  );

  if (!user) {
    return res.status(401).json({ error: "Email ou mot de passe invalide" });
  }

  if (!user.isVerified) {
    return res.status(403).json({
      error: "Compte non vérifié. Veuillez confirmer votre adresse e-mail.",
    });
  }

  const accessToken = createFakeToken(user);

  res.cookie("access_token", accessToken, {
    httpOnly: false,
    sameSite: "lax",
    maxAge: 3600 * 1000,
  });

  return res.json({ token: accessToken, user: serializeUser(user) });
});

/**
 * POST /api/auth/refresh-token
 * Simule le rafraîchissement d'un token
 */
router.post("/refresh-token", (req, res) => {
  const existingToken = req.cookies?.access_token || null;
  let user = null;

  if (existingToken) {
    try {
      const payload = JSON.parse(Buffer.from(existingToken, "base64").toString("utf-8"));
      user = users.find((u) => u.id === payload.id);
    } catch {
      user = null;
    }
  }

  if (!user) {
    user = users.find((u) => u.isVerified) || users[0];
  }

  const newToken = createFakeToken(user);
  res.cookie("access_token", newToken, {
    httpOnly: false,
    sameSite: "lax",
    maxAge: 3600 * 1000,
  });

  return res.json({
    token: newToken,
    user: serializeUser(user),
    refreshed: true,
  });
});

/**
 * POST /api/auth/logout
 * Déconnexion utilisateur
 */
router.post("/logout", (req, res) => {
  res.clearCookie("access_token");
  return res.status(204).end();
});

export default router;
