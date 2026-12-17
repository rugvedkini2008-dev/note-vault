import api from './api';

export const dashboardService = {
  /**
   * Fetch student dashboard statistics and recent approved notes.
   * Uses:
   * - GET /api/v1/notes?page=1&limit=5&sort=newest
   * - GET /api/v1/downloads/me?page=1&limit=5
   */
  async getStudentDashboardData() {
    const [notesRes, downloadsRes, myNotesRes, bookmarksRes, notificationsRes] =
      await Promise.allSettled([
        api.get('/notes', { params: { page: 1, limit: 5, sort: 'newest' } }),
        api.get('/downloads/me', { params: { page: 1, limit: 5 } }),
        api.get('/notes/my', { params: { page: 1, limit: 1 } }),
        api.get('/bookmarks', { params: { page: 1, limit: 1 } }),
        api.get('/notifications', { params: { page: 1, limit: 3 } }),
      ]);

    const notesData =
      notesRes.status === 'fulfilled' ? notesRes.value.data?.data : null;
    const downloadsData =
      downloadsRes.status === 'fulfilled' ? downloadsRes.value.data?.data : null;
    const myNotesData =
      myNotesRes.status === 'fulfilled' ? myNotesRes.value.data?.data : null;
    const bookmarksData =
      bookmarksRes.status === 'fulfilled' ? bookmarksRes.value.data?.data : null;
    const notificationsData =
      notificationsRes.status === 'fulfilled'
        ? notificationsRes.value.data?.data
        : null;

    return {
      totalAvailableNotes: notesData?.pagination?.total ?? null,
      recentNotes: notesData?.notes ?? [],
      totalDownloads: downloadsData?.pagination?.total ?? null,
      recentDownloads: downloadsData?.downloads ?? [],
      totalMyUploads: myNotesData?.pagination?.total ?? null,
      totalBookmarks: bookmarksData?.pagination?.total ?? null,
      unreadNotifications: notificationsData?.unreadCount ?? null,
      recentNotifications: notificationsData?.notifications ?? [],
      errors: {
        notes: notesRes.status === 'rejected' ? notesRes.reason : null,
        downloads: downloadsRes.status === 'rejected' ? downloadsRes.reason : null,
      },
    };
  },

  /**
   * Fetch admin dashboard statistics using existing backend endpoints.
   * Uses:
   * - GET /api/v1/users?page=1&limit=1
   * - GET /api/v1/departments?page=1&limit=1
   * - GET /api/v1/semesters?page=1&limit=1
   * - GET /api/v1/subjects?page=1&limit=1
   * - GET /api/v1/notes?page=1&limit=5&status=all&sort=newest
   * - GET /api/v1/notes?page=1&limit=1&status=pending
   * - GET /api/v1/downloads/stats
   */
  async getAdminDashboardData() {
    const [
      usersRes,
      departmentsRes,
      semestersRes,
      subjectsRes,
      allNotesRes,
      downloadStatsRes,
    ] = await Promise.allSettled([
      api.get('/users', { params: { page: 1, limit: 1 } }),
      api.get('/departments', { params: { page: 1, limit: 1 } }),
      api.get('/semesters', { params: { page: 1, limit: 1 } }),
      api.get('/subjects', { params: { page: 1, limit: 1 } }),
      api.get('/notes', { params: { page: 1, limit: 5, sort: 'newest' } }),
      api.get('/downloads/stats'),
    ]);

    const extractTotal = (result) =>
      result.status === 'fulfilled'
        ? result.value.data?.data?.pagination?.total ?? null
        : null;

    const allNotesData =
      allNotesRes.status === 'fulfilled' ? allNotesRes.value.data?.data : null;
    const downloadStatsData =
      downloadStatsRes.status === 'fulfilled'
        ? downloadStatsRes.value.data?.data
        : null;

    return {
      totalUsers: extractTotal(usersRes),
      totalDepartments: extractTotal(departmentsRes),
      totalSemesters: extractTotal(semestersRes),
      totalSubjects: extractTotal(subjectsRes),
      totalNotes: extractTotal(allNotesRes),
      recentNotes: allNotesData?.notes ?? [],
      totalDownloads: downloadStatsData?.totalDownloads ?? null,
    };
  },
};
