import React, { useState, useEffect, useContext } from "react";
import { BrowserRouter as Router, Route, Routes, Link, useNavigate } from "react-router-dom";
import TodoList from "./components/TodoList";
import TodoForm from "./components/TodoForm";
import TodoUpdate from "./components/TodoUpdate";
import TodoDelete from "./components/TodoDelete";
import TodoDetails from "./components/TodoDetails";
import Settings from "./components/Settings";
import Login from "./components/Login";
import Register from "./components/Register";
import AdminPanel from "./components/AdminPanel";
import RecoveryUnavailable from "./components/RecoveryUnavailable";
import AppShell from "./components/AppShell";
import ToastContainer from "./components/ToastContainer";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider, useToast } from "./context/ToastContext";
import { UndoRedoProvider, useUndoRedo } from "./context/UndoRedoContext";
import AuthContext from "./context/AuthContext";

function AllRoutes({ authToken, handleLogin, handleLogout, loginMessage, setLoginMessage }) {
  const { user, logout } = useContext(AuthContext) || {};
  const navigate = useNavigate();

  const { clear: clearHistory } = useUndoRedo();
  const { clearToasts } = useToast();
  const isAdmin = user && (user.role === "ADMIN" || user.authorities?.includes("ROLE_ADMIN"));
  const logoutFromWorkspace = () => {
    clearHistory();
    clearToasts();
    logout();
    handleLogout();
    navigate("/login", { replace: true });
  };

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/reset-password" element={<RecoveryUnavailable />} />
      <Route path="/forgot-password" element={<RecoveryUnavailable />} />
      <Route
        path="/register"
        element={
          <Register
            switchToLogin={() => navigate("/", { replace: false })}
            onRegistered={() => {
              setLoginMessage("Registration successful. Your account needs to be approved by an admin before login.");
              navigate("/", { replace: false });
            }}
          />
        }
      />
      {authToken ? (
        <Route
          path="/*"
          element={
            <AppShell showAdmin={Boolean(isAdmin)} onLogout={logoutFromWorkspace}>
              <Routes>
                <Route path="/" element={<TodoList />} />
                <Route path="/create" element={<TodoForm />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/update/:id" element={<TodoUpdate />} />
                <Route path="/delete/:id" element={<TodoDelete />} />
                <Route path="/todo/:id" element={<TodoDetails />} />
                {isAdmin && (
                  <Route path="/admin" element={<AdminPanel />} />
                )}
                <Route path="*" element={<section className="ui-panel"><h2>Page unavailable</h2><p>This page does not exist or is not available to your account.</p><Link className="ui-nav-link" to="/">Back to Todos</Link></section>} />
              </Routes>
            </AppShell>
          }
        />
      ) : (
        <Route
          path="*"
          element={
            <Login
              message={loginMessage}
              onLogin={token => {
                handleLogin(token);
                navigate("/", { replace: true });
              }}
              switchToRegister={() => navigate("/register", { replace: false })}
            />
          }
        />
      )}
    </Routes>
  );
}


function App() {
  const [authToken, setAuthToken] = useState(
    () => localStorage.getItem("jwtToken") || ""
  );

  useEffect(() => {
    // In case localStorage changes elsewhere (e.g. logout/login in another tab)
    function syncAuth() {
      setAuthToken(localStorage.getItem("jwtToken") || "");
    }
    window.addEventListener("storage", syncAuth);
    return () => window.removeEventListener("storage", syncAuth);
  }, []);

  const handleLogin = (token) => {
    setAuthToken(token);
    setLoginMessage("");
  };

  const handleLogout = () => {
    localStorage.removeItem("jwtToken");
    setAuthToken("");
  };

  const [loginMessage, setLoginMessage] = useState("");

  return (
    <ThemeProvider>
      <AuthProvider>
        <UndoRedoProvider>
          <ToastProvider>
            <Router>
              <AllRoutes
                authToken={authToken}
                handleLogin={handleLogin}
                handleLogout={handleLogout}
                loginMessage={loginMessage}
                setLoginMessage={setLoginMessage}
              />
              <ToastContainer />
            </Router>
          </ToastProvider>
        </UndoRedoProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
