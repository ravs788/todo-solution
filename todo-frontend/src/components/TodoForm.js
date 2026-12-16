import React, { useState, useContext, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { Priority } from '../priority';
import Button from './ui/Button';
import Feedback from './ui/Feedback';
import TodoFields from './TodoFields';
import useCompletionGuard from '../hooks/useCompletionGuard';
import '../css/ui.css';

export default function TodoForm() {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [values, setValues] = useState({ title: '', activityType: 'definite', completed: false, startDate: new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16), reminderAt: '', tags: [], priority: Priority.Medium });
  const set = (key, value) => setValues(previous => ({ ...previous, [key]: value }));
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const captureCompletion = useCompletionGuard();
  const [error, setError] = useState('');
  const apiBase = process.env.REACT_APP_API_BASE_URL;
  const headers = () => ({ Authorization: localStorage.getItem('jwtToken') ? `Bearer ${localStorage.getItem('jwtToken')}` : '' });

  const handleSubmit = async event => {
    event.preventDefault();
    if (lock.current) return;
    if (!values.title.trim() || !values.startDate || Number.isNaN(new Date(values.startDate).getTime())) { setError('Enter a title and a valid start date.'); return; }
    const isCurrent = captureCompletion();
    lock.current = true;
    setBusy(true);
    setError('');
    const completed = values.activityType === 'definite' && values.completed;
    const payload = { title: values.title, activityType: values.activityType, completed, startDate: values.startDate, endDate: completed ? new Date().toISOString() : null, tags: values.tags, priority: values.priority };
    if (values.reminderAt) payload.reminderAt = values.reminderAt;

    try {
      await axios.post(`${apiBase}/api/todos`, payload, { headers: headers() });
      if (isCurrent()) navigate('/');
    } catch (failure) {
      if (!isCurrent()) return;
      const status = failure.response?.status;
      setError(status === 401 || status === 403 ? 'Your session cannot save this todo. Sign in again or contact your administrator. Your input has been kept.' : 'Unable to save todo. Your input has been kept. Check the task list before retrying if the connection was interrupted.');
    } finally { lock.current = false; setBusy(false); }
  };
  if (user?.status === 'PENDING') return <section className="ui-panel"><h2>Account Pending Approval</h2><Feedback>Your registration is successful but your account is pending approval by an admin.</Feedback></section>;
  return <section className="ui-panel ui-editor" aria-labelledby="task-form-heading">
    <h2 id="task-form-heading">Create Todo</h2>
    <p className="ui-muted">Give this task a clear name, then add the details that help you follow through.</p>
    <form onSubmit={handleSubmit} aria-busy={busy} aria-describedby={error ? 'todo-save-error' : undefined}>
      <TodoFields values={values} set={set} editing={false} busy={busy} />
      {error && <Feedback id="todo-save-error" tone="danger">{error}</Feedback>}
      <div className="ui-row-actions ui-form-actions"><Button type="submit" busy={busy}>Create Todo</Button><Button variant="secondary" disabled={busy} onClick={() => navigate('/')}>Back</Button></div>
    </form>
  </section>;
}
