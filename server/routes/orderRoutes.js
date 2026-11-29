import { Router } from 'express';
import {
  getCheckoutConfig,
  validateCoupon,
  createCheckoutOrder,
  verifyRazorpayPayment,
  recordRazorpayFailure,
  handleRazorpayWebhook,
  getMyOrders,
  getOrderById,
} from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/config', getCheckoutConfig);
router.post('/validate-coupon', validateCoupon);
router.post('/webhook/razorpay', handleRazorpayWebhook);

router.use(protect);
router.post('/checkout', createCheckoutOrder);
router.post('/razorpay/verify', verifyRazorpayPayment);
router.post('/razorpay/failure', recordRazorpayFailure);
router.get('/my-orders', getMyOrders);
router.get('/:id', getOrderById);

export default router;
