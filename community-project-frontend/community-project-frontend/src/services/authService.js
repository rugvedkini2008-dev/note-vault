import api from './api';

export const authService = {
  /**
   * Register a new user account.
   * POST /api/v1/users/register
   */
  async register({ fullname, username, email, password }) {
    const response = await api.post('/users/register', {
      fullname,
      username,
      email,
      password,
    });
    return response.data;
  },

  /**
   * Log in with email or username and password.
   * POST /api/v1/users/login
   */
  async login({ identifier, password }) {
    const trimmed = String(identifier || '').trim();
    const isEmail = trimmed.includes('@');
    const payload = isEmail
      ? { email: trimmed, password }
      : { username: trimmed, password };

    const response = await api.post('/users/login', payload);
    return response.data;
  },

  /**
   * Log out the current user and clear auth cookies.
   * POST /api/v1/users/logout
   */
  async logout() {
    const response = await api.post('/users/logout');
    return response.data;
  },

  /**
   * Fetch the currently authenticated user.
   * GET /api/v1/users/me
   */
  async getCurrentUser() {
    const response = await api.get('/users/me');
    return response.data;
  },

  /**
   * Update the current user's profile (fullname, username).
   * PATCH /api/v1/users/me
   */
  async updateProfile({ fullname, username }) {
    const payload = {};
    if (fullname !== undefined) payload.fullname = fullname;
    if (username !== undefined) payload.username = username;

    const response = await api.patch('/users/me', payload);
    return response.data;
  },

  /**
   * Change the current user's password.
   * PATCH /api/v1/users/change-password
   */
  async changePassword({ currentPassword, newPassword }) {
    const response = await api.patch('/users/change-password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  },
};
