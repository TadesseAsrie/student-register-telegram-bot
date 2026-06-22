import { createContext, useState, useEffect } from "react";
import axios from "axios";

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user")) || null,
  );
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("dark") === "true",
  );
  const [toast, setToast] = useState(null);

  useEffect(() => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common["Authorization"];
    }
  }, [token, user]);

  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
      localStorage.setItem("dark", "true");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("dark", "false");
    }
  }, [darkMode]);

  const triggerToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  return (
    <AppContext.Provider
      value={{
        token,
        setToken,
        user,
        setUser,
        darkMode,
        setDarkMode,
        toast,
        triggerToast,
      }}
    >
      {children}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 px-4 py-3 rounded-lg shadow-xl text-white font-medium z-50 transition-all transform animate-bounce ${toast.type === "error" ? "bg-red-600" : "bg-emerald-600"}`}
        >
          {toast.msg}
        </div>
      )}
    </AppContext.Provider>
  );
};
