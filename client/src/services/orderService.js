import api from './api';

export const orderService = {
  getConfig: async () => {
    const { data } = await api.get('/orders/config');
    return data;
  },
  validateCoupon: async ({ code, items, subtotal }) => {
    const { data } = await api.post('/orders/validate-coupon', { code, items, subtotal });
    return data;
  },
  createCheckoutOrder: async (payload) => {
    const { data } = await api.post('/orders/checkout', payload);
    return data;
  },
  verifyRazorpayPayment: async (payload) => {
    const { data } = await api.post('/orders/razorpay/verify', payload);
    return data;
  },
  recordRazorpayFailure: async (payload) => {
    const { data } = await api.post('/orders/razorpay/failure', payload);
    return data;
  },
  getMyOrders: async () => {
    const { data } = await api.get('/orders/my-orders');
    return data;
  },
  getOrderById: async (id) => {
    const { data } = await api.get(`/orders/${id}`);
    return data;
  },
};
