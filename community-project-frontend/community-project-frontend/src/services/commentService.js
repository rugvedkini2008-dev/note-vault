import api from './api';

export const commentService = {
  async getNoteComments(noteId, params = {}) {
    const response = await api.get(`/comments/note/${noteId}`, { params });
    return response.data;
  },

  async addComment(noteId, commentText) {
    const response = await api.post(`/comments/note/${noteId}`, { commentText });
    return response.data;
  },

  async updateComment(commentId, commentText) {
    const response = await api.patch(`/comments/${commentId}`, { commentText });
    return response.data;
  },

  async deleteComment(commentId) {
    const response = await api.delete(`/comments/${commentId}`);
    return response.data;
  },

  async adminDeleteComment(commentId) {
    const response = await api.delete(`/comments/admin/${commentId}`);
    return response.data;
  },
};
