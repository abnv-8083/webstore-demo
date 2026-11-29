import api from './api';

export const productService = {
  getProducts: async (params = {}) => {
    const cleanParams = {};
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== 'All') {
        cleanParams[k] = v;
      }
    });
    const { data } = await api.get('/products', { params: cleanParams });
    return data;
  },
  getProduct: async (idOrSlug) => {
    const { data } = await api.get(`/products/${idOrSlug}`);
    return data;
  },
};
