import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';

export const FREE_SHIPPING_THRESHOLD = 1999;
export const STANDARD_SHIPPING_FEE = 149;

export const computeShippingFee = (subtotal) => {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
};

export const resolveOrderPricing = async ({ items, couponCode }) => {
  if (!Array.isArray(items) || items.length === 0) {
    const error = new Error('Your shopping bag is empty.');
    error.statusCode = 400;
    throw error;
  }

  const productIds = [...new Set(items.map((i) => String(i.productId || i.product?._id || i.product)))];
  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const requestedTotalsByProduct = new Map();
  const normalizedItems = [];

  for (const raw of items) {
    const productId = String(raw.productId || raw.product?._id || raw.product || '');
    const product = productMap.get(productId);
    if (!product) {
      const error = new Error('One or more items in your bag are no longer available.');
      error.statusCode = 400;
      throw error;
    }

    const quantity = Number(raw.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      const error = new Error(`Invalid quantity selected for ${product.name}.`);
      error.statusCode = 400;
      throw error;
    }

    const size = String(raw.size || '').trim();
    const color = String(raw.color || '').trim();
    if (!size || !product.sizes.includes(size)) {
      const error = new Error(`Please select a valid size for ${product.name}.`);
      error.statusCode = 400;
      throw error;
    }
    const validColor = product.colors.find((c) => c.name.toLowerCase() === color.toLowerCase());
    if (!color || !validColor) {
      const error = new Error(`Please select a valid colour for ${product.name}.`);
      error.statusCode = 400;
      throw error;
    }

    const aggQty = (requestedTotalsByProduct.get(productId) || 0) + quantity;
    if (product.stock <= 0) {
      const error = new Error(`${product.name} is currently out of stock.`);
      error.statusCode = 400;
      error.code = 'OUT_OF_STOCK';
      throw error;
    }
    if (aggQty > product.stock) {
      const error = new Error(
        `Only ${product.stock} unit${product.stock === 1 ? '' : 's'} of ${product.name} available in stock.`
      );
      error.statusCode = 400;
      error.code = 'INSUFFICIENT_STOCK';
      throw error;
    }
    requestedTotalsByProduct.set(productId, aggQty);

    normalizedItems.push({
      product: product._id,
      name: product.name,
      image: product.images[0],
      sku: product.sku,
      size,
      color: validColor.name,
      quantity,
      price: product.price,
    });
  }

  const subtotal = normalizedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  let appliedCouponCode = null;
  let discountPercent = 0;
  let discountAmount = 0;

  if (couponCode && String(couponCode).trim()) {
    const cleanCode = String(couponCode).trim().toUpperCase();
    const coupon = await Coupon.findOne({ code: cleanCode, isActive: true });
    if (!coupon) {
      const error = new Error(`Coupon code "${cleanCode}" is invalid or expired.`);
      error.statusCode = 400;
      throw error;
    }
    if (subtotal < (coupon.minOrderAmount || 0)) {
      const error = new Error(
        `Coupon "${cleanCode}" requires a minimum order of ₹${coupon.minOrderAmount}.`
      );
      error.statusCode = 400;
      throw error;
    }
    appliedCouponCode = coupon.code;
    discountPercent = coupon.discountPercent;
    discountAmount = Math.round((subtotal * discountPercent) / 100);
  }

  const shippingAmount = computeShippingFee(subtotal);
  const totalAmount = Math.max(0, subtotal - discountAmount + shippingAmount);

  return {
    items: normalizedItems,
    requestedTotalsByProduct,
    subtotal,
    couponCode: appliedCouponCode,
    discountPercent,
    discountAmount,
    shippingAmount,
    totalAmount,
  };
};
