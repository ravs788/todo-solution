import React, { useState, useContext } from "react";
import { BrowserRouter as Router, Route, Routes, Link, useNavigate } from "react-router-dom";
import TodoList from "./components/TodoList";
import TodoForm from "./components/TodoForm";
import { TodoTemplateEditor, TodoTemplateList } from "./components/TodoTemplates";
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
import AuthContext, { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";
import { UndoRedoProvider } from "./context/UndoRedoContext";

function AllRoutes() {
  const { token, user, logout } = useContext(AuthContext);
  const [loginMessage, setLoginMessage] = useState("");
  const navigate = useNavigate();

  const isAdmin = user && (user.role === "ADMIN" || user.authorities?.includes("ROLE_ADMIN"));
  const logoutFromWorkspace = () => {
    logout();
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
      {token ? (
        <Route
          path="/*"
          element={
            <AppShell showAdmin={Boolean(isAdmin)} onLogout={logoutFromWorkspace}>
              <Routes>
                <Route path="/" element={<TodoList />} />
                <Route path="/create" element={<TodoForm />} />
                <Route path="/templates" element={<TodoTemplateList />} />
                <Route path="/templates/:id/edit" element={<TodoTemplateEditor />} />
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
              onLogin={() => navigate("/", { replace: true })}
              switchToRegister={() => navigate("/register", { replace: false })}
            />
          }
        />
      )}
    </Routes>
  );
}


function SessionWorkspace() {
  const { sessionRevision } = useContext(AuthContext);
  return (
    <UndoRedoProvider key={sessionRevision}>
      <ToastProvider>
        <AllRoutes />
        <ToastContainer />
      </ToastProvider>
    </UndoRedoProvider>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <SessionWorkspace />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
