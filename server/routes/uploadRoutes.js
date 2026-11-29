import { Router } from 'express';
import { handleImageUpload } from '../controllers/uploadController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { uploadProductImage } from '../middleware/uploadMiddleware.js';

const router = Router();

router.post(
  '/',
  protect,
  authorize('admin'),
  uploadProductImage.single('image'),
  handleImageUpload
);

export default router;
