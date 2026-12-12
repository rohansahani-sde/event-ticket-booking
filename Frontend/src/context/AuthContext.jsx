import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';
import { AuthContext } from './authContextInstance';

/**
 * Extract the backend error message when available, falling back to a default message.
 */
function getErrorMessage(error, fallback) {
  return error?.response?.data?.message || error?.message || fallback;
}

/**
 * Provides authentication state and actions (login, register, logout) across the application.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('token')));

  // Restore the signed-in user on startup when a JWT is already stored.
  useEffect(() => {
    let active = true;

    async function loadCurrentUser() {
      const storedToken = localStorage.getItem('token');
      if (!storedToken) {
        if (active) {
          setLoading(false);
        }
        return;
      }

      try {
        const response = await api.get('/auth/me');
        if (active) {
          setUser(response.data);
          setToken(storedToken);
        }
      } catch {
        // Clear stale or invalid tokens so the user is treated as signed out.
        localStorage.removeItem('token');
        if (active) {
          setUser(null);
          setToken(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadCurrentUser();

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token: nextToken, user: nextUser } = response.data;
      localStorage.setItem('token', nextToken);
      setToken(nextToken);
      setUser(nextUser);
      return nextUser;
    } catch (error) {
      throw new Error(getErrorMessage(error, 'Unable to sign in. Please try again.'));
    }
  }, []);

  const register = useCallback(async (name, email, password) => {
    try {
      const response = await api.post('/auth/register', { name, email, password });
      const { token: nextToken, user: nextUser } = response.data;
      localStorage.setItem('token', nextToken);
      setToken(nextToken);
      setUser(nextUser);
      return nextUser;
    } catch (error) {
      throw new Error(getErrorMessage(error, 'Unable to create account. Please try again.'));
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
