import api from './api';

export const downloadService = {
  async downloadNote(noteId) {
    const response = await api.post(`/downloads/note/${noteId}`);
    return response.data;
  },

  async fetchNoteFileBlob(noteId) {
    const response = await api.get(`/downloads/note/${noteId}/file`, {
      responseType: 'blob',
    });
    return response.data;
  },

  getInlinePreviewUrl(noteId) {
    const base = api.defaults.baseURL || '/api/v1';
    return `${base}/downloads/note/${noteId}/file?inline=true`;
  },

  async getMyDownloads(params = {}) {
    const response = await api.get('/downloads/me', { params });
    return response.data;
  },

  async getTotalDownloads() {
    const response = await api.get('/downloads/stats');
    return response.data;
  },

  async getNoteDownloadHistory(noteId, params = {}) {
    const response = await api.get(`/downloads/note/${noteId}/history`, { params });
    return response.data;
  },
};
