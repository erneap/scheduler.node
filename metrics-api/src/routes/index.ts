import express from 'express';
import missionRoutes from './mission.routes';
import outageRoutes from './outage.routes';

const router = express.Router();

router.use('', missionRoutes);
router.use('', outageRoutes);

export default router;