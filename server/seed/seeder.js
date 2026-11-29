import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from '../config/db.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import User from '../models/User.js';
import Order from '../models/Order.js';
import Newsletter from '../models/Newsletter.js';
import StoreSettings, { DEFAULT_THEME } from '../models/StoreSettings.js';
import { demoCoupons, demoProducts } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '..', '.env') });

export const seedDatabase = async () => {
  await Promise.all([
    Product.deleteMany({}),
    Coupon.deleteMany({}),
    User.deleteMany({}),
    Order.deleteMany({}),
    Newsletter.deleteMany({}),
    StoreSettings.deleteMany({}),
  ]);

  await StoreSettings.create({
    key: 'default',
    activePresetId: 'warm-ivory',
    theme: { ...DEFAULT_THEME },
  });

  const insertedProducts = await Product.insertMany(demoProducts);
  await Coupon.insertMany(demoCoupons);

  const adminUser = await User.create({
    name: 'Ananya Verma (Atelier Admin)',
    email: 'admin@atelier09.demo',
    password: 'AtelierAdmin@2026',
    phone: '9820012345',
    role: 'admin',
  });

  const customerUser = await User.create({
    name: 'Arjun Mehta',
    email: 'arjun@atelier09.demo',
    password: 'Customer@2026',
    phone: '9819054321',
    role: 'customer',
    addresses: [
      {
        label: 'Studio / Home',
        fullName: 'Arjun Mehta',
        phone: '9819054321',
        email: 'arjun@atelier09.demo',
        street: '402, Seaface Residences, Worli',
        city: 'Mumbai',
        state: 'Maharashtra',
        pinCode: '400018',
        isDefault: true,
      },
    ],
    wishlist: [insertedProducts[0]._id, insertedProducts[7]._id, insertedProducts[20]._id],
  });

  const p1 = insertedProducts[0]; // Heavyweight Drop-Shoulder Tee ₹1199
  const p2 = insertedProducts[3]; // Camp-Collar Linen Shirt ₹2199
  const p3 = insertedProducts[13]; // Brushed Fleece Atelier Hoodie ₹2499

  await Order.create([
    {
      orderNumber: 'AT09-261124-904A1B',
      user: customerUser._id,
      items: [
        {
          product: p1._id,
          name: p1.name,
          image: p1.images[0],
          sku: p1.sku,
          size: 'L',
          color: 'Sand',
          quantity: 1,
          price: p1.price,
        },
        {
          product: p2._id,
          name: p2.name,
          image: p2.images[0],
          sku: p2.sku,
          size: 'M',
          color: 'Oatmeal',
          quantity: 1,
          price: p2.price,
        },
      ],
      shippingAddress: {
        fullName: 'Arjun Mehta',
        phone: '9819054321',
        email: 'arjun@atelier09.demo',
        street: '402, Seaface Residences, Worli',
        city: 'Mumbai',
        state: 'Maharashtra',
        pinCode: '400018',
      },
      couponCode: 'WELCOME10',
      discountPercent: 10,
      subtotal: p1.price + p2.price,
      discountAmount: Math.round(((p1.price + p2.price) * 10) / 100),
      shippingAmount: 0,
      totalAmount: p1.price + p2.price - Math.round(((p1.price + p2.price) * 10) / 100),
      paymentMethod: 'razorpay',
      paymentStatus: 'paid',
      orderStatus: 'Shipped',
      stockDeducted: true,
      razorpayOrderId: 'order_demo_seed_001',
      razorpayPaymentId: 'pay_demo_seed_001',
      paidAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      statusHistory: [
        { status: 'Order placed', note: 'Razorpay payment verified (seed sample)' },
        { status: 'Processing', note: 'Quality checked at Mumbai Atelier' },
        { status: 'Shipped', note: 'Dispatched via BlueDart Express' },
      ],
    },
    {
      orderNumber: 'AT09-261126-712C8E',
      user: customerUser._id,
      items: [
        {
          product: p3._id,
          name: p3.name,
          image: p3.images[0],
          sku: p3.sku,
          size: 'M',
          color: 'Chalk Ivory',
          quantity: 1,
          price: p3.price,
        },
      ],
      shippingAddress: {
        fullName: 'Arjun Mehta',
        phone: '9819054321',
        email: 'arjun@atelier09.demo',
        street: '402, Seaface Residences, Worli',
        city: 'Mumbai',
        state: 'Maharashtra',
        pinCode: '400018',
      },
      couponCode: null,
      discountPercent: 0,
      subtotal: p3.price,
      discountAmount: 0,
      shippingAmount: 0,
      totalAmount: p3.price,
      paymentMethod: 'cod',
      paymentStatus: 'pending',
      orderStatus: 'Processing',
      stockDeducted: true,
      statusHistory: [
        { status: 'Order placed', note: 'Cash on Delivery confirmed' },
        { status: 'Processing', note: 'Packed and awaiting pickup' },
      ],
    },
  ]);

  await Newsletter.create({ email: 'journal@atelier09.demo' });

  return {
    productsCount: insertedProducts.length,
    couponsCount: demoCoupons.length,
    adminEmail: adminUser.email,
    customerEmail: customerUser.email,
  };
};

// Execute when run directly from CLI (`node seed/seeder.js`)
const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isDirectRun) {
  connectDB()
    .then(seedDatabase)
    .then((summary) => {
      console.log('ATELIER 09 seed complete:', summary);
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
