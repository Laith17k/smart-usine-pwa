import jwt from "jsonwebtoken";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

const {
  JWT_SECRET,
  JWT_ACCESS_TTL = "15m",
  JWT_REFRESH_TTL = "30d"
} = process.env;

if (!JWT_SECRET) {
  throw new Error("[tokens] JWT_SECRET est requis");
}

export const createTokens = async (user) => {
  const accessToken = jwt.sign(
    { sub: user.id, email: user.email, name: user.name },
    JWT_SECRET,
    { expiresIn: JWT_ACCESS_TTL }
  );

  const refreshToken = crypto.randomBytes(48).toString("hex");
  return { accessToken, refreshToken };
};

export const hashRefreshToken = async (token) => bcrypt.hash(token, 10);

export const compareRefreshToken = async (token, hashed) => bcrypt.compare(token, hashed);
