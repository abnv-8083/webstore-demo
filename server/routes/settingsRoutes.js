import { Router } from 'express';
import { getThemeSettings } from '../controllers/settingsController.js';

const router = Router();

router.get('/theme', getThemeSettings);

export default router;
