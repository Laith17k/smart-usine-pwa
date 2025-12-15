// server/src/app.js
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";

// Routes API
import authRouter from "../api/auth.js";
import daliRoutes from "../api/dali.js";

const app = express();

app.use(cors({
  origin: process.env.CORS_ORIGIN || "http://localhost:5174",
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());
app.use(helmet());

// === ROUTES EXISTANTES ===
app.use("/api/auth", authRouter);

// === ROUTE DALI (Simulation) ===
app.use("/api/lighting/dali", daliRoutes);
// Alias plus court pour compatibilité frontend
app.use("/api/dali", daliRoutes);

// === TEST DE SANTÉ ===
app.get("/health", (_req, res) => {
  res.json({ ok: true, ts: Date.now() });
});

export default app;
