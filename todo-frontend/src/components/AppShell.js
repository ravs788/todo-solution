import React, { useRef, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import HistoryControls from './HistoryControls';
import ThemeToggle from './ThemeToggle';
import Button from './ui/Button';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import '../css/ui.css';

export default function AppShell({ showAdmin = false, onLogout, children }) {
  const content = useRef(null);
  const { pathname } = useLocation();
  useEffect(() => {
    content.current?.focus({ preventScroll: true });
    document.title = `${content.current?.querySelector("h2")?.textContent || "Workspace"} | Todo List App`;
  }, [pathname, showAdmin]);
  useKeyboardShortcuts();

  return (
    <div className="ui-shell">
      <a className="ui-skip-link" href="#main-content" onClick={event => {
        event.preventDefault();
        content.current?.focus();
      }}>Skip to main content</a>
      <header className="ui-shell-header">
        <div className="ui-shell-frame">
          <div className="ui-shell-topline">
            <div className="ui-shell-brand">
              <img src="/todo-mark.svg" alt="" width="40" height="40" />
              <div><h1 className="ui-shell-title">Todo List App</h1><p className="ui-shell-caption">Your task workspace</p></div>
            </div>
            <div className="ui-shell-actions" role="group" aria-label="Workspace actions">
              <HistoryControls />
              <ThemeToggle colorVar="--ui-text" />
              <Button variant="secondary" onClick={onLogout}>Logout</Button>
            </div>
          </div>
          <nav className="ui-shell-nav" aria-label="Primary">
            <NavLink className="ui-nav-link" to="/" end>Home</NavLink>
            <NavLink className="ui-nav-link" to="/create">Create Todo</NavLink>
            <NavLink className="ui-nav-link" to="/settings">Settings</NavLink>
            {showAdmin && <NavLink className="ui-nav-link" to="/admin">Admin Panel</NavLink>}
          </nav>
        </div>
      </header>
      <main id="main-content" ref={content} tabIndex={-1} aria-label="Workspace" className="ui-workspace">
        {children}
      </main>
    </div>
  );
}
