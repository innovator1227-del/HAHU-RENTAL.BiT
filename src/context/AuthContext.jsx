import { createContext, useContext, useState, useEffect, useCallback } from "react";
import authService from "../services/authService";
import { TOKEN_STORAGE_KEY } from "../services/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }

    try {
      const currentUser = await authService.getMe();
      setUser(currentUser);
      return currentUser;
    } catch {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshUser();

    const handleSessionExpired = () => {
      clearSession();
    };
    window.addEventListener("hahu:session-expired", handleSessionExpired);
    return () => window.removeEventListener("hahu:session-expired", handleSessionExpired);
  }, [refreshUser, clearSession]);

  const login = async (email, password, role = "user") => {
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const result =
        role === "admin"
          ? await authService.adminLogin({ email: normalizedEmail, password })
          : await authService.login({ email: normalizedEmail, password, role });

      localStorage.setItem(TOKEN_STORAGE_KEY, result.token);
      setUser(result.user);
      return { success: true, user: result.user };
    } catch (error) {
      return { success: false, error: error.message || "Unable to sign in." };
    }
  };

  const register = async ({ fullName, email, password, phone }) => {
    try {
      const result = await authService.register({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        phone: phone?.trim() || "",
      });

      localStorage.setItem(TOKEN_STORAGE_KEY, result.token);
      setUser(result.user);
      return { success: true, user: result.user };
    } catch (error) {
      return { success: false, error: error.message || "Unable to create account." };
    }
  };

  const logout = async () => {
    try {
      if (localStorage.getItem(TOKEN_STORAGE_KEY)) {
        await authService.logout();
      }
    } catch {
      // Proceed to clear local session even if server call fails
    } finally {
      clearSession();
    }
  };

  const updateUserState = (nextUser) => {
    setUser(nextUser);
  };

  const isAdmin = () => user?.role === "admin";

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        register,
        refreshUser,
        updateUserState,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
