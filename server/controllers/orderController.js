import crypto from 'crypto';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import User from '../models/User.js';
import {
  getRazorpayClient,
  getRazorpayPublicKey,
  isRazorpayConfigured,
} from '../config/razorpay.js';
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  resolveOrderPricing,
} from '../utils/pricing.js';
import { validateShippingAddress } from '../utils/validators.js';
import { emitOrderUpdate } from '../utils/websocket.js';

const generateOrderNumber = () => {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const randPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `AT09-${datePart}-${randPart}`;
};

const deductStockAtomically = async (requestedTotalsByProduct) => {
  const decremented = [];
  try {
    for (const [productId, qty] of requestedTotalsByProduct.entries()) {
      const updated = await Product.findOneAndUpdate(
        { _id: productId, stock: { $gte: qty } },
        { $inc: { stock: -qty, popularity: qty } },
        { new: true }
      );
      if (!updated) {
        const prod = await Product.findById(productId);
        const err = new Error(
          `${prod ? prod.name : 'Selected item'} does not have enough stock left.`
        );
        err.statusCode = 409;
        err.code = 'INSUFFICIENT_STOCK';
        throw err;
      }
      decremented.push([productId, qty]);
    }
  } catch (err) {
    // Roll back any stock already decremented in this batch
    for (const [productId, qty] of decremented) {
      await Product.findByIdAndUpdate(productId, { $inc: { stock: qty, popularity: -qty } });
    }
    throw err;
  }
};

export const getCheckoutConfig = async (req, res) => {
  res.json({
    razorpayConfigured: isRazorpayConfigured(),
    keyId: getRazorpayPublicKey(),
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    standardShippingFee: STANDARD_SHIPPING_FEE,
  });
};

export const validateCoupon = async (req, res, next) => {
  try {
    const { code, items, subtotal: rawSubtotal } = req.body;
    if (!code || !String(code).trim()) {
      return res.status(400).json({ message: 'Please enter a coupon code.' });
    }

    const cleanCode = String(code).trim().toUpperCase();
    const coupon = await Coupon.findOne({ code: cleanCode, isActive: true });
    if (!coupon) {
      return res.status(404).json({ message: `Coupon "${cleanCode}" is invalid or inactive.` });
    }

    let authoritativeSubtotal = Number(rawSubtotal) || 0;
    if (Array.isArray(items) && items.length > 0) {
      const pricing = await resolveOrderPricing({ items, couponCode: cleanCode });
      return res.json({
        valid: true,
        code: coupon.code,
        discountPercent: coupon.discountPercent,
        discountAmount: pricing.discountAmount,
        subtotal: pricing.subtotal,
        shippingAmount: pricing.shippingAmount,
        totalAmount: pricing.totalAmount,
        description: coupon.description,
      });
    }

    if (authoritativeSubtotal < (coupon.minOrderAmount || 0)) {
      return res.status(400).json({
        message: `Coupon "${cleanCode}" requires a minimum order of ₹${coupon.minOrderAmount}.`,
      });
    }

    const discountAmount = Math.round((authoritativeSubtotal * coupon.discountPercent) / 100);
    res.json({
      valid: true,
      code: coupon.code,
      discountPercent: coupon.discountPercent,
      discountAmount,
      description: coupon.description,
    });
  } catch (err) {
    next(err);
  }
};

export const createCheckoutOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, paymentMethod, couponCode } = req.body;

    if (!['razorpay', 'cod'].includes(paymentMethod)) {
      return res.status(400).json({ message: 'Please choose a valid payment method.' });
    }

    const addressError = validateShippingAddress(shippingAddress);
    if (addressError) {
      return res.status(400).json({ message: addressError });
    }

    const pricing = await resolveOrderPricing({ items, couponCode });
    const orderNumber = generateOrderNumber();

    const cleanAddress = {
      fullName: String(shippingAddress.fullName).trim(),
      phone: String(shippingAddress.phone).trim(),
      email: String(shippingAddress.email).trim().toLowerCase(),
      street: String(shippingAddress.street).trim(),
      city: String(shippingAddress.city).trim(),
      state: String(shippingAddress.state).trim(),
      pinCode: String(shippingAddress.pinCode).trim(),
    };

    if (paymentMethod === 'razorpay') {
      const razorpay = getRazorpayClient();
      if (!razorpay) {
        return res.status(503).json({
          code: 'RAZORPAY_NOT_CONFIGURED',
          message:
            'Razorpay test credentials (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET) are not configured on the backend. Configure them in server/.env or select Cash on Delivery.',
        });
      }

      const rzpOrder = await razorpay.orders.create({
        amount: Math.round(pricing.totalAmount * 100),
        currency: 'INR',
        receipt: orderNumber,
        notes: {
          orderNumber,
          customerId: String(req.user._id),
          customerEmail: cleanAddress.email,
        },
      });

      const order = await Order.create({
        orderNumber,
        user: req.user._id,
        items: pricing.items,
        shippingAddress: cleanAddress,
        couponCode: pricing.couponCode,
        discountPercent: pricing.discountPercent,
        subtotal: pricing.subtotal,
        discountAmount: pricing.discountAmount,
        shippingAmount: pricing.shippingAmount,
        totalAmount: pricing.totalAmount,
        paymentMethod: 'razorpay',
        paymentStatus: 'pending',
        orderStatus: 'Order placed',
        stockDeducted: false,
        razorpayOrderId: rzpOrder.id,
        statusHistory: [
          { status: 'Order placed', note: 'Awaiting Razorpay payment verification' },
        ],
      });

      emitOrderUpdate(order, 'order:created');

      return res.status(201).json({
        order,
        razorpayOrder: {
          id: rzpOrder.id,
          amount: rzpOrder.amount,
          currency: rzpOrder.currency,
          keyId: getRazorpayPublicKey(),
        },
      });
    }

    // Cash on Delivery path
    await deductStockAtomically(pricing.requestedTotalsByProduct);

    const order = await Order.create({
      orderNumber,
      user: req.user._id,
      items: pricing.items,
      shippingAddress: cleanAddress,
      couponCode: pricing.couponCode,
      discountPercent: pricing.discountPercent,
      subtotal: pricing.subtotal,
      discountAmount: pricing.discountAmount,
      shippingAmount: pricing.shippingAmount,
      totalAmount: pricing.totalAmount,
      paymentMethod: 'cod',
      paymentStatus: 'pending',
      orderStatus: 'Order placed',
      stockDeducted: true,
      statusHistory: [{ status: 'Order placed', note: 'Cash on Delivery confirmed' }],
    });

    await User.findByIdAndUpdate(req.user._id, { $set: { cart: [] } });
    emitOrderUpdate(order, 'order:created');

    return res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
};

export const verifyRazorpayPayment = async (req, res, next) => {
  try {
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: 'Incomplete Razorpay payment verification payload.' });
    }

    if (!isRazorpayConfigured()) {
      return res.status(503).json({
        code: 'RAZORPAY_NOT_CONFIGURED',
        message: 'Razorpay credentials are missing on the server.',
      });
    }

    const order = await Order.findOne({ _id: orderId, user: req.user._id });
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    // Idempotent check for duplicate verification callbacks
    if (order.paymentStatus === 'paid' && order.razorpayPaymentId === razorpay_payment_id) {
      return res.json({ order, alreadyVerified: true });
    }

    if (order.razorpayOrderId !== razorpay_order_id) {
      order.paymentStatus = 'failed';
      order.paymentFailureReason = 'Razorpay order ID mismatch.';
      await order.save();
      return res.status(400).json({ message: 'Payment order ID mismatch.' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET.trim())
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const sigBuf = Buffer.from(String(razorpay_signature), 'utf8');
    const expBuf = Buffer.from(expectedSignature, 'utf8');
    const isSignatureValid =
      sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);

    if (!isSignatureValid) {
      order.paymentStatus = 'failed';
      order.paymentFailureReason = 'Invalid cryptographic payment signature.';
      await order.save();
      return res.status(400).json({
        message: 'Payment signature verification failed. Order has not been marked as paid.',
      });
    }

    // Deduct stock only once upon verified payment
    if (!order.stockDeducted) {
      const productQtyMap = new Map();
      for (const item of order.items) {
        const pid = String(item.product);
        productQtyMap.set(pid, (productQtyMap.get(pid) || 0) + item.quantity);
      }
      await deductStockAtomically(productQtyMap);
      order.stockDeducted = true;
    }

    order.paymentStatus = 'paid';
    order.razorpayPaymentId = razorpay_payment_id;
    order.razorpaySignature = razorpay_signature;
    order.paymentFailureReason = null;
    order.paidAt = new Date();
    order.statusHistory.push({
      status: order.orderStatus,
      note: `Razorpay payment verified (${razorpay_payment_id})`,
    });

      await order.save();
      await User.findByIdAndUpdate(req.user._id, { $set: { cart: [] } });
      emitOrderUpdate(order, 'order:payment_updated');

      return res.json({ order });
  } catch (err) {
    next(err);
  }
};

export const recordRazorpayFailure = async (req, res, next) => {
  try {
    const { orderId, reason } = req.body;
    const order = await Order.findOne({ _id: orderId, user: req.user._id });
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }
    if (order.paymentStatus === 'paid') {
      return res.json({ order, message: 'Order is already paid.' });
    }

    order.paymentStatus = 'failed';
    order.paymentFailureReason = reason || 'Payment was cancelled or declined.';
    order.statusHistory.push({
      status: order.orderStatus,
      note: order.paymentFailureReason,
    });
    await order.save();
    emitOrderUpdate(order, 'order:payment_updated');

    res.json({ order });
  } catch (err) {
    next(err);
  }
};

export const handleRazorpayWebhook = async (req, res, next) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
    if (!webhookSecret) {
      return res.status(501).json({ message: 'Razorpay webhook secret not configured.' });
    }

    const signature = req.headers['x-razorpay-signature'];
    const rawBody = req.rawBody;
    if (!signature || !rawBody) {
      return res.status(400).json({ message: 'Missing webhook signature or payload.' });
    }

    const expected = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    const sigBuf = Buffer.from(String(signature), 'utf8');
    const expBuf = Buffer.from(expected, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return res.status(400).json({ message: 'Invalid webhook signature.' });
    }

    const event = req.body;
    if (event.event === 'payment.captured') {
      const paymentEntity = event.payload?.payment?.entity;
      if (paymentEntity?.order_id) {
        const order = await Order.findOne({ razorpayOrderId: paymentEntity.order_id });
        if (order && order.paymentStatus !== 'paid') {
          if (!order.stockDeducted) {
            const productQtyMap = new Map();
            for (const item of order.items) {
              const pid = String(item.product);
              productQtyMap.set(pid, (productQtyMap.get(pid) || 0) + item.quantity);
            }
            await deductStockAtomically(productQtyMap);
            order.stockDeducted = true;
          }
          order.paymentStatus = 'paid';
          order.razorpayPaymentId = paymentEntity.id;
          order.paidAt = new Date();
          order.statusHistory.push({
            status: order.orderStatus,
            note: `Payment captured via webhook (${paymentEntity.id})`,
          });
          await order.save();
          await User.findByIdAndUpdate(order.user, { $set: { cart: [] } });
          emitOrderUpdate(order, 'order:payment_updated');
        }
      }
    }

    res.json({ received: true });
  } catch (err) {
    next(err);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }
    const isOwner = String(order.user?._id || order.user) === String(req.user._id);
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You are not authorized to view this order.' });
    }
    res.json({ order });
  } catch (err) {
    next(err);
  }
};
