import api from './api';

export const cartService = {
  getCart: async () => {
    const { data } = await api.get('/cart');
    return data;
  },
  syncCart: async (items) => {
    const { data } = await api.post('/cart/sync', { items });
    return data;
  },
  replaceCart: async (items) => {
    const { data } = await api.put('/cart', { items });
    return data;
  },
  clearCart: async () => {
    const { data } = await api.delete('/cart');
    return data;
  },
};
