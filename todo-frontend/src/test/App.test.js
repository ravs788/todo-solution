import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';

jest.mock('axios', () => {
  const get = jest.fn();
  return {
    get,
    create: () => ({ get, interceptors: { request: { use: jest.fn() } } })
  };
});

const axios = require('axios');
const App = require('../App').default;

const session = role => `header.${btoa(JSON.stringify({ sub: 'task-owner', role, status: 'ACTIVE' }))}.signature`;

describe('application routing', () => {
  let apiBase;

  beforeEach(() => {
    apiBase = process.env.REACT_APP_API_BASE_URL;
    process.env.REACT_APP_API_BASE_URL = '';
    localStorage.clear();
    sessionStorage.clear();
    window.history.replaceState(null, '', '/');
    axios.get.mockResolvedValue({ data: [] });
    jest.spyOn(global, 'fetch').mockImplementation(async url => {
      if (url === '/api/todos' || url === '/api/admin/all-users') {
        return { ok: true, json: async () => [] };
      }
      throw new Error(`Unexpected request: ${url}`);
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    window.history.replaceState(null, '', '/');
    localStorage.clear();
    sessionStorage.clear();
    if (apiBase === undefined) delete process.env.REACT_APP_API_BASE_URL;
    else process.env.REACT_APP_API_BASE_URL = apiBase;
  });

  test('signing in and out updates workspace navigation and clears the session', async () => {
    const token = session('USER');
    fetch.mockResolvedValueOnce({ ok: true, text: async () => token });
    window.history.replaceState(null, '', '/create');
    render(<App />);
    expect(screen.queryByRole('navigation', { name: 'Primary' })).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'task-owner' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'test-password' } });
    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByRole('heading', { name: 'Todo List' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
    expect(localStorage.getItem('jwtToken')).toBe(token);
    expect(fetch).toHaveBeenCalledWith('/api/auth/login', expect.objectContaining({ method: 'POST' }));

    fireEvent.click(screen.getByRole('button', { name: 'Logout' }));
    expect(await screen.findByRole('heading', { name: 'Welcome Back!' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');
    expect(localStorage.getItem('jwtToken')).toBeNull();
    expect(screen.queryByRole('navigation', { name: 'Primary' })).not.toBeInTheDocument();
  });

  test('successful registration returns to sign-in with the approval message', async () => {
    fetch.mockResolvedValueOnce({ ok: true });
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Need an account/ }));
    expect(window.location.pathname).toBe('/register');
    fireEvent.click(screen.getByRole('button', { name: /Back to Login/ }));
    expect(screen.getByRole('heading', { name: 'Welcome Back!' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Need an account/ }));
    fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'new-user' } });
    fireEvent.change(screen.getByLabelText('Password', { exact: true }), { target: { value: 'test-password' } });
    fireEvent.change(screen.getByLabelText('Confirm Password'), { target: { value: 'test-password' } });
    fireEvent.click(screen.getByRole('button', { name: 'Register' }));

    expect(await screen.findByRole('heading', { name: 'Welcome Back!' })).toBeInTheDocument();
    expect(screen.getByText(/needs to be approved by an admin/)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
    expect(localStorage.getItem('jwtToken')).toBeNull();
    expect(fetch).toHaveBeenCalledWith('/api/auth/register', expect.objectContaining({ method: 'POST' }));
  });

  test('a member opening the admin route sees the unavailable page', async () => {
    localStorage.setItem('jwtToken', session('USER'));
    window.history.replaceState(null, '', '/admin');
    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Page unavailable' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Admin Panel' })).not.toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  test('an administrator can open the admin route and cross-tab logout hides it', async () => {
    const token = session('ADMIN');
    localStorage.setItem('jwtToken', token);
    window.history.replaceState(null, '', '/admin');
    render(<App />);

    expect(await screen.findByRole('heading', { name: /Admin Panel/ })).toBeInTheDocument();
    expect(await screen.findByText('No active users.')).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith('/api/admin/all-users', { headers: { Authorization: `Bearer ${token}` } });

    act(() => {
      localStorage.removeItem('jwtToken');
      window.dispatchEvent(new StorageEvent('storage', { key: 'jwtToken', oldValue: token, newValue: null }));
    });
    expect(await screen.findByRole('heading', { name: 'Welcome Back!' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Admin Panel/ })).not.toBeInTheDocument();
  });

  test('a cross-tab account change removes the old workspace before its request completes', async () => {
    const admin = session('ADMIN');
    const member = session('USER');
    let completeAdminRequest;
    fetch.mockImplementationOnce(() => new Promise(resolve => { completeAdminRequest = resolve; }));
    localStorage.setItem('jwtToken', admin);
    window.history.replaceState(null, '', '/admin');
    render(<App />);
    expect(await screen.findByRole('heading', { name: /Admin Panel/ })).toBeInTheDocument();

    await act(async () => {
      localStorage.setItem('jwtToken', member);
      window.dispatchEvent(new StorageEvent('storage', { key: 'jwtToken', oldValue: admin, newValue: member }));
    });
    expect(await screen.findByRole('heading', { name: 'Page unavailable' })).toBeInTheDocument();
    await act(async () => completeAdminRequest({ ok: true, json: async () => [] }));
    expect(screen.queryByRole('link', { name: 'Admin Panel' })).not.toBeInTheDocument();
    expect(screen.queryByText('No active users.')).not.toBeInTheDocument();
  });
});
