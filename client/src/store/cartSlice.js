import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { cartService } from '../services/cartService';
import { orderService } from '../services/orderService';
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from '../utils/constants';

const CART_KEY = 'atelier09_cart';
const COUPON_KEY = 'atelier09_coupon';

const loadCart = () => {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const loadCoupon = () => {
  try {
    const raw = localStorage.getItem(COUPON_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const persistCart = (items) => {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
};

const persistCoupon = (coupon) => {
  if (coupon) localStorage.setItem(COUPON_KEY, JSON.stringify(coupon));
  else localStorage.removeItem(COUPON_KEY);
};

export const getCartItemKey = (item) => `${item.productId}::${item.size}::${item.color}`;

export const computeCartTotals = (items, coupon) => {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountPercent = coupon?.discountPercent || 0;
  const discountAmount = discountPercent > 0 ? Math.round((subtotal * discountPercent) / 100) : 0;
  const shippingAmount =
    subtotal === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const totalAmount = Math.max(0, subtotal - discountAmount + shippingAmount);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  return { subtotal, discountPercent, discountAmount, shippingAmount, totalAmount, totalCount };
};

const syncServerIfAuthed = (getState) => {
  const { auth, cart } = getState();
  if (auth.token) {
    cartService.replaceCart(cart.items).catch(() => {});
  }
};

export const addToCart =
  ({ product, size, color, quantity = 1 }) =>
  (dispatch, getState) => {
    const item = {
      productId: product._id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      originalPrice: product.originalPrice,
      image: product.images?.[0] || '',
      sku: product.sku,
      sizes: product.sizes,
      colors: product.colors,
      stock: product.stock,
      size,
      color,
      quantity,
    };
    dispatch(addItemReducer(item));
    syncServerIfAuthed(getState);
  };

export const updateCartQty =
  ({ key, quantity }) =>
  (dispatch, getState) => {
    dispatch(updateQtyReducer({ key, quantity }));
    syncServerIfAuthed(getState);
  };

export const updateCartVariant =
  ({ key, size, color }) =>
  (dispatch, getState) => {
    dispatch(updateVariantReducer({ key, size, color }));
    syncServerIfAuthed(getState);
  };

export const removeFromCart = (key) => (dispatch, getState) => {
  dispatch(removeItemReducer(key));
  syncServerIfAuthed(getState);
};

export const clearCartAll = () => (dispatch, getState) => {
  dispatch(clearCartLocal());
  const { auth } = getState();
  if (auth.token) {
    cartService.clearCart().catch(() => {});
  }
};

export const applyCouponCode = createAsyncThunk(
  'cart/applyCoupon',
  async (rawCode, { getState, rejectWithValue }) => {
    const cleanCode = String(rawCode || '').trim().toUpperCase();
    if (!cleanCode) {
      return rejectWithValue('Enter a coupon code to apply.');
    }
    const { cart } = getState();
    if (cart.coupon?.code === cleanCode) {
      return rejectWithValue(`Coupon "${cleanCode}" is already applied.`);
    }
    if (cart.coupon) {
      return rejectWithValue(
        `Remove "${cart.coupon.code}" before applying another coupon code.`
      );
    }
    try {
      const subtotal = cart.items.reduce((s, i) => s + i.price * i.quantity, 0);
      const data = await orderService.validateCoupon({
        code: cleanCode,
        items: cart.items,
        subtotal,
      });
      return {
        code: data.code,
        discountPercent: data.discountPercent,
        description: data.description,
      };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: loadCart(),
    coupon: loadCoupon(),
    couponLoading: false,
    couponError: null,
  },
  reducers: {
    addItemReducer: (state, action) => {
      const incoming = action.payload;
      const incomingKey = getCartItemKey(incoming);
      const existing = state.items.find((i) => getCartItemKey(i) === incomingKey);
      if (existing) {
        existing.quantity = Math.min(incoming.stock, existing.quantity + incoming.quantity);
      } else {
        state.items.push({
          ...incoming,
          quantity: Math.min(incoming.stock, Math.max(1, incoming.quantity)),
        });
      }
      persistCart(state.items);
    },
    updateQtyReducer: (state, action) => {
      const { key, quantity } = action.payload;
      const item = state.items.find((i) => getCartItemKey(i) === key);
      if (!item) return;
      if (quantity <= 0) {
        state.items = state.items.filter((i) => getCartItemKey(i) !== key);
      } else {
        item.quantity = Math.min(item.stock, Math.max(1, quantity));
      }
      persistCart(state.items);
    },
    updateVariantReducer: (state, action) => {
      const { key, size, color } = action.payload;
      const idx = state.items.findIndex((i) => getCartItemKey(i) === key);
      if (idx === -1) return;
      const targetItem = state.items[idx];
      const nextSize = size || targetItem.size;
      const nextColor = color || targetItem.color;
      const nextKey = `${targetItem.productId}::${nextSize}::${nextColor}`;

      if (nextKey === key) return;

      const duplicateIdx = state.items.findIndex((i) => getCartItemKey(i) === nextKey);
      if (duplicateIdx !== -1) {
        state.items[duplicateIdx].quantity = Math.min(
          state.items[duplicateIdx].stock,
          state.items[duplicateIdx].quantity + targetItem.quantity
        );
        state.items.splice(idx, 1);
      } else {
        state.items[idx].size = nextSize;
        state.items[idx].color = nextColor;
      }
      persistCart(state.items);
    },
    removeItemReducer: (state, action) => {
      state.items = state.items.filter((i) => getCartItemKey(i) !== action.payload);
      if (state.items.length === 0) {
        state.coupon = null;
        persistCoupon(null);
      }
      persistCart(state.items);
    },
    replaceCartState: (state, action) => {
      state.items = action.payload || [];
      persistCart(state.items);
    },
    clearCartLocal: (state) => {
      state.items = [];
      state.coupon = null;
      state.couponError = null;
      persistCart([]);
      persistCoupon(null);
    },
    removeCoupon: (state) => {
      state.coupon = null;
      state.couponError = null;
      persistCoupon(null);
    },
    clearCouponError: (state) => {
      state.couponError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(applyCouponCode.pending, (state) => {
        state.couponLoading = true;
        state.couponError = null;
      })
      .addCase(applyCouponCode.fulfilled, (state, action) => {
        state.couponLoading = false;
        state.coupon = action.payload;
        persistCoupon(action.payload);
      })
      .addCase(applyCouponCode.rejected, (state, action) => {
        state.couponLoading = false;
        state.couponError = action.payload;
      });
  },
});

export const {
  addItemReducer,
  updateQtyReducer,
  updateVariantReducer,
  removeItemReducer,
  replaceCartState,
  clearCartLocal,
  removeCoupon,
  clearCouponError,
} = cartSlice.actions;

export default cartSlice.reducer;
