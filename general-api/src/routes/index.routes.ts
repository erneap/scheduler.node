import express from 'express';
import logRoutes from './logsRoutes';
import noticeRoutes from './noticeRoutes';
import printRoutes from './printRoutes';
import purgeRoutes from './purge.routes';

const router = express.Router();

router.use('', logRoutes);
router.use('', noticeRoutes);
router.use('', printRoutes);
router.use('', purgeRoutes);

export default router;