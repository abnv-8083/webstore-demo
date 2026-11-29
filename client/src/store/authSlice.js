import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { authService } from '../services/authService';
import { cartService } from '../services/cartService';
import { setWishlistItems, clearLocalWishlist } from './wishlistSlice';
import { replaceCartState, clearCartLocal } from './cartSlice';
import { disconnectOrderSocket } from '../services/orderSocket';

const TOKEN_KEY = 'atelier09_token';
const USER_KEY = 'atelier09_user';

const loadStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const syncGuestStateAfterAuth = async (dispatch, getState, authData) => {
  localStorage.setItem(TOKEN_KEY, authData.token);
  localStorage.setItem(USER_KEY, JSON.stringify(authData.user));

  // Sync guest cart into MongoDB cart
  const guestCart = getState().cart.items;
  if (guestCart.length > 0) {
    const synced = await cartService.syncCart(guestCart);
    dispatch(replaceCartState(synced.items || []));
  } else {
    const serverCart = await cartService.getCart();
    dispatch(replaceCartState(serverCart.items || []));
  }

  // Sync guest wishlist into MongoDB wishlist
  const guestWishlistIds = getState().wishlist.items.map((p) => p._id);
  if (guestWishlistIds.length > 0) {
    const syncedW = await authService.syncWishlist(guestWishlistIds);
    dispatch(setWishlistItems(syncedW.wishlist || []));
  } else if (Array.isArray(authData.user.wishlist)) {
    dispatch(setWishlistItems(authData.user.wishlist));
  }
};

export const registerUser = createAsyncThunk(
  'auth/register',
  async (payload, { dispatch, getState, rejectWithValue }) => {
    try {
      const data = await authService.register(payload);
      await syncGuestStateAfterAuth(dispatch, getState, data);
      return data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async (payload, { dispatch, getState, rejectWithValue }) => {
    try {
      const data = await authService.login(payload);
      await syncGuestStateAfterAuth(dispatch, getState, data);
      return data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const hydrateSession = createAsyncThunk(
  'auth/hydrate',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      if (!token) return null;
      const data = await authService.getProfile();
      localStorage.setItem(USER_KEY, JSON.stringify(data.user));
      if (Array.isArray(data.user.wishlist)) {
        dispatch(setWishlistItems(data.user.wishlist));
      }
      const serverCart = await cartService.getCart();
      dispatch(replaceCartState(serverCart.items || []));
      return data.user;
    } catch (err) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      return rejectWithValue(err.message);
    }
  }
);

export const logoutUser = () => (dispatch) => {
  disconnectOrderSocket();
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  dispatch(clearSession());
  dispatch(clearCartLocal());
  dispatch(clearLocalWishlist());
};

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: loadStoredUser(),
    token: localStorage.getItem(TOKEN_KEY) || null,
    loading: false,
    hydrating: Boolean(localStorage.getItem(TOKEN_KEY)),
    loggedOut: false,
    error: null,
  },
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      if (action.payload) {
        localStorage.setItem(USER_KEY, JSON.stringify(action.payload));
      }
    },
    setUserAddresses: (state, action) => {
      if (state.user) {
        state.user.addresses = action.payload;
        localStorage.setItem(USER_KEY, JSON.stringify(state.user));
      }
    },
    clearSession: (state) => {
      state.user = null;
      state.token = null;
      state.error = null;
      state.hydrating = false;
      state.loggedOut = true;
    },
    resetLoggedOut: (state) => {
      state.loggedOut = false;
    },
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.loggedOut = false;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.loggedOut = false;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(hydrateSession.pending, (state) => {
        state.hydrating = true;
      })
      .addCase(hydrateSession.fulfilled, (state, action) => {
        state.hydrating = false;
        if (action.payload) {
          state.user = action.payload;
        }
      })
      .addCase(hydrateSession.rejected, (state) => {
        state.hydrating = false;
        state.user = null;
        state.token = null;
      });
  },
});

export const { setUser, setUserAddresses, clearSession, resetLoggedOut, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
