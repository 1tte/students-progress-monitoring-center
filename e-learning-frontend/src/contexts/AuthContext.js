import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../api/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const validateToken = async () => {
    try {
      const response = await api.get('/auth/validate-token');
      const { name, role, email, _id } = response.data;
      setUser({ name, email, role, _id }); // Set user state from backend response
    } catch (error) {
      console.error('Token tidak valid:', error);
      // No need to clear local storage as JWT is in cookies now
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    validateToken();
  }, []);

  const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    const { name, role, email: userEmail, _id } = response.data;
    const userData = { name, email: userEmail, role, _id };
    setUser(userData);
    return userData;
  };

  const logout = async () => {
    await api.post('/auth/logout');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);