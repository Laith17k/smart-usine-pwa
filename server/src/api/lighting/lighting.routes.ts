import { Router } from 'express';
import { knxService } from '../../services/knx.service';
import { daliService } from '../../services/dali.service';
import { generateETSXml } from '../../utils/ets-xml-generator';

const router = Router();

// KNX Zones
router.get('/zones', (req, res) => res.json(knxService.getZones()));
router.post('/zones', (req, res) => {
    // Mock creation
    res.status(201).json({ message: 'Zone created' });
});
router.put('/zones/:id', (req, res) => {
    const updated = knxService.updateZone(req.params.id, req.body);
    if (updated) {
        res.json(updated);
    } else {
        res.status(404).json({ message: 'Zone not found' });
    }
});

// Scenes
router.get('/scenes', (req, res) => res.json([
    { id: 'morning', name: 'Morning Start' },
    { id: 'shutdown', name: 'Emergency Shutdown' }
]));

// DALI
router.get('/dali', (req, res) => res.json(daliService.getDevices()));
router.put('/dali/all', (req, res) => {
    const updated = daliService.setAll(req.body.value);
    res.json(updated);
});
router.put('/dali/:id', (req, res) => {
    const updated = daliService.setDimming(req.params.id, req.body.value);
    if (updated) {
        res.json(updated);
    } else {
        res.status(404).json({ message: 'Device not found' });
    }
});

router.put('/dali/:id/lamps/:lampId', (req, res) => {
    const updated = daliService.setLampValue(req.params.id, req.params.lampId, req.body.value);
    if (updated) {
        res.json(updated);
    } else {
        res.status(404).json({ message: 'Lamp not found' });
    }
});

// Route d'export ETS .knxproj
router.get('/export/ets-xml', async (req, res) => {
    try {
        const { generateKNXProj } = await import('../../utils/ets-xml-generator');
        const filepath = await generateKNXProj();
        res.download(filepath, 'SmartUsine_Project.knxproj');
    } catch (error) {
        console.error('Export error:', error);
        res.status(500).json({ message: 'Export failed' });
    }
});

export default router;
