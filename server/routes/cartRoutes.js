import { Router } from 'express';
import { getCart, syncCart, replaceCart, clearCart } from '../controllers/cartController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);
router.get('/', getCart);
router.post('/sync', syncCart);
router.put('/', replaceCart);
router.delete('/', clearCart);

export default router;
