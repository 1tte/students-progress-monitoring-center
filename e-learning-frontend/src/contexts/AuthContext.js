import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../api/api';

const AuthContext = createContext();

// --- Helper untuk menyimpan/mengambil data user di localStorage ---
const USER_INFO_KEY = 'userInfo';

const saveUserInfo = (userData) => {
    localStorage.setItem(USER_INFO_KEY, JSON.stringify(userData));
};

const removeUserInfo = () => {
    localStorage.removeItem(USER_INFO_KEY);
};
// ------------------------------------------------------------------

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const validateToken = async () => {
        try {
            const response = await api.get('/auth/validate-token');
            const { name, role, email, _id } = response.data;
            
            const userData = { name, email, role, _id };
            setUser(userData); 
            // [PERBAIKAN] Simpan data user ke localStorage saat token valid
            saveUserInfo(userData); 
        } catch (error) {
            console.error('Token tidak valid:', error);
            // [PERBAIKAN] Hapus data user dari localStorage jika token invalid
            removeUserInfo();
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Ambil data dari localStorage saat mount, untuk menghindari flicker jika token valid
        const localUser = localStorage.getItem(USER_INFO_KEY);
        if (localUser) {
            setUser(JSON.parse(localUser));
        }
        validateToken();
    }, []);

    const login = async (email, password) => {
        const response = await api.post('/auth/login', { email, password });
        const { name, role, email: userEmail, _id } = response.data;
        
        const userData = { name, email: userEmail, role, _id };
        setUser(userData);
        
        // [PERBAIKAN] Simpan data user ke localStorage setelah login sukses
        saveUserInfo(userData);
        
        return userData;
    };

    const logout = async () => {
        await api.post('/auth/logout');
        setUser(null);
        // [PERBAIKAN] Hapus data user dari localStorage saat logout
        removeUserInfo();
    };

    // FORMAT ONE-LINER UNTUK MENGHILANGKAN WHITESPACE
    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
