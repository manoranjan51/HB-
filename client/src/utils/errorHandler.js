export function getErrorMessage(error) {
  const apiMessage = error?.response?.data?.error;

  if (typeof apiMessage === 'string' && apiMessage.length > 0) {
    return apiMessage;
  }

  if (error?.code === 'ECONNABORTED') {
    return 'The request timed out. Check your connection and try again.';
  }

  if (error?.request && !error?.response) {
    return 'Unable to reach the server. Check your connection and API URL.';
  }

  if (typeof error?.message === 'string' && error.message.length > 0) {
    return error.message;
  }

  return 'Something went wrong. Please try again.';
}

export function isUnauthorizedError(error) {
  return error?.response?.status === 401;
}
