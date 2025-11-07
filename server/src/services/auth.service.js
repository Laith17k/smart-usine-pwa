import pool from "../config/database.js";
import { createTokens, hashRefreshToken, compareRefreshToken } from "../utils/tokens.js";

const normalizeEmail = (email = "") => email.trim().toLowerCase();

export const findUserByEmail = async (email) => {
  const [rows] = await pool.query(
    `SELECT
        id,
        name,
        email,
        password AS password_hash,
        is_verified,
        verification_code,
        verification_code_created_at,
        refresh_token_hash
      FROM users
      WHERE email = ?
      LIMIT 1`,
    [normalizeEmail(email)]
  );
  if (!rows[0]) return null;
  const {
    id,
    name,
    email: storedEmail,
    password_hash: passwordHash,
    is_verified: isVerified,
    verification_code: verificationCode,
    verification_code_created_at: verificationCodeCreatedAt,
    refresh_token_hash: refreshTokenHash
  } = rows[0];
  return {
    id,
    name,
    email: storedEmail,
    password_hash: passwordHash,
    is_verified: isVerified,
    verification_code: verificationCode,
    verification_code_created_at: verificationCodeCreatedAt,
    refresh_token_hash: refreshTokenHash
  };
};

export const createUser = async ({ name, email, passwordHash }) => {
  const normalizedEmail = normalizeEmail(email);
  const [result] = await pool.execute(
    "INSERT INTO users (name, email, password, is_verified) VALUES (?, ?, ?, 0)",
    [name.trim(), normalizedEmail, passwordHash]
  );
  return { id: result.insertId, name: name.trim(), email: normalizedEmail };
};

export const updateUserPasswordHash = async ({ userId, passwordHash }) => {
  await pool.execute(
    "UPDATE users SET password = ? WHERE id = ?",
    [passwordHash, userId]
  );
};

export const storeVerificationCode = async (userId, code) => {
  await pool.execute(
    "UPDATE users SET verification_code = ?, verification_code_created_at = NOW() WHERE id = ?",
    [code, userId]
  );
};

export const verifyAccount = async ({ email, code }) => {
  const user = await findUserByEmail(email);
  if (!user) return { status: 404, message: "Utilisateur introuvable." };

  const [rows] = await pool.query(
    "SELECT verification_code, verification_code_created_at FROM users WHERE id = ? LIMIT 1",
    [user.id]
  );
  const stored = rows[0]?.verification_code;
  const createdAt = rows[0]?.verification_code_created_at
    ? new Date(rows[0].verification_code_created_at)
    : null;

  if (!stored || stored !== code) {
    return { status: 400, message: "Code invalide ou expiré." };
  }

  if (createdAt) {
    const ageMs = Date.now() - createdAt.getTime();
    const maxAgeMs = 15 * 60 * 1000; // 15 minutes
    if (ageMs > maxAgeMs) {
      return { status: 400, message: "Code invalide ou expiré." };
    }
  }

  await pool.execute(
    "UPDATE users SET is_verified = 1, verification_code = NULL, verification_code_created_at = NULL WHERE id = ?",
    [user.id]
  );

  return { status: 200, user };
};

export const prepareLoginCode = async (userId, code) => {
  await pool.execute(
    "UPDATE users SET login_code = ?, login_code_created_at = NOW() WHERE id = ?",
    [code, userId]
  );
};

export const validateLoginCode = async ({ email, code }) => {
  const user = await findUserByEmail(email);
  if (!user) {
    return { status: 404, message: "Utilisateur introuvable." };
  }

  const [rows] = await pool.query(
    "SELECT login_code FROM users WHERE id = ? LIMIT 1",
    [user.id]
  );
  const stored = rows[0]?.login_code;
  if (!stored || stored !== code) {
    return { status: 400, message: "Code invalide ou expiré." };
  }

  await pool.execute(
    "UPDATE users SET login_code = NULL, login_code_created_at = NULL WHERE id = ?",
    [user.id]
  );

  return { status: 200, user };
};

export const persistRefreshToken = async ({ userId, refreshToken }) => {
  const hash = await hashRefreshToken(refreshToken);
  await pool.execute(
    "UPDATE users SET refresh_token_hash = ? WHERE id = ?",
    [hash, userId]
  );
};

export const revokeRefreshToken = async ({ userId }) => {
  await pool.execute(
    "UPDATE users SET refresh_token_hash = NULL WHERE id = ?",
    [userId]
  );
};

export const findUserByRefreshToken = async ({ refreshToken }) => {
  const [rows] = await pool.query(
    "SELECT id, name, email, refresh_token_hash FROM users WHERE refresh_token_hash IS NOT NULL"
  );

  for (const row of rows) {
    if (await compareRefreshToken(refreshToken, row.refresh_token_hash)) {
      return { id: row.id, name: row.name, email: row.email };
    }
  }
  return null;
};

export const generateAuthPayload = async ({ user }) => {
  const { accessToken, refreshToken } = await createTokens(user);
  await persistRefreshToken({ userId: user.id, refreshToken });
  return { accessToken, refreshToken };
};
