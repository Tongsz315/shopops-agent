import { Router } from 'express';
import apiRouter from './api';
import internalRouter from './internal';
import mcpRouter from './mcp';

const router = Router();

router.use('/api', apiRouter);
router.use('/internal', internalRouter);
router.use('/mcp', mcpRouter);

export default router;
