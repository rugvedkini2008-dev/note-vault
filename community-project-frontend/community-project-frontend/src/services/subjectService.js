import api from './api';

export const subjectService = {
  async createSubject({ subjectName, subjectCode, departmentId, semesterId, description }) {
    const response = await api.post('/subjects', {
      subjectName,
      subjectCode,
      departmentId,
      semesterId,
      description,
    });
    return response.data;
  },

  async getAllSubjects(params = {}) {
    const response = await api.get('/subjects', { params });
    return response.data;
  },

  async getSubjectById(id) {
    const response = await api.get(`/subjects/${id}`);
    return response.data;
  },

  async getSubjectsByDepartment(departmentId, params = {}) {
    const response = await api.get(`/subjects/department/${departmentId}`, { params });
    return response.data;
  },

  async getSubjectsBySemester(semesterId, params = {}) {
    const response = await api.get(`/subjects/semester/${semesterId}`, { params });
    return response.data;
  },

  async updateSubject(id, payload) {
    const response = await api.patch(`/subjects/${id}`, payload);
    return response.data;
  },

  async deleteSubject(id) {
    const response = await api.delete(`/subjects/${id}`);
    return response.data;
  },
};
