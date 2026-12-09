import React from "react";
import { Link } from "react-router-dom";

export default function RecoveryUnavailable() {
  return (
    <main className="app-card">
      <h2>Password recovery is currently unavailable</h2>
      <p>Email recovery has not been enabled.</p>
      <Link to="/">Back to login</Link>
    </main>
  );
}
