import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { ApiError, apiRequest, clearAuthToken, getAuthToken, setAuthToken, warmupApi } from "@/lib/api";
import { removePasscode } from "@/lib/passcode";

const AUTH_USER_ID_KEY = "auth_user_id";
const AUTH_USERNAME_KEY = "auth_username";

function persistAuthIdentity(profile: Profile | null) {
  if (!profile?.id) {
    localStorage.removeItem(AUTH_USER_ID_KEY);
    localStorage.removeItem(AUTH_USERNAME_KEY);
    return;
  }
  localStorage.setItem(AUTH_USER_ID_KEY, profile.id);
  localStorage.setItem(AUTH_USERNAME_KEY, profile.username || "");
}

interface Profile {
  id: string;
  user_id: string;
  email?: string;
  name: string | null;
  username: string | null;
  phone: string | null;
  gender: string | null;
  avatar_url: string | null;
  accent_color: string | null;
  created_at: string;
}

interface AppUser {
  id: string;
  email: string;
}

interface AuthContextType {
  user: AppUser | null;
  session: { token: string } | null;
  profile: Profile | null;
  loading: boolean;
  signUp: (email: string, password: string, meta?: Record<string, string>) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  profile: null,
  loading: true,
  signUp: async () => ({ error: null }),
  signIn: async () => ({ error: null }),
  signOut: async () => {},
  refreshProfile: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [session, setSession] = useState<{ token: string } | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const hydrateFromAuth = async () => {
    const token = getAuthToken();
    if (!token) {
      persistAuthIdentity(null);
      setUser(null);
      setSession(null);
      setProfile(null);
      setLoading(false);
      return;
    }

    const cachedUserId = localStorage.getItem(AUTH_USER_ID_KEY);
    if (cachedUserId) {
      setUser({ id: cachedUserId, email: "" });
      setSession({ token });
    }

    try {
      const data = await apiRequest<{ user: Profile; profile: Profile }>("/auth/me", { auth: true });
      if (getAuthToken() !== token) return;
      setUser({ id: data.user.id, email: data.user.email || "" });
      setSession({ token });
      setProfile(data.profile);
      persistAuthIdentity(data.profile);
    } catch (error) {
      if (getAuthToken() === token) {
        if (error instanceof ApiError && error.status === 401) {
          clearAuthToken();
          persistAuthIdentity(null);
          setUser(null);
          setSession(null);
          setProfile(null);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void warmupApi().catch((error) => {
      console.warn("API warm-up failed", error);
    });
    hydrateFromAuth();
  }, []);

  const signUp = async (email: string, password: string, meta?: Record<string, string>) => {
    try {
      const data = await apiRequest<{ token: string; user: Profile; profile: Profile }>("/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
          name: meta?.name?.trim() || "User",
          phone: meta?.phone?.trim() || null,
          gender: meta?.gender || null,
        }),
      });

      removePasscode();
      localStorage.removeItem("accent_color");
      setAuthToken(data.token);
      setSession({ token: data.token });
      setUser({ id: data.user.id, email: data.user.email || email.trim().toLowerCase() });
      setProfile(data.profile);
      persistAuthIdentity(data.profile);
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const data = await apiRequest<{ token: string; user: Profile; profile: Profile }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });

      removePasscode();
      localStorage.removeItem("accent_color");
      setAuthToken(data.token);
      setSession({ token: data.token });
      setUser({ id: data.user.id, email: data.user.email || email.trim().toLowerCase() });
      setProfile(data.profile);
      persistAuthIdentity(data.profile);
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signOut = async () => {
    clearAuthToken();
    removePasscode();
    localStorage.removeItem("accent_color");
    persistAuthIdentity(null);
    setUser(null);
    setSession(null);
    setProfile(null);
  };

  const refreshProfile = async () => {
    const token = getAuthToken();
    if (!token) return;
    const data = await apiRequest<{ profile: Profile }>("/profiles/me", { auth: true });
    setProfile(data.profile);
    setUser((prev) => prev || { id: data.profile.id, email: data.profile.email || "" });
    persistAuthIdentity(data.profile);
  };

  return (
    <AuthContext.Provider value={{ user, session, profile, loading, signUp, signIn, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
