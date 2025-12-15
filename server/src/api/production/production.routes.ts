import { Router } from 'express';

const router = Router();

let status = 'stopped'; // running, stopped, maintenance

router.get('/status', (req, res) => res.json({ status }));

router.post('/start', (req, res) => {
    status = 'running';
    res.json({ status, message: 'Production started' });
});

router.post('/stop', (req, res) => {
    status = 'stopped';
    res.json({ status, message: 'Production stopped' });
});

export default router;
