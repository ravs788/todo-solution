import React, { useContext, useRef, useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { createCommands } from '../hooks/useCommands';
import { useToast } from '../context/ToastContext';
import Button from './ui/Button';
import Feedback from './ui/Feedback';
import '../css/ui.css';

export default function TodoDelete() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { showToast } = useToast();
  const location = useLocation();
  const todoData = location.state?.todoData;
  const commands = createCommands(() => {}, showToast);
  const lock = useRef(false);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const handleDelete = async () => {
    if (lock.current) return;
    lock.current = true; setBusy(true); setError('');
    const startingToken = localStorage.getItem('jwtToken');
    try {
      if (todoData && id) {
        const command = commands.deleteTodoCommand(id, todoData);
        await command.do();
        if (!mounted.current || localStorage.getItem('jwtToken') !== startingToken) return;
        showToast('Todo deleted successfully', 'success', { action: 'Undo', onAction: async () => {
          try { await command.undo(); window.dispatchEvent(new Event('refresh-todos')); navigate('/'); }
          catch { showToast('Unable to restore todo. Check the task list before trying again.', 'error'); }
        }, duration: 8000 });
      } else {
        const token = localStorage.getItem('jwtToken');
        if (!token) { navigate('/login'); return; }
        await axios.delete(`${process.env.REACT_APP_API_BASE_URL}/api/todos/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      }
      if (mounted.current && localStorage.getItem('jwtToken') === startingToken) navigate('/');
    } catch (failure) {
      if (!mounted.current || localStorage.getItem('jwtToken') !== startingToken) return;
      if (failure.response?.status === 403 || failure.response?.status === 401) { navigate('/login'); return; }
      setError('Unable to delete this todo. It is still shown here; check the task list before retrying if the connection was interrupted.');
    } finally { lock.current = false; setBusy(false); }
  };
  if (user?.status === 'PENDING') return <section className="ui-panel"><h2>Account Pending Approval</h2><Feedback>Your registration is successful but your account is pending approval by an admin.</Feedback></section>;
  return <section className="ui-panel ui-editor" aria-labelledby="delete-heading">
    <h2 id="delete-heading">Confirm Deletion</h2>
    <p>Are you sure you want to delete this todo item?</p><p className="ui-delete-title">{todoData?.title || `Todo #${id}`}</p>
    {error && <Feedback tone="danger">{error}</Feedback>}
    <div className="ui-row-actions ui-form-actions"><Button variant="danger" busy={busy} onClick={handleDelete}>Yes, Delete</Button><Button variant="secondary" disabled={busy} onClick={() => navigate('/')}>Cancel</Button></div>
  </section>;
}
