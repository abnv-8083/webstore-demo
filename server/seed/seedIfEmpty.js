import Product from '../models/Product.js';
import User from '../models/User.js';
import { seedDatabase } from './seeder.js';

/**
 * Populate demo catalogue, coupons, theme defaults, and demo accounts on an empty
 * database (e.g. a fresh MongoDB Atlas cluster on Render) when AUTO_SEED_ON_EMPTY=true.
 */
export const bootstrapDatabaseIfEmpty = async () => {
  if (process.env.AUTO_SEED_ON_EMPTY !== 'true') return;

  const [productCount, userCount] = await Promise.all([
    Product.countDocuments(),
    User.countDocuments(),
  ]);

  if (productCount === 0 && userCount === 0) {
    const summary = await seedDatabase();
    console.log('Empty database detected — seeded ATELIER 09 demo data:', summary);
  }
};
