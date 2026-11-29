import api from './api';

export const settingsService = {
  getTheme: async () => {
    const { data } = await api.get('/settings/theme');
    return data;
  },
};
