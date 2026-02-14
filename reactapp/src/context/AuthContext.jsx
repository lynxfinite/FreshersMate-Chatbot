import React, { createContext, useContext, useState, useEffect } from "react";
import API from "../apiConfig";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    // Restore login state on refresh
    useEffect(() => {
        const savedToken = localStorage.getItem("token");
        const savedUser = localStorage.getItem("user");

        if (savedToken && savedUser) {
            setToken(savedToken);
            setUser(JSON.parse(savedUser));
        }
        setLoading(false);
    }, []);

    const signup = async (name, email, password, role) => {
        try {
            const res = await API.post("/user/signup", {
                name,
                email,
                password,
                role,
            });
            const { token: newToken, user: newUser } = res.data;

            localStorage.setItem("token", newToken);
            localStorage.setItem("user", JSON.stringify(newUser));
            setToken(newToken);
            setUser(newUser);

            return { success: true };
        } catch (error) {
            return {
                success: false,
                message:
                    error.response?.data?.message || "Signup failed. Please try again.",
            };
        }
    };

    const login = async (email, password) => {
        try {
            const res = await API.post("/user/login", { email, password });
            const { token: newToken, user: newUser } = res.data;

            localStorage.setItem("token", newToken);
            localStorage.setItem("user", JSON.stringify(newUser));
            setToken(newToken);
            setUser(newUser);

            return { success: true, role: newUser.role };
        } catch (error) {
            return {
                success: false,
                message:
                    error.response?.data?.message || "Login failed. Please try again.",
            };
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setToken(null);
        setUser(null);
    };

    const updateUser = (updatedUser) => {
        setUser(updatedUser);
        localStorage.setItem("user", JSON.stringify(updatedUser));
    };

    const value = {
        user,
        token,
        loading,
        signup,
        login,
        logout,
        updateUser,
        isAuthenticated: !!token,
        isAdmin: user?.role === "admin",
        isUser: user?.role === "user",
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
