import { Router } from 'express';
import { mqttService } from '../../services/mqtt.service';

const router = Router();

router.get('/consumption', (req, res) => res.json(mqttService.getEnergyStats()));
router.get('/stats', (req, res) => res.json({
    daily: mqttService.getEnergyStats().dailyConsumption,
    monthly: 4500, // Mock
    peak: 2400 // Mock
}));

export default router;
