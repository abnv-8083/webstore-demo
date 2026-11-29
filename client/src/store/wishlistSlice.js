import { createSlice } from '@reduxjs/toolkit';
import { authService } from '../services/authService';
import { showToast } from './uiSlice';

const WISHLIST_KEY = 'atelier09_wishlist';

const loadWishlist = () => {
  try {
    const raw = localStorage.getItem(WISHLIST_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const persistWishlist = (items) => {
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: {
    items: loadWishlist(),
  },
  reducers: {
    setWishlistItems: (state, action) => {
      state.items = action.payload || [];
      persistWishlist(state.items);
    },
    toggleWishlistLocal: (state, action) => {
      const product = action.payload;
      const exists = state.items.some((p) => p._id === product._id);
      if (exists) {
        state.items = state.items.filter((p) => p._id !== product._id);
      } else {
        state.items.unshift(product);
      }
      persistWishlist(state.items);
    },
    clearLocalWishlist: (state) => {
      state.items = [];
      persistWishlist([]);
    },
  },
});

export const { setWishlistItems, toggleWishlistLocal, clearLocalWishlist } = wishlistSlice.actions;

export const toggleWishlist = (product) => async (dispatch, getState) => {
  if (!product?._id) return;
  const wasInWishlist = getState().wishlist.items.some((p) => p._id === product._id);
  dispatch(toggleWishlistLocal(product));
  dispatch(
    showToast({
      message: wasInWishlist
        ? `Removed "${product.name}" from wishlist`
        : `Saved "${product.name}" to wishlist`,
      type: 'info',
    })
  );

  const { auth } = getState();
  if (auth.token) {
    try {
      const data = await authService.toggleWishlist(product._id);
      dispatch(setWishlistItems(data.wishlist || []));
    } catch {
      // Keep local optimistic update if transient error
    }
  }
};

export default wishlistSlice.reducer;
