import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
dotenv.config();

import authRoutes from "./api/auth.js";
import daliRoutes from "./api/dali.js";

const app = express();
app.use(helmet());
app.use(cors({ origin: "http://localhost:1234", credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(compression());

app.use("/api/auth", authRoutes);
app.use("/api/dali", daliRoutes);

app.get("/health", (req, res) => res.json({ status: "OK" }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`🚀 Smart Usine API running on port ${PORT}`));
