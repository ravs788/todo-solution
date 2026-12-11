import React, { useState, useContext, useRef } from "react";
import AuthContext from "../context/AuthContext";
import { useEffect } from "react";
import "../css/ui.css";
import Button from "./ui/Button";
import Feedback from "./ui/Feedback";
import useCompletionGuard from "../hooks/useCompletionGuard";
import ThemeToggle from "./ThemeToggle";

const Login = ({ message, onLogin, switchToRegister, onRender }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const submitting = useRef(false);
  const captureCompletion = useCompletionGuard();
  const { login: authContextLogin } = useContext(AuthContext);


  useEffect(() => {
    document.title = "Sign in | Todo List App";
    if (typeof onRender === "function") {
      onRender();
    }
  }, [onRender]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting.current) return;
    const isCurrent = captureCompletion();
    submitting.current = true;
    setPending(true);
    setError("");
    try {
      const apiBase = process.env.REACT_APP_API_BASE_URL;
      const response = await fetch(`${apiBase}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      if (!isCurrent()) return;
      if (!response.ok) {
        setError(response.status === 403 ? "Sign-in is not permitted for this account. Contact your administrator." : response.status >= 500 ? "Sign-in is temporarily unavailable. Please try again." : "Invalid username or password. New accounts require administrator approval.");
        return;
      }

      const token = await response.text();
      if (!isCurrent()) return;
      if (typeof authContextLogin === "function") {
        authContextLogin(token);
      }
      if (typeof onLogin === "function") onLogin(token);
    } catch (err) {
      if (isCurrent()) setError("Login failed. Check your connection and try again.");
    } finally {
      submitting.current = false;
      setPending(false);
    }
  };

  return (
    <main className="ui-auth-page" aria-labelledby="login-heading">
      <section className="ui-auth-card">
        <div className="ui-auth-tools">
          <div className="ui-auth-brand">
            <img src="/todo-mark.svg" alt="Logo" className="ui-auth-logo" />
            <span>Todo List App</span>
          </div>
          <ThemeToggle colorVar="--ui-text" />
        </div>
        <h1 id="login-heading">Welcome Back!</h1>
        <p className="ui-auth-intro">Sign in to your account</p>
        <form onSubmit={handleSubmit} aria-busy={pending}>
          <div className="ui-auth-field">
            <label htmlFor="login-username">Username</label>
            <input id="login-username" type="text" value={username} autoFocus
              autoComplete="username" maxLength={100} required disabled={pending} className="ui-input"
              onChange={(e) => setUsername(e.target.value)} placeholder="e.g. johndoe" />
          </div>
          <div className="ui-auth-field">
            <label htmlFor="login-password">Password</label>
            <input id="login-password" type="password" value={password}
              autoComplete="current-password" maxLength={100} required disabled={pending} className="ui-input"
              onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" />
          </div>
          <Button type="submit" className="ui-auth-submit" busy={pending}>Login</Button>
        </form>
        {message && <Feedback>{message}</Feedback>}
        {error && <Feedback tone="danger">{error}</Feedback>}
        <div className="ui-auth-links">
          <button type="button" onClick={switchToRegister} disabled={pending} className="ui-text-button">
            Need an account? <span className="text-underline">Register</span> here
          </button>
          <button type="button" disabled title="Password recovery is currently unavailable"
            aria-describedby="recovery-note" className="ui-text-button">Forgot password?</button>
          <p id="recovery-note" className="ui-auth-note">Password recovery is currently unavailable.</p>
        </div>
      </section>
    </main>
  );
};

export default Login;
