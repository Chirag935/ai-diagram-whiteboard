import { Router } from 'express';
import aiController from '../controllers/aiController';

const router = Router();

router.post('/clean', aiController.clean.bind(aiController));

export default router;
