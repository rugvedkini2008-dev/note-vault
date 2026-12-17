import api from './api';

export const categoryService = {
  async createCategory({ categoryName, description }) {
    const response = await api.post('/categories', {
      categoryName,
      description,
    });
    return response.data;
  },

  async getAllCategories(params = {}) {
    const response = await api.get('/categories', { params });
    return response.data;
  },

  async getCategoryById(id) {
    const response = await api.get(`/categories/${id}`);
    return response.data;
  },

  async updateCategory(id, payload) {
    const response = await api.patch(`/categories/${id}`, payload);
    return response.data;
  },

  async deleteCategory(id, reassignTo) {
    const config = reassignTo ? { params: { reassignTo } } : undefined;
    const response = await api.delete(`/categories/${id}`, config);
    return response.data;
  },
};
