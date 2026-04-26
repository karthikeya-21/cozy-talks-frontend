"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { api, ApiError } from "@/lib/api";
import { getAvatarColor } from "@/lib/avatar";
import { mapApiUserToAuthUser } from "@/lib/mappers";
import { disconnectChatSocket } from "@/lib/socket-client";
import type { AuthState, AuthUser } from "@/lib/types";

interface AuthContextValue {
  auth: AuthState;
  isAuthenticated: boolean;
  isReady: boolean;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  logout: () => void;
  register: (payload: { name: string; email: string; password: string; avatarUrl?: string }) => Promise<void>;
  updateProfile: (fields: Partial<Pick<AuthUser, "name" | "email" | "avatarUrl">>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const storageKey = "cozytalks-auth";

function emptyAuth(): AuthState {
  return {
    token: "",
    user: {
      id: 0,
      name: "",
      email: "",
      avatarSeed: "?",
      avatarColor: getAvatarColor(0),
      avatarUrl: null,
    },
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [auth, setAuth] = useState<AuthState>(emptyAuth);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function hydrateAuth() {
      const savedAuth = window.localStorage.getItem(storageKey);
      if (!savedAuth) {
        if (!cancelled) {
          setIsReady(true);
        }
        return;
      }

      try {
        const parsed = JSON.parse(savedAuth) as AuthState;
        if (!parsed.token) {
          window.localStorage.removeItem(storageKey);
          if (!cancelled) {
            setIsReady(true);
          }
          return;
        }

        const user = await api.me(parsed.token);
        if (!cancelled) {
          setAuth({
            token: parsed.token,
            user: mapApiUserToAuthUser(user),
          });
          setIsReady(true);
        }
      } catch (error) {
        window.localStorage.removeItem(storageKey);
        if (!cancelled) {
          setAuth(emptyAuth());
          setIsReady(true);
        }
        if (!(error instanceof ApiError)) {
          console.error(error);
        }
      }
    }

    hydrateAuth();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isReady) {
      return;
    }

    if (!auth.token) {
      window.localStorage.removeItem(storageKey);
      return;
    }

    window.localStorage.setItem(storageKey, JSON.stringify(auth));
  }, [auth, isReady]);

  const value = useMemo<AuthContextValue>(
    () => ({
      auth,
      isAuthenticated: Boolean(auth.token),
      isReady,
      login: async ({ email, password }) => {
        const response = await api.login({ email, password });
        setAuth({
          token: response.accessToken,
          user: mapApiUserToAuthUser(response.user),
        });
      },
      logout: () => {
        window.localStorage.removeItem(storageKey);
        disconnectChatSocket();
        setAuth(emptyAuth());
      },
      register: async ({ name, email, password, avatarUrl }) => {
        const response = await api.register({ name, email, password, avatarUrl });
        setAuth({
          token: response.accessToken,
          user: mapApiUserToAuthUser(response.user),
        });
      },
      updateProfile: async (fields) => {
        if (!auth.token) {
          throw new ApiError("You must be logged in to update your profile.", 401);
        }

        const body: { name?: string; email?: string; avatarUrl?: string | null } = {
          name: fields.name,
          email: fields.email,
        };

        if (Object.prototype.hasOwnProperty.call(fields, "avatarUrl")) {
          body.avatarUrl = fields.avatarUrl ?? null;
        }

        const updatedUser = await api.updateMe(auth.token, {
          ...body,
        });

        setAuth((current) => ({
          token: current.token,
          user: mapApiUserToAuthUser(updatedUser),
        }));
      },
    }),
    [auth, isReady],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
