/**
 * Extracts a human-readable error message from an Axios/API error.
 * Matches the backend errorHandler format: { success: false, message, errors }
 */
export const getApiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (!error) return fallback;

  const data = error.response?.data;
  if (data) {
    if (Array.isArray(data.errors) && data.errors.length > 0) {
      return data.errors.join(', ');
    }
    if (typeof data.message === 'string' && data.message.trim()) {
      return data.message;
    }
  }

  if (error.code === 'ERR_NETWORK') {
    return 'Unable to connect to the server. Please check if the backend is running.';
  }

  return error.message || fallback;
};
