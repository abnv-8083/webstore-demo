import api from './api';

export const authService = {
  register: async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    return data;
  },
  login: async (payload) => {
    const { data } = await api.post('/auth/login', payload);
    return data;
  },
  getProfile: async () => {
    const { data } = await api.get('/auth/profile');
    return data;
  },
  updateProfile: async (payload) => {
    const { data } = await api.put('/auth/profile', payload);
    return data;
  },
  addAddress: async (payload) => {
    const { data } = await api.post('/auth/addresses', payload);
    return data;
  },
  deleteAddress: async (addressId) => {
    const { data } = await api.delete(`/auth/addresses/${addressId}`);
    return data;
  },
  toggleWishlist: async (productId) => {
    const { data } = await api.post('/auth/wishlist/toggle', { productId });
    return data;
  },
  syncWishlist: async (productIds) => {
    const { data } = await api.post('/auth/wishlist/sync', { productIds });
    return data;
  },
};
