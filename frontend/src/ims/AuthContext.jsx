import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { apiFetch, setAccessToken, getAccessToken, refreshAccessToken } from "./api";
import { imsSuccess } from "./notify";
import { buildImsClientContext } from "./clientContext";

const AUTH_BOOTSTRAP_TIMEOUT_MS = 2500;

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [lastConnection, setLastConnection] = useState(null);
  /** False until the first session probe finishes (IMS routes only). */
  const [sessionReady, setSessionReady] = useState(false);
  const loading = !sessionReady;
  /** Incrémenté à la connexion / déconnexion pour ignorer les résultats obsolètes du bootstrap. */
  const sessionGenerationRef = useRef(0);

  const refreshLastConnection = useCallback(async () => {
    try {
      const d = await apiFetch("/auth/last-connection");
      if (d?.meta && typeof d.meta === "object" && Object.keys(d.meta).length > 0) {
        setLastConnection(d.meta);
      }
    } catch {
      /* pas bloquant */
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const genAtStart = sessionGenerationRef.current;

    async function bootstrap() {
      try {
        let hasAccess = Boolean(getAccessToken());
        if (!hasAccess) {
          hasAccess = await refreshAccessToken({ timeoutMs: AUTH_BOOTSTRAP_TIMEOUT_MS });
        }

        if (cancelled || genAtStart !== sessionGenerationRef.current) return;

        if (!hasAccess) {
          setUser(null);
          return;
        }

        const data = await apiFetch("/auth/me");
        if (cancelled || genAtStart !== sessionGenerationRef.current) return;

        if (data?.user) {
          setUser(data.user);
          try {
            const { getSocket } = await import("./socket");
            getSocket();
          } catch {
            /* ignore */
          }
          void refreshLastConnection();
        } else {
          setUser(null);
        }
      } catch (e) {
        if (cancelled || genAtStart !== sessionGenerationRef.current) return;
        setAccessToken(null);
        setUser(null);
        setLastConnection(null);
      } finally {
        if (!cancelled && genAtStart === sessionGenerationRef.current) {
          setSessionReady(true);
        }
      }
    }

    const scheduleBootstrap = () => {
      void bootstrap();
    };

    let idleId;
    let timeoutId;
    if (typeof requestIdleCallback !== "undefined") {
      idleId = requestIdleCallback(scheduleBootstrap, { timeout: 1500 });
    } else {
      timeoutId = setTimeout(scheduleBootstrap, 0);
    }

    return () => {
      cancelled = true;
      if (idleId !== undefined && typeof cancelIdleCallback !== "undefined") {
        cancelIdleCallback(idleId);
      }
      if (timeoutId !== undefined) clearTimeout(timeoutId);
    };
  }, [refreshLastConnection]);

  const login = useCallback(async (username, password) => {
    sessionGenerationRef.current += 1;
    const client_context = buildImsClientContext();
    const data = await apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        username: String(username ?? "").trim(),
        password,
        client_context,
      }),
    });
    setAccessToken(data.access_token);
    try {
      const { getSocket } = await import("./socket");
      getSocket();
    } catch {
      /* ignore */
    }
    setUser(data.user);
    setLastConnection(
      data.connection_audit && typeof data.connection_audit === "object"
        ? data.connection_audit
        : null
    );
    setSessionReady(true);
    return data.user;
  }, []);

  /** Recharge l’utilisateur depuis l’API (droits à jour après changement de rôle / permissions). */
  const refreshUser = useCallback(async () => {
    const genAtStart = sessionGenerationRef.current;
    try {
      if (!getAccessToken()) return;
      const data = await apiFetch("/auth/me");
      if (genAtStart !== sessionGenerationRef.current) return;
      if (data?.user) setUser(data.user);
    } catch {
      /* session peut être invalide ; bootstrap ou logout gérera */
    }
  }, []);

  const logout = useCallback(async () => {
    sessionGenerationRef.current += 1;
    try {
      await apiFetch("/auth/logout", { method: "POST" });
    } catch {
      /* déconnexion tolérante */
    }
    try {
      const { getSocket } = await import("./socket");
      getSocket().disconnect();
    } catch {
      /* no-op */
    }
    imsSuccess("Déconnexion réussie.");
    setAccessToken(null);
    setUser(null);
    setLastConnection(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      lastConnection,
      loading,
      sessionReady,
      login,
      logout,
      refreshUser,
      refreshLastConnection,
    }),
    [user, lastConnection, loading, sessionReady, login, logout, refreshUser, refreshLastConnection]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
