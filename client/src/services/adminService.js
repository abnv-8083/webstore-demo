import api from './api';

export const adminService = {
  getStats: async () => {
    const { data } = await api.get('/admin/stats');
    return data;
  },
  createProduct: async (payload) => {
    const { data } = await api.post('/admin/products', payload);
    return data;
  },
  updateProduct: async (id, payload) => {
    const { data } = await api.put(`/admin/products/${id}`, payload);
    return data;
  },
  deleteProduct: async (id) => {
    const { data } = await api.delete(`/admin/products/${id}`);
    return data;
  },
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    const { data } = await api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  getAllOrders: async (params = {}) => {
    const { data } = await api.get('/admin/orders', { params });
    return data;
  },
  updateOrderStatus: async (id, payload) => {
    const { data } = await api.put(`/admin/orders/${id}/status`, payload);
    return data;
  },
  getAllCustomers: async () => {
    const { data } = await api.get('/admin/customers');
    return data;
  },
  updateThemeSettings: async (payload) => {
    const { data } = await api.put('/admin/settings/theme', payload);
    return data;
  },
  resetThemeSettings: async () => {
    const { data } = await api.post('/admin/settings/theme/reset');
    return data;
  },
};
