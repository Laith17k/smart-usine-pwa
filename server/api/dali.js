import express from "express";
import { getDaliState, setDaliLight, applyScene } from "../services/daliSim.js";

const router = express.Router();

// Santé du module
router.get("/health", (_req, res) => res.json({ ok: true }));

// État complet { lights, consommation, luminosite }
router.get("/state", (_req, res) => {
  try {
    return res.json(getDaliState());
  } catch (e) {
    console.error("[DALI] /state error:", e);
    return res.status(500).json({ error: "DALI state error" });
  }
});

// Liste simple des luminaires (tableau)
router.get("/lights", (_req, res) => {
  try {
    const { lights } = getDaliState();
    return res.json(lights);
  } catch (e) {
    console.error("[DALI] /lights error:", e);
    return res.status(500).json({ error: "DALI lights error" });
  }
});

// ✅ Statistiques demandées par le frontend
router.get("/statistics", (_req, res) => {
  try {
    const { lights, consommation, luminosite } = getDaliState();
    const totalLights = lights.length;
    const activeLights = lights.filter(l => l.state === "ON").length;

    return res.json({
      totalLights,
      activeLights,
      avgBrightness: luminosite,   // moyenne %
      consumption: consommation,   // kWh approx
    });
  } catch (e) {
    console.error("[DALI] /statistics error:", e);
    return res.status(500).json({ error: "DALI statistics error" });
  }
});

// Modifier un luminaire
router.post("/set", (req, res) => {
  try {
    const { id, state, brightness } = req.body || {};
    const updated = setDaliLight(id, { state, brightness });
    if (!updated) return res.status(404).json({ error: "Light not found" });
    return res.json(updated);
  } catch (e) {
    console.error("[DALI] /set error:", e);
    return res.status(500).json({ error: "DALI set error" });
  }
});

// Appliquer une scène (production|maintenance|eco|off ou 1..4)
router.post("/scene/:scene", (req, res) => {
  try {
    return res.json(applyScene(req.params.scene));
  } catch (e) {
    console.error("[DALI] /scene error:", e);
    return res.status(500).json({ error: "DALI scene error" });
  }
});

export default router;
