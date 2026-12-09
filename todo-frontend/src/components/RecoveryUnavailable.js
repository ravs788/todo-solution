import React from "react";
import { Link } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";
import "../css/ui.css";

export default function RecoveryUnavailable() {
  return (
    <main className="ui-auth-page" aria-labelledby="recovery-heading">
      <section className="ui-auth-card">
        <div className="ui-auth-tools"><span>Todo List App</span><ThemeToggle /></div>
        <h2 id="recovery-heading">Password recovery is currently unavailable</h2>
        <p className="ui-auth-intro">Email recovery has not been enabled. Contact your administrator for help accessing your account.</p>
        <Link className="ui-nav-link" to="/login">Back to login</Link>
      </section>
    </main>
  );
}
