// src/context/AuthContext.js
import React, { createContext, useState, useEffect, useCallback, useMemo } from "react";

const AuthContext = createContext();

// Simple decoder for JWT payload
function parseJwt(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

const readToken = () => localStorage.getItem("jwtToken") || "";

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(() => ({ token: readToken(), revision: 0 }));
  const syncSession = useCallback(() => {
    const token = readToken();
    setSession(previous => previous.token === token ? previous : {
      token, revision: previous.revision + 1
    });
  }, []);

  useEffect(() => {
    const onStorage = event => {
      if ((!event.storageArea || event.storageArea === localStorage) &&
          (event.key === "jwtToken" || event.key === null)) syncSession();
    };
    window.addEventListener("storage", onStorage);
    syncSession();
    return () => window.removeEventListener("storage", onStorage);
  }, [syncSession]);

  const login = (token) => {
    localStorage.setItem("jwtToken", token);
    syncSession();
  };

  const logout = () => {
    localStorage.removeItem("jwtToken");
    sessionStorage.removeItem("undoRedoHistory");
    syncSession();
  };

  const user = useMemo(() => {
    const payload = parseJwt(session.token);
    return payload?.sub ? {
      username: payload.sub,
      role: payload.role || "USER",
      status: payload.status || "ACTIVE"
    } : null;
  }, [session.token]);

  return (
    <AuthContext.Provider value={{ token: session.token, sessionRevision: session.revision, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
