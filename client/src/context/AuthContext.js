import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState
} from 'react';
import {
  clearToken,
  getToken,
  loginWithGoogleIdToken,
  restoreSession,
  signOut
} from '../services/authService';
import { signOutFromGoogle } from '../services/googleAuth';
import { getErrorMessage, isUnauthorizedError } from '../utils/errorHandler';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [accessDenied, setAccessDenied] = useState(false);

  const restoreAuthentication = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const token = await getToken();

      if (!token) {
        setUser(null);
        setAccessDenied(false);
        return;
      }

      const currentUser = await restoreSession(token);
      setUser(currentUser);
    } catch (restoreError) {
      if (isUnauthorizedError(restoreError)) {
        setUser(null);
        setAccessDenied(false);

        try {
          await clearToken();
        } catch (storageError) {
          setError(`Could not clear the expired session: ${getErrorMessage(storageError)}`);
        }

        return;
      }

      setError(getErrorMessage(restoreError));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    restoreAuthentication();
  }, [restoreAuthentication]);

  const login = useCallback(async (idToken) => {
    setIsLoading(true);
    setError(null);
    setAccessDenied(false);

    try {
      const session = await loginWithGoogleIdToken(idToken);
      setUser(session.user);
      return session.user;
    } catch (loginError) {
      setUser(null);
      setError(getErrorMessage(loginError));
      setAccessDenied(loginError?.response?.status === 403);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const token = await getToken();
      if (token) {
        await signOut(token);
      } else {
        await clearToken();
      }
    } catch (logoutError) {
      try {
        await clearToken();
      } catch (storageError) {
        setError(
          `Could not clear the saved session: ${getErrorMessage(storageError)}`
        );
      }

      setError((currentError) =>
        currentError ||
        `Signed out on this device, but the server session could not be revoked: ${getErrorMessage(logoutError)}`
      );
    } finally {
      try {
        await signOutFromGoogle();
      } catch (googleLogoutError) {
        setError((currentError) =>
          currentError ||
          `Signed out of the application, but Google sign-out failed: ${getErrorMessage(googleLogoutError)}`
        );
      }

      setUser(null);
      setIsLoading(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);
  const reportError = useCallback((message) => setError(message), []);
  const clearAccessDenied = useCallback(() => setAccessDenied(false), []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      error,
      accessDenied,
      login,
      logout,
      restoreAuthentication,
      clearError,
      reportError,
      clearAccessDenied
    }),
    [
      user,
      isLoading,
      error,
      accessDenied,
      login,
      logout,
      restoreAuthentication,
      clearError,
      reportError,
      clearAccessDenied
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
