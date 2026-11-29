import Order, { ORDER_STATUSES } from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { slugify } from '../utils/validators.js';
import { emitOrderUpdate } from '../utils/websocket.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalOrders,
      paidRevenueAgg,
      totalCustomers,
      totalProducts,
      lowStockProducts,
      recentOrders,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.aggregate([
        { $match: { paymentStatus: 'paid', orderStatus: { $ne: 'Cancelled' } } },
        { $group: { _id: null, revenue: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
      ]),
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments(),
      Product.find({ stock: { $lte: 5 } })
        .sort({ stock: 1 })
        .limit(6)
        .select('name sku stock category price'),
      Order.find().sort({ createdAt: -1 }).limit(8).populate('user', 'name email'),
    ]);

    res.json({
      stats: {
        totalOrders,
        totalRevenue: paidRevenueAgg[0]?.revenue || 0,
        paidOrdersCount: paidRevenueAgg[0]?.count || 0,
        totalCustomers,
        totalProducts,
      },
      lowStockProducts,
      recentOrders,
    });
  } catch (err) {
    next(err);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      price,
      originalPrice,
      category,
      gender,
      collectionTag,
      images,
      sizes,
      colors,
      stock,
      sku,
      featured,
      bestseller,
      isNewArrival,
      fabricCare,
      fitNote,
    } = req.body;

    if (!name || !description || price === undefined || !category || !sku) {
      return res.status(400).json({ message: 'Name, description, price, category, and SKU are required.' });
    }

    const baseSlug = slugify(name);
    const existingSlug = await Product.findOne({ slug: baseSlug });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const cleanImages = Array.isArray(images)
      ? images.map((s) => String(s).trim()).filter(Boolean)
      : [];
    if (cleanImages.length === 0) {
      return res.status(400).json({ message: 'Please provide at least one product image.' });
    }

    const product = await Product.create({
      name: String(name).trim(),
      slug,
      description: String(description).trim(),
      price: Number(price),
      originalPrice: originalPrice ? Number(originalPrice) : null,
      category,
      gender: gender || 'Unisex',
      collectionTag: collectionTag || 'Everyday Essentials',
      images: cleanImages,
      sizes: Array.isArray(sizes) && sizes.length > 0 ? sizes : ['S', 'M', 'L', 'XL'],
      colors:
        Array.isArray(colors) && colors.length > 0
          ? colors
          : [{ name: 'Charcoal', hex: '#191816' }],
      stock: Number(stock ?? 0),
      sku: String(sku).trim().toUpperCase(),
      featured: Boolean(featured),
      bestseller: Boolean(bestseller),
      isNewArrival: Boolean(isNewArrival),
      fabricCare: fabricCare || undefined,
      fitNote: fitNote || undefined,
    });

    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });

    const editableFields = [
      'name',
      'description',
      'price',
      'originalPrice',
      'category',
      'gender',
      'collectionTag',
      'images',
      'sizes',
      'colors',
      'stock',
      'sku',
      'featured',
      'bestseller',
      'isNewArrival',
      'fabricCare',
      'fitNote',
    ];

    for (const field of editableFields) {
      if (req.body[field] !== undefined) {
        if (field === 'price' || field === 'stock') {
          product[field] = Number(req.body[field]);
        } else if (field === 'originalPrice') {
          product[field] = req.body[field] ? Number(req.body[field]) : null;
        } else if (field === 'sku') {
          product[field] = String(req.body[field]).trim().toUpperCase();
        } else {
          product[field] = req.body[field];
        }
      }
    }

    await product.save();
    res.json({ product });
  } catch (err) {
    next(err);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json({ message: 'Product deleted successfully.', id: req.params.id });
  } catch (err) {
    next(err);
  }
};

export const getAllOrders = async (req, res, next) => {
  try {
    const { status, paymentStatus } = req.query;
    const filter = {};
    if (status && status !== 'All') filter.orderStatus = status;
    if (paymentStatus && paymentStatus !== 'All') filter.paymentStatus = paymentStatus;

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .populate('user', 'name email phone');

    res.json({ orders, statuses: ORDER_STATUSES });
  } catch (err) {
    next(err);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus, paymentStatus, note } = req.body;
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) return res.status(404).json({ message: 'Order not found.' });

    if (orderStatus) {
      if (!ORDER_STATUSES.includes(orderStatus)) {
        return res.status(400).json({ message: 'Invalid order status value.' });
      }
      const prevStatus = order.orderStatus;
      order.orderStatus = orderStatus;

      // Restore stock if cancelling an order whose stock was already deducted
      if (orderStatus === 'Cancelled' && prevStatus !== 'Cancelled' && order.stockDeducted) {
        for (const item of order.items) {
          await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
        }
        order.stockDeducted = false;
      }
    }

    if (paymentStatus && ['pending', 'paid', 'failed', 'refunded'].includes(paymentStatus)) {
      // For COD orders collected upon delivery, admin can mark payment as paid
      order.paymentStatus = paymentStatus;
      if (paymentStatus === 'paid' && !order.paidAt) {
        order.paidAt = new Date();
      }
    }

    order.statusHistory.push({
      status: order.orderStatus,
      note: note || `Updated by admin (${req.user.name})`,
    });

    await order.save();
    emitOrderUpdate(order, 'order:status_updated');
    res.json({ order });
  } catch (err) {
    next(err);
  }
};

export const getAllCustomers = async (req, res, next) => {
  try {
    const customers = await User.find({ role: 'customer' })
      .sort({ createdAt: -1 })
      .select('-cart');

    const orderSummary = await Order.aggregate([
      {
        $group: {
          _id: '$user',
          ordersCount: { $sum: 1 },
          totalSpent: {
            $sum: {
              $cond: [
                { $and: [{ $eq: ['$paymentStatus', 'paid'] }, { $ne: ['$orderStatus', 'Cancelled'] }] },
                '$totalAmount',
                0,
              ],
            },
          },
        },
      },
    ]);

    const summaryMap = new Map(orderSummary.map((o) => [String(o._id), o]));
    const enriched = customers.map((c) => {
      const meta = summaryMap.get(String(c._id));
      return {
        _id: c._id,
        name: c.name,
        email: c.email,
        phone: c.phone || '—',
        createdAt: c.createdAt,
        addressesCount: c.addresses?.length || 0,
        ordersCount: meta?.ordersCount || 0,
        totalSpent: meta?.totalSpent || 0,
      };
    });

    res.json({ customers: enriched });
  } catch (err) {
    next(err);
  }
};
