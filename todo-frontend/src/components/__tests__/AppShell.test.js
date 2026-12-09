import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AppShell from '../AppShell';
import { ThemeProvider } from '../../context/ThemeContext';
import { UndoRedoProvider } from '../../context/UndoRedoContext';

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });
const shell = (props = {}, route = '/') => render(
  <MemoryRouter initialEntries={[route]}><ThemeProvider><UndoRedoProvider>
    <AppShell {...props}><h2>Task content</h2></AppShell>
  </UndoRedoProvider></ThemeProvider></MemoryRouter>
);

it('marks the active route and does not leave Home active on other screens', () => {
  shell();
  expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
  fireEvent.click(screen.getByRole('link', { name: 'Settings' }));
  expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
});
it('keeps admin navigation conditional and has exactly one logout action', () => {
  const { unmount } = shell();
  expect(screen.queryByRole('link', { name: 'Admin Panel' })).not.toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: 'Logout' })).toHaveLength(1);
  unmount();
  shell({ showAdmin: true }, '/admin');
  expect(screen.getByRole('link', { name: 'Admin Panel' })).toHaveAttribute('aria-current', 'page');
  expect(screen.getAllByRole('button', { name: 'Logout' })).toHaveLength(1);
});
it('puts the skip link first and moves focus to the main content', () => {
  shell();
  const skip = screen.getByRole('link', { name: 'Skip to main content' });
  expect(screen.getAllByRole('link')[0]).toBe(skip);
  fireEvent.click(skip);
  expect(screen.getByRole('main', { name: 'Workspace' })).toHaveFocus();
});
it('uses the supplied logout handler once', () => {
  const onLogout = jest.fn();
  shell({ onLogout });
  fireEvent.click(screen.getByRole('button', { name: 'Logout' }));
  expect(onLogout).toHaveBeenCalledTimes(1);
});
