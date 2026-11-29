import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    toasts: [],
    isCartDrawerOpen: false,
    isMobileMenuOpen: false,
    isSearchOpen: false,
  },
  reducers: {
    addToast: (state, action) => {
      const id = action.payload.id || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      state.toasts.push({
        id,
        type: action.payload.type || 'info',
        message: action.payload.message,
      });
    },
    removeToast: (state, action) => {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
    setCartDrawerOpen: (state, action) => {
      state.isCartDrawerOpen = action.payload;
    },
    setMobileMenuOpen: (state, action) => {
      state.isMobileMenuOpen = action.payload;
    },
    setSearchOpen: (state, action) => {
      state.isSearchOpen = action.payload;
    },
    closeAllOverlays: (state) => {
      state.isCartDrawerOpen = false;
      state.isMobileMenuOpen = false;
      state.isSearchOpen = false;
    },
  },
});

export const {
  addToast,
  removeToast,
  setCartDrawerOpen,
  setMobileMenuOpen,
  setSearchOpen,
  closeAllOverlays,
} = uiSlice.actions;

export const showToast =
  ({ message, type = 'info' }) =>
  (dispatch) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    dispatch(addToast({ id, message, type }));
    setTimeout(() => {
      dispatch(removeToast(id));
    }, 3600);
  };

export default uiSlice.reducer;
