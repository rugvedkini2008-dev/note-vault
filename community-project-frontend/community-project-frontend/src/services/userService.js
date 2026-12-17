import api from './api';

export const userService = {
  async getAllUsers(params = {}) {
    const response = await api.get('/users', { params });
    return response.data;
  },

  async getUserById(id) {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  async updateUserStatus(id, isActive) {
    const response = await api.patch(`/users/${id}/status`, { isActive });
    return response.data;
  },

  async deleteUser(id) {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  },
};
