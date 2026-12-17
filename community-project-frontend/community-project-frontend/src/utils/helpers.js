/**
 * Returns the default dashboard path for a given user role.
 */
export const getDashboardPathByRole = (role) => {
  const normalized = String(role || '').toLowerCase();
  if (normalized === 'admin') return '/admin/dashboard';
  return '/student/dashboard';
};

/**
 * Formats an ISO date string into a readable date.
 */
export const formatDate = (dateString) => {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Formats file size in bytes into KB / MB.
 */
export const formatFileSize = (bytes) => {
  if (!bytes || typeof bytes !== 'number') return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

/**
 * Saves a Blob directly as a file download without navigating or opening a blank tab.
 */
export const saveBlobAsFile = (blob, fileName) => {
  if (!blob) return false;
  const blobUrl = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = fileName || 'note.pdf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1000);
  return true;
};

/**
 * Triggers a browser download/open for a file URL.
 */
export const triggerFileDownload = (url, fileName) => {
  if (!url) return false;
  const link = document.createElement('a');
  link.href = url;
  if (fileName) link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
};
