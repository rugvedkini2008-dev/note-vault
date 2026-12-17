import api from './api';

export const noteService = {
  async uploadNote(formData, onUploadProgress) {
    const response = await api.post('/notes', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    });
    return response.data;
  },

  async getAllNotes(params = {}) {
    const response = await api.get('/notes', { params });
    return response.data;
  },

  async getNoteById(id) {
    const response = await api.get(`/notes/${id}`);
    return response.data;
  },

  async getNotesBySubject(subjectId, params = {}) {
    return this.getAllNotes({ ...params, subjectId });
  },

  async getNotesBySemester(semesterId, params = {}) {
    return this.getAllNotes({ ...params, semesterId });
  },

  async getNotesByCategory(categoryId, params = {}) {
    return this.getAllNotes({ ...params, categoryId });
  },

  async searchNotes(search, params = {}) {
    return this.getAllNotes({ ...params, search });
  },

  async getRecentNotes(params = {}) {
    return this.getAllNotes({ ...params, sort: 'newest' });
  },

  async getPopularNotes(params = {}) {
    return this.getAllNotes({ ...params, sort: 'popular' });
  },

  async getMyUploadedNotes(params = {}) {
    const response = await api.get('/notes/my', { params });
    return response.data;
  },

  async updateNote(id, payload, onUploadProgress) {
    const isFormData = payload instanceof FormData;
    const response = await api.patch(`/notes/${id}`, payload, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
      onUploadProgress,
    });
    return response.data;
  },

  async deleteNote(id) {
    const response = await api.delete(`/notes/${id}`);
    return response.data;
  },
};
