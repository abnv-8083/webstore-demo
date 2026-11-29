import mongoose from 'mongoose';
import Product, { PRODUCT_CATEGORIES } from '../models/Product.js';

export const getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      gender,
      collectionTag,
      minPrice,
      maxPrice,
      size,
      color,
      bestseller,
      isNewArrival,
      featured,
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {};

    if (search && String(search).trim()) {
      const escaped = String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [
        { name: regex },
        { description: regex },
        { category: regex },
        { sku: regex },
        { gender: regex },
      ];
    }

    if (category && category !== 'All') {
      const cats = String(category)
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);
      if (cats.length > 0) {
        filter.category = { $in: cats };
      }
    }

    if (gender && gender !== 'All') {
      if (gender === 'Men') {
        filter.gender = { $in: ['Men', 'Unisex'] };
      } else if (gender === 'Women') {
        filter.gender = { $in: ['Women', 'Unisex'] };
      } else {
        filter.gender = gender;
      }
    }

    if (collectionTag && collectionTag !== 'All') {
      filter.collectionTag = collectionTag;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined && minPrice !== '') filter.price.$gte = Number(minPrice);
      if (maxPrice !== undefined && maxPrice !== '') filter.price.$lte = Number(maxPrice);
      if (Object.keys(filter.price).length === 0) delete filter.price;
    }

    if (size && size !== 'All') {
      const sizes = String(size)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (sizes.length > 0) {
        filter.sizes = { $in: sizes };
      }
    }

    if (color && color !== 'All') {
      const colors = String(color)
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);
      if (colors.length > 0) {
        filter['colors.name'] = {
          $in: colors.map((c) => new RegExp(`^${c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')),
        };
      }
    }

    if (bestseller === 'true') filter.bestseller = true;
    if (isNewArrival === 'true') filter.isNewArrival = true;
    if (featured === 'true') filter.featured = true;

    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { price: 1, createdAt: -1 };
    else if (sort === 'price_desc') sortObj = { price: -1, createdAt: -1 };
    else if (sort === 'popularity') sortObj = { popularity: -1, createdAt: -1 };
    else if (sort === 'newest') sortObj = { isNewArrival: -1, createdAt: -1 };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(48, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [products, total, facetMeta] = await Promise.all([
      Product.find(filter).sort(sortObj).skip(skip).limit(limitNum),
      Product.countDocuments(filter),
      Product.aggregate([
        {
          $group: {
            _id: null,
            allColors: { $addToSet: '$colors.name' },
            allSizes: { $addToSet: '$sizes' },
            minCatalogPrice: { $min: '$price' },
            maxCatalogPrice: { $max: '$price' },
          },
        },
      ]),
    ]);

    const colorSet = new Set();
    const sizeSet = new Set();
    if (facetMeta[0]) {
      facetMeta[0].allColors.flat().forEach((c) => colorSet.add(c));
      facetMeta[0].allSizes.flat().forEach((s) => sizeSet.add(s));
    }

    res.json({
      products,
      page: pageNum,
      pages: Math.max(1, Math.ceil(total / limitNum)),
      total,
      categories: PRODUCT_CATEGORIES,
      availableColors: [...colorSet].sort(),
      availableSizes: [...sizeSet],
      priceBounds: {
        min: facetMeta[0]?.minCatalogPrice ?? 699,
        max: facetMeta[0]?.maxCatalogPrice ?? 3499,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getProductByIdOrSlug = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    let product = null;

    if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
      product = await Product.findById(idOrSlug);
    }
    if (!product) {
      product = await Product.findOne({ slug: idOrSlug.toLowerCase() });
    }
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const relatedProducts = await Product.find({
      _id: { $ne: product._id },
      $or: [{ category: product.category }, { gender: product.gender }],
    })
      .sort({ popularity: -1 })
      .limit(4);

    res.json({ product, relatedProducts });
  } catch (err) {
    next(err);
  }
};
