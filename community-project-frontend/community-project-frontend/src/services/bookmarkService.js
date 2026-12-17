import api from './api';

export const bookmarkService = {
  async addBookmark(noteId) {
    const response = await api.post(`/bookmarks/note/${noteId}`);
    return response.data;
  },

  async removeBookmark(bookmarkId) {
    const response = await api.delete(`/bookmarks/${bookmarkId}`);
    return response.data;
  },

  async getMyBookmarks(params = {}) {
    const response = await api.get('/bookmarks', { params });
    return response.data;
  },

  async checkBookmarkStatus(noteId) {
    const response = await api.get(`/bookmarks/status/${noteId}`);
    return response.data;
  },
};
