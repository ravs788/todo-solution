import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import Login from '../components/Login';
import Register from '../components/Register';
import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';

for (const [name, Component] of [['Login', Login], ['Register', Register]]) {
  test(`${name} blocks a second submit, preserves failed input and allows explicit retry`, async () => {
    let resolve;
    const originalFetch = global.fetch;
    global.fetch = jest.fn(() => new Promise(done => { resolve = done; }));
    try {
      render(<ThemeProvider><AuthProvider><Component /></AuthProvider></ThemeProvider>);
      fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'release-planner' } });
      fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'workspace-passphrase' } });
      if (name === 'Register') fireEvent.change(screen.getByLabelText('Confirm Password'), { target: { value: 'workspace-passphrase' } });
      const button = screen.getByRole('button', { name, exact: true });
      fireEvent.submit(button.closest('form'));
      fireEvent.submit(button.closest('form'));
      expect(global.fetch).toHaveBeenCalledTimes(1);
      expect(button).toBeDisabled();
      await act(async () => resolve({ ok: false, status: 503, json: () => Promise.reject(new Error('not JSON')) }));
      expect(await screen.findByRole('alert')).toBeVisible();
      expect(screen.getByLabelText('Username')).toHaveValue('release-planner');
      expect(screen.getByLabelText('Password')).toHaveValue('workspace-passphrase');
      expect(button).toBeEnabled();
      fireEvent.submit(button.closest('form'));
      expect(global.fetch).toHaveBeenCalledTimes(2);
      await act(async () => resolve({ ok: false, status: 503, json: async () => ({}) }));
    } finally { global.fetch = originalFetch; }
  });
}
