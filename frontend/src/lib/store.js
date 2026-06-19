import { createContext, useContext, useEffect, useState } from "react";
import { db } from "./mockData";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("placera_currentUser");
    if (saved) setUser(JSON.parse(saved));
    setLoading(false);
  }, []);

  const login = (email, password) => {
    const u = db.findUserByEmail(email);
    if (!u) return { error: "No account found with that email." };
    if (u.password !== password) return { error: "Incorrect password." };
    const safe = { ...u }; delete safe.password;
    localStorage.setItem("placera_currentUser", JSON.stringify(safe));
    setUser(safe);
    return { user: safe };
  };

  const signup = ({ name, email, password, role }) => {
    if (db.findUserByEmail(email)) return { error: "Email already registered." };
    const id = `u_${Date.now()}`;
    const u = {
      id, name, email, password, role,
      avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(email)}`,
      isVerified: true,
      createdAt: new Date().toISOString(),
    };
    db.addUser(u);
    if (role === "student") {
      db.upsertStudentProfile({ userId: id, bio: "", skills: [], resumeUrl: "", education: [], experience: [], links: {}, profileCompletion: 20 });
    } else if (role === "recruiter") {
      db.upsertRecruiterProfile({ userId: id, companyName: "", logoUrl: "", website: "", about: "", isVerified: false });
    }
    const safe = { ...u }; delete safe.password;
    localStorage.setItem("placera_currentUser", JSON.stringify(safe));
    setUser(safe);
    return { user: safe };
  };

  const logout = () => {
    localStorage.removeItem("placera_currentUser");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

// Theme management
export function useTheme() {
  const [theme, setTheme] = useState(() => localStorage.getItem("placera_theme") || "light");
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
    localStorage.setItem("placera_theme", theme);
  }, [theme]);
  return { theme, setTheme, toggle: () => setTheme((t) => (t === "dark" ? "light" : "dark")) };
}
