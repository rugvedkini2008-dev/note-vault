import api from './api';

export const departmentService = {
  async createDepartment({ departmentName, departmentCode, description }) {
    const response = await api.post('/departments', {
      departmentName,
      departmentCode,
      description,
    });
    return response.data;
  },

  async getAllDepartments(params = {}) {
    const response = await api.get('/departments', { params });
    return response.data;
  },

  async getDepartmentById(id) {
    const response = await api.get(`/departments/${id}`);
    return response.data;
  },

  async updateDepartment(id, payload) {
    const response = await api.patch(`/departments/${id}`, payload);
    return response.data;
  },

  async deleteDepartment(id) {
    const response = await api.delete(`/departments/${id}`);
    return response.data;
  },
};
