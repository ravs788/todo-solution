import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";
import "../css/ui.css";

export default function RecoveryUnavailable() {
  useEffect(() => { document.title = "Recovery unavailable | Todo List App"; }, []);
  return (
    <main className="ui-auth-page" aria-labelledby="recovery-heading">
      <section className="ui-auth-card">
        <div className="ui-auth-tools"><span>Todo List App</span><ThemeToggle /></div>
        <h1 id="recovery-heading">Password recovery is currently unavailable</h1>
        <p className="ui-auth-intro">Email recovery has not been enabled. Contact your administrator for help accessing your account.</p>
        <Link className="ui-nav-link" to="/">Back to login</Link>
      </section>
    </main>
  );
}
