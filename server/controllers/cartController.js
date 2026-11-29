import User from '../models/User.js';
import Product from '../models/Product.js';

const formatPopulatedCart = (cartItems = []) => {
  return cartItems
    .filter((item) => item.product)
    .map((item) => ({
      productId: String(item.product._id),
      name: item.product.name,
      slug: item.product.slug,
      price: item.product.price,
      originalPrice: item.product.originalPrice,
      image: item.product.images?.[0] || '',
      sku: item.product.sku,
      sizes: item.product.sizes,
      colors: item.product.colors,
      stock: item.product.stock,
      size: item.size,
      color: item.color,
      quantity: Math.min(item.quantity, Math.max(1, item.product.stock || 1)),
    }));
};

export const getCart = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('cart.product');
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ items: formatPopulatedCart(user.cart) });
  } catch (err) {
    next(err);
  }
};

export const syncCart = async (req, res, next) => {
  try {
    const { items = [] } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    for (const incoming of items) {
      const productId = incoming.productId;
      const product = await Product.findById(productId);
      if (!product || product.stock <= 0) continue;

      const size = String(incoming.size || '').trim();
      const color = String(incoming.color || '').trim();
      if (!product.sizes.includes(size)) continue;
      const matchedColor = product.colors.find(
        (c) => c.name.toLowerCase() === color.toLowerCase()
      );
      if (!matchedColor) continue;

      const qty = Math.max(1, Math.min(Number(incoming.quantity) || 1, product.stock));
      const existing = user.cart.find(
        (c) =>
          String(c.product) === String(product._id) &&
          c.size === size &&
          c.color.toLowerCase() === matchedColor.name.toLowerCase()
      );

      if (existing) {
        existing.quantity = Math.min(product.stock, existing.quantity + qty);
      } else {
        user.cart.push({
          product: product._id,
          size,
          color: matchedColor.name,
          quantity: qty,
        });
      }
    }

    await user.save();
    await user.populate('cart.product');
    res.json({ items: formatPopulatedCart(user.cart) });
  } catch (err) {
    next(err);
  }
};

export const replaceCart = async (req, res, next) => {
  try {
    const { items = [] } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    const nextCart = [];
    for (const incoming of items) {
      const product = await Product.findById(incoming.productId);
      if (!product || product.stock <= 0) continue;

      const size = String(incoming.size || '').trim();
      const color = String(incoming.color || '').trim();
      if (!product.sizes.includes(size)) continue;
      const matchedColor = product.colors.find(
        (c) => c.name.toLowerCase() === color.toLowerCase()
      );
      if (!matchedColor) continue;

      const qty = Math.max(1, Math.min(Number(incoming.quantity) || 1, product.stock));
      const dup = nextCart.find(
        (c) =>
          String(c.product) === String(product._id) &&
          c.size === size &&
          c.color === matchedColor.name
      );
      if (dup) {
        dup.quantity = Math.min(product.stock, dup.quantity + qty);
      } else {
        nextCart.push({
          product: product._id,
          size,
          color: matchedColor.name,
          quantity: qty,
        });
      }
    }

    user.cart = nextCart;
    await user.save();
    await user.populate('cart.product');
    res.json({ items: formatPopulatedCart(user.cart) });
  } catch (err) {
    next(err);
  }
};

export const clearCart = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    user.cart = [];
    await user.save();
    res.json({ items: [] });
  } catch (err) {
    next(err);
  }
};
