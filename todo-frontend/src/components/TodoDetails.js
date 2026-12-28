import React, { useEffect, useState, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import Button from './ui/Button';
import Feedback from './ui/Feedback';
import { SaveTodoTemplate } from './TodoTemplates';
import '../css/ui.css';
const api = axios.create({ baseURL: `${process.env.REACT_APP_API_BASE_URL}/api` });
api.interceptors.request.use(config => {
  const token = localStorage.getItem('jwtToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
const formatDate = value => value ? new Date(value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replaceAll(' ', '-') : '—';
export default function TodoDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext) || {};
  const [todo, setTodo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    setLoading(true); setError(''); setTodo(null);
    api.get(`/todos/${id}`).then(response => { if (active) setTodo(response.data); })
      .catch(() => { if (active) setError('Unable to load todo details.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, reload]);
  return <section className="ui-panel ui-editor" aria-labelledby="details-heading">
    <h2 id="details-heading">Todo Details</h2>
    {loading && <Feedback>Loading...</Feedback>}
    {error && <Feedback tone="danger">{error} <Button variant="secondary" onClick={() => setReload(n => n + 1)}>Retry loading details</Button></Feedback>}
    {!loading && !error && todo && <>
      <dl className="ui-details">
        <div><dt>Title</dt><dd>{todo.title}</dd></div>
        <div><dt>Completed</dt><dd>{todo.completed ? 'Yes' : 'No'}</dd></div>
        <div><dt>Start Date</dt><dd>{formatDate(todo.startDate)}</dd></div>
        <div><dt>End Date</dt><dd>{formatDate(todo.endDate)}</dd></div>
        <div><dt>Priority</dt><dd>{todo.priority || 'No priority'}</dd></div>
        <div><dt>Reminder</dt><dd>{todo.reminderAt ? new Date(todo.reminderAt).toLocaleString() : 'No reminder'}</dd></div>
        <div><dt>Tags</dt><dd className="ui-tags">{todo.tags?.length ? todo.tags.map((tag, i) => <span key={i} className="ui-chip">{typeof tag === 'string' ? tag : tag.name}</span>) : 'No tags'}</dd></div>
      </dl>
      <div className="ui-row-actions ui-form-actions"><Button variant="secondary" onClick={() => navigate(-1)}>Back</Button>
        {user && <><Link className="ui-button ui-button--secondary" to={`/update/${todo.id}`}>Update</Link><Link className="ui-button ui-button--danger" to={`/delete/${todo.id}`} state={{ todoData: todo }}>Delete</Link></>}
      </div>
      {user && <SaveTodoTemplate key={todo.id} todoId={todo.id} />}
    </>}
    {(loading || error) && <Link className="ui-nav-link" to="/">Back to Todos</Link>}
  </section>;
}
