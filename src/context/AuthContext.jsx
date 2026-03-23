import React, { createContext, useContext, useState, useEffect } from 'react';
import { getStorage, setStorage, FILES, clearStorage } from '../utils/storage';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check for logged-in user on mount
        const storedUser = getStorage(FILES.CURRENT_USER, null);
        if (storedUser) {
            setUser(storedUser);
        }
        setLoading(false);
    }, []);

    const login = (email, password) => {
        const users = getStorage(FILES.USERS, []);
        const foundUser = users.find(u => u.email === email && u.password === password);

        if (foundUser) {
            const { password, ...userWithoutPassword } = foundUser;
            setUser(userWithoutPassword);
            setStorage(FILES.CURRENT_USER, userWithoutPassword);
            return { success: true };
        }
        return { success: false, message: 'Invalid credentials' };
    };

    const signup = (userData) => {
        const users = getStorage(FILES.USERS, []);
        if (users.find(u => u.email === userData.email)) {
            return { success: false, message: 'User already exists' };
        }

        users.push(userData);
        setStorage(FILES.USERS, users);
        return { success: true };
    };

    const logout = () => {
        setUser(null);
        clearStorage(FILES.CURRENT_USER);
    };

    return (
        <AuthContext.Provider value={{ user, login, signup, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
