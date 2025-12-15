import { Router } from 'express';
import { alarmService } from '../../services/alarm.service';

const router = Router();

router.get('/', (req, res) => res.json(alarmService.getAlarms()));

router.post('/:id/acknowledge', (req, res) => {
    const success = alarmService.acknowledge(req.params.id);
    if (success) {
        res.json({ success: true });
    } else {
        res.status(404).json({ message: 'Alarm not found' });
    }
});

export default router;
