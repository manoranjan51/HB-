import api from './api';
import { clearToken, getToken, saveToken } from './tokenStorage';

export async function loginWithGoogleIdToken(idToken) {
  const response = await api.post('/api/auth/google', { idToken });

  if (
    typeof response.data?.token !== 'string' ||
    !response.data.user ||
    typeof response.data.user.email !== 'string'
  ) {
    throw new Error('The authentication server returned an invalid session response.');
  }

  await saveToken(response.data.token);
  return response.data;
}

export async function restoreSession(token) {
  const response = await api.get('/api/auth/me', {
    headers: { Authorization: `Bearer ${token}` }
  });

  return response.data.user;
}

export async function signOut(token) {
  try {
    await api.post(
      '/api/auth/logout',
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
  } finally {
    await clearToken();
  }
}

export async function getProtectedProfile() {
  const token = await getToken();

  if (!token) {
    throw new Error('Your session has ended. Please sign in again.');
  }

  const response = await api.get('/api/users/profile', {
    headers: { Authorization: `Bearer ${token}` }
  });

  return response.data.user;
}

export { clearToken, getToken };
