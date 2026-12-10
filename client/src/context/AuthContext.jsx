import { createContext, useContext, useState, useEffect } from 'react';
import {
  loginUserApi,
  registerUserApi,
  getUserProfileApi,
  updateUserProfileApi,
} from '../api/authApi';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('ft_user');
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('ft_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifySession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await getUserProfileApi();
        if (res.success && res.data) {
          setUser(res.data);
          localStorage.setItem('ft_user', JSON.stringify(res.data));
        }
      } catch (error) {
        localStorage.removeItem('ft_token');
        localStorage.removeItem('ft_user');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifySession();
  }, [token]);

  const saveSession = (authToken, userData) => {
    localStorage.setItem('ft_token', authToken);
    localStorage.setItem('ft_user', JSON.stringify(userData));
    setToken(authToken);
    setUser(userData);
  };

  const login = async (credentials) => {
    const res = await loginUserApi(credentials);
    if (res.success) {
      saveSession(res.data.token, res.data.user);
    }
    return res;
  };

  const register = async (userData) => {
    const res = await registerUserApi(userData);
    if (res.success) {
      saveSession(res.data.token, res.data.user);
    }
    return res;
  };

  const updateProfile = async (profileData) => {
    const res = await updateUserProfileApi(profileData);
    if (res.success && res.data) {
      setUser(res.data);
      localStorage.setItem('ft_user', JSON.stringify(res.data));
    }
    return res;
  };

  const logout = () => {
    localStorage.removeItem('ft_token');
    localStorage.removeItem('ft_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        loading,
        login,
        register,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);