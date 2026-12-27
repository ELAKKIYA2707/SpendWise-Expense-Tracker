
import {
  createContext,
  useContext,
  useState
} from "react";

import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

  // Get logged-in user from localStorage
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("spendwise_user")
      ) || null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);

  // Check whether the user is authenticated
  const isAuthenticated =
    !!user &&
    !!localStorage.getItem("spendwise_token");

  // Save login or registration session
  const saveSession = (data) => {

    localStorage.setItem(
      "spendwise_token",
      data.token
    );

    const userData = {
      id: data.userId ?? data.id,
      fullName: data.fullName,
      email: data.email,
      profileImage: data.profileImage ?? null
    };

    localStorage.setItem(
      "spendwise_user",
      JSON.stringify(userData)
    );

    setUser(userData);
  };

  // Login
  const login = async (email, password) => {

    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email,
        password
      });

      saveSession(response.data);

      return response.data;

    } finally {
      setLoading(false);
    }
  };

  // Register
  const register = async (fullName, email, password) => {

    setLoading(true);

    try {
      const response = await api.post("/auth/register", {
        fullName,
        email,
        password
      });

      saveSession(response.data);

      return response.data;

    } finally {
      setLoading(false);
    }
  };

  // Update user information globally
  const updateUser = (data) => {

    const updatedUser = {
      id: data.id ?? user?.id,

      fullName:
        data.fullName ?? user?.fullName,

      email:
        data.email ?? user?.email,

      profileImage:
        data.profileImage !== undefined
          ? data.profileImage
          : user?.profileImage ?? null
    };

    // Update token if a new token is provided
    if (data.token) {
      localStorage.setItem(
        "spendwise_token",
        data.token
      );
    }

    localStorage.setItem(
      "spendwise_user",
      JSON.stringify(updatedUser)
    );

    setUser(updatedUser);
  };

  // Logout
  const logout = () => {

    // Remove authentication details
    localStorage.removeItem("spendwise_token");
    localStorage.removeItem("spendwise_user");

    // Clear user state
    setUser(null);

    // Redirect to Landing page
    window.location.href = import.meta.env.BASE_URL;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateUser,
        isAuthenticated
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom Auth hook
export function useAuth() {
  return useContext(AuthContext);
}

