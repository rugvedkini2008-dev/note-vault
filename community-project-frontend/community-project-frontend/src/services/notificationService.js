import api from './api';

export const notificationService = {
  async getMyNotifications(params = {}) {
    const response = await api.get('/notifications', { params });
    return response.data;
  },

  async getNotificationById(id) {
    const response = await api.get(`/notifications/${id}`);
    return response.data;
  },

  async markNotificationAsRead(id) {
    const response = await api.patch(`/notifications/${id}/read`);
    return response.data;
  },

  async markAllNotificationsAsRead() {
    const response = await api.patch('/notifications/read-all');
    return response.data;
  },

  async deleteNotification(id) {
    const response = await api.delete(`/notifications/${id}`);
    return response.data;
  },

  async deleteAllNotifications() {
    const response = await api.delete('/notifications');
    return response.data;
  },

  async createNotification(payload) {
    const response = await api.post('/notifications', payload);
    return response.data;
  },
};
