import api from './api';

export const semesterService = {
  async createSemester({ semesterNumber, semesterName, departmentId, academicYear }) {
    const response = await api.post('/semesters', {
      semesterNumber: Number(semesterNumber),
      semesterName,
      departmentId,
      academicYear: academicYear || undefined,
    });
    return response.data;
  },

  async getAllSemesters(params = {}) {
    const response = await api.get('/semesters', { params });
    return response.data;
  },

  async getSemestersByDepartment(departmentId, params = {}) {
    const response = await api.get(`/semesters/department/${departmentId}`, { params });
    return response.data;
  },

  async getSemesterById(id) {
    const response = await api.get(`/semesters/${id}`);
    return response.data;
  },

  async updateSemester(id, payload) {
    const body = { ...payload };
    if (body.semesterNumber !== undefined) {
      body.semesterNumber = Number(body.semesterNumber);
    }
    const response = await api.patch(`/semesters/${id}`, body);
    return response.data;
  },

  async deleteSemester(id) {
    const response = await api.delete(`/semesters/${id}`);
    return response.data;
  },
};
