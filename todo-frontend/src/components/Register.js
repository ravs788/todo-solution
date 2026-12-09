import React, { useRef, useState, useEffect } from "react";
import "../css/ui.css";
import Button from "./ui/Button";
import Feedback from "./ui/Feedback";
import ThemeToggle from "./ThemeToggle";

const Register = ({ onRegistered, switchToLogin }) => {
  useEffect(() => { document.title = "Create account | Todo List App"; }, []);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [pending, setPending] = useState(false);
  const submitting = useRef(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting.current) return;
    setError("");
    setSuccess("");

    if (!username.trim() || !password) {
      setError("Username and password are required.");
      return;
    }
    if (password !== passwordConfirm) {
      setError("Passwords do not match.");
      return;
    }

    submitting.current = true;
    setPending(true);
    try {
      const apiBase = process.env.REACT_APP_API_BASE_URL;
      const resp = await fetch(`${apiBase}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (resp.ok) {
        setSuccess(
          "Registration successful. Your account needs to be approved by an admin before login."
        );
        setUsername("");
        setPassword("");
        setPasswordConfirm("");
        if (onRegistered) onRegistered();
      } else {
        const data = await resp.json().catch(() => ({}));
        setError(data.message || (resp.status === 409 ? "Username already exists. Choose a different username." : "Registration failed."));
      }
    } catch {
      setError("Registration failed due to network or server error. Your input has been kept; try again.");
    } finally {
      submitting.current = false;
      setPending(false);
    }
  };

  return (
    <main className="ui-auth-page" aria-labelledby="register-heading">
      <section className="ui-auth-card">
        <div className="ui-auth-tools">
          <div className="ui-auth-brand"><img src="/todo-mark.svg" alt="Logo" className="ui-auth-logo" /><span>Todo List App</span></div>
          <ThemeToggle />
        </div>
        <h1 id="register-heading">Create Account</h1>
        <p className="ui-auth-intro">Create your workspace account. An administrator must approve it before you can sign in.</p>
        <form onSubmit={handleSubmit} noValidate aria-busy={pending} aria-describedby={error ? "registration-error" : undefined}>
          <div className="ui-auth-field">
            <label htmlFor="reg-username">Username</label>
            <input id="reg-username" value={username} onChange={e => setUsername(e.target.value)}
              required disabled={pending} autoComplete="username" className="ui-input" placeholder="Your username" />
          </div>
          <div className="ui-auth-field">
            <label htmlFor="reg-password">Password</label>
            <input id="reg-password" type="password" value={password} onChange={e => setPassword(e.target.value)}
              required disabled={pending} autoComplete="new-password" className="ui-input" placeholder="Choose password" />
          </div>
          <div className="ui-auth-field">
            <label htmlFor="reg-password-confirm">Confirm Password</label>
            <input id="reg-password-confirm" type="password" value={passwordConfirm} onChange={e => setPasswordConfirm(e.target.value)}
              required disabled={pending} autoComplete="new-password" className="ui-input" placeholder="Repeat password" />
          </div>
          <Button type="submit" busy={pending} className="ui-auth-submit">Register</Button>
        </form>
        {error && <Feedback id="registration-error" tone="danger">{error}</Feedback>}
        {success && <Feedback tone="success">{success}</Feedback>}
        <div className="ui-auth-links"><Button variant="secondary" onClick={switchToLogin} disabled={pending}>← Back to Login</Button></div>
      </section>
    </main>
  );
};

export default Register;
