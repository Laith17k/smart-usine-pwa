// server/api/dali.js
import express from 'express';
import { getAllLights, toggleLight, setBrightness } from '../src/services/daliMock.js';

const router = express.Router();

router.get('/lights', async (req, res) => {
  res.json(getAllLights());
});

router.post('/lights/:id/toggle', async (req, res) => {
  const { id } = req.params;
  const { on } = req.body;
  const result = toggleLight(id, on);
  if (!result) return res.status(404).json({ error: 'Lampe non trouvée' });
  res.json(result);
});

router.post('/lights/:id/brightness', async (req, res) => {
  const { id } = req.params;
  const { brightness } = req.body;
  const result = setBrightness(id, brightness);
  if (!result) return res.status(404).json({ error: 'Lampe non trouvée' });
  res.json(result);
});

export default router;
