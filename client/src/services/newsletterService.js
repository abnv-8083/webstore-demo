import api from './api';

export const newsletterService = {
  subscribe: async (email) => {
    const { data } = await api.post('/newsletter', { email });
    return data;
  },
};
