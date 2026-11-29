import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Product from '../models/Product.js';

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

const formatUserResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone || '',
  role: user.role,
  addresses: user.addresses || [],
  wishlist: user.wishlist || [],
});

export const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: String(password),
      phone: phone ? String(phone).trim() : '',
      role: 'customer',
    });

    const token = signToken(user._id);
    res.status(201).json({
      token,
      user: formatUserResponse(user),
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() })
      .select('+password')
      .populate('wishlist');

    if (!user || !(await user.matchPassword(String(password)))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(user._id);
    res.json({
      token,
      user: formatUserResponse(user),
    });
  } catch (err) {
    next(err);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('wishlist');
    if (!user) {
      return res.status(404).json({ message: 'Account not found.' });
    }
    res.json({ user: formatUserResponse(user) });
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone } = req.body;
    const user = await User.findById(req.user._id).populate('wishlist');
    if (!user) return res.status(404).json({ message: 'Account not found.' });

    if (name && String(name).trim().length >= 2) {
      user.name = String(name).trim();
    }
    if (phone !== undefined) {
      user.phone = String(phone).trim();
    }

    await user.save();
    res.json({ user: formatUserResponse(user), message: 'Profile updated.' });
  } catch (err) {
    next(err);
  }
};

export const addAddress = async (req, res, next) => {
  try {
    const { label, fullName, phone, email, street, city, state, pinCode, isDefault } = req.body;
    if (!fullName || !phone || !email || !street || !city || !state || !pinCode) {
      return res.status(400).json({ message: 'All address fields are required.' });
    }
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'Account not found.' });

    if (isDefault || user.addresses.length === 0) {
      user.addresses.forEach((addr) => {
        addr.isDefault = false;
      });
    }

    user.addresses.push({
      label: label || 'Home',
      fullName: String(fullName).trim(),
      phone: String(phone).trim(),
      email: String(email).trim().toLowerCase(),
      street: String(street).trim(),
      city: String(city).trim(),
      state: String(state).trim(),
      pinCode: String(pinCode).trim(),
      isDefault: Boolean(isDefault || user.addresses.length === 0),
    });

    await user.save();
    res.status(201).json({ addresses: user.addresses });
  } catch (err) {
    next(err);
  }
};

export const deleteAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'Account not found.' });

    user.addresses = user.addresses.filter((a) => String(a._id) !== req.params.addressId);
    if (user.addresses.length > 0 && !user.addresses.some((a) => a.isDefault)) {
      user.addresses[0].isDefault = true;
    }
    await user.save();
    res.json({ addresses: user.addresses });
  } catch (err) {
    next(err);
  }
};

export const toggleWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const user = await User.findById(req.user._id);
    const existsIndex = user.wishlist.findIndex((id) => String(id) === String(productId));

    let added = false;
    if (existsIndex >= 0) {
      user.wishlist.splice(existsIndex, 1);
    } else {
      user.wishlist.push(product._id);
      added = true;
    }

    await user.save();
    await user.populate('wishlist');
    res.json({ wishlist: user.wishlist, added });
  } catch (err) {
    next(err);
  }
};

export const syncWishlist = async (req, res, next) => {
  try {
    const { productIds } = req.body;
    const user = await User.findById(req.user._id);
    if (Array.isArray(productIds) && productIds.length > 0) {
      const validProducts = await Product.find({ _id: { $in: productIds } }).select('_id');
      const existingSet = new Set(user.wishlist.map((id) => String(id)));
      for (const p of validProducts) {
        if (!existingSet.has(String(p._id))) {
          user.wishlist.push(p._id);
        }
      }
      await user.save();
    }
    await user.populate('wishlist');
    res.json({ wishlist: user.wishlist });
  } catch (err) {
    next(err);
  }
};
