import mongoose from 'mongoose';

export const PRODUCT_CATEGORIES = [
  'T-shirts',
  'Shirts',
  'Trousers',
  'Jeans',
  'Hoodies',
  'Dresses',
  'Tops',
  'Jackets',
];

const colorOptionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    hex: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true, maxlength: 140 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: [true, 'Product description is required'], trim: true },
    price: { type: Number, required: [true, 'Price is required'], min: 0 },
    originalPrice: { type: Number, min: 0, default: null },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: PRODUCT_CATEGORIES,
    },
    gender: {
      type: String,
      enum: ['Men', 'Women', 'Unisex'],
      default: 'Unisex',
    },
    collectionTag: {
      type: String,
      enum: ['Everyday Essentials', 'Tailored', 'New Season', 'Archive'],
      default: 'Everyday Essentials',
    },
    images: {
      type: [String],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one product image is required',
      },
    },
    sizes: {
      type: [String],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one size option is required',
      },
    },
    colors: {
      type: [colorOptionSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one colour option is required',
      },
    },
    stock: { type: Number, required: true, min: 0, default: 0 },
    sku: { type: String, required: [true, 'SKU is required'], unique: true, uppercase: true, trim: true },
    featured: { type: Boolean, default: false },
    bestseller: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    popularity: { type: Number, default: 50, min: 0 },
    fabricCare: {
      type: String,
      default: '100% Organic Cotton · Machine wash cold with like colours · Dry flat in shade.',
    },
    fitNote: {
      type: String,
      default: 'Relaxed contemporary fit. Take your usual size.',
    },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text', sku: 'text', category: 'text' });

const Product = mongoose.model('Product', productSchema);
export default Product;
