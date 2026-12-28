import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import Button from './ui/Button';
import Feedback from './ui/Feedback';
import TagInput from './TagInput';
import { TodoReusableFields } from './TodoFields';
import useCompletionGuard from '../hooks/useCompletionGuard';

const apiBase = process.env.REACT_APP_API_BASE_URL;
const templateUrl = id => `${apiBase}/api/todo-templates${id === undefined ? '' : `/${id}`}`;
const auth = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken') || ''}` } });

function useTemplateRead(id) {
  const [result, setResult] = useState({ loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setResult({ loading: true });
    axios.get(templateUrl(id), { ...auth(), signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setResult({ data });
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ error: 'Unable to load templates.' });
      });
    return () => controller.abort();
  }, [id, attempt]);

  return { ...result, reload: () => setAttempt(value => value + 1) };
}

function TemplateReadStatus({ loading, error, reload }) {
  if (loading) return <Feedback>Loading templates…</Feedback>;
  if (error) return <Feedback tone="danger">{error} <Button variant="secondary" onClick={reload}>Retry</Button></Feedback>;
  return null;
}

function useTemplateWrite() {
  const captureCompletion = useCompletionGuard();
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const write = async (request, onSuccess, errorMessage) => {
    if (lock.current) return;
    const isCurrent = captureCompletion();
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      await request();
      if (isCurrent()) onSuccess();
    } catch (failure) {
      if (isCurrent()) {
        const status = failure.response?.status;
        setError(status === 404 ? 'This Todo or template is no longer available.' : errorMessage);
      }
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  return { busy, error, write };
}

export function SaveTodoTemplate({ todoId }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [saved, setSaved] = useState(false);
  const { busy, error, write } = useTemplateWrite();

  const submit = event => {
    event.preventDefault();
    if (!name.trim()) return;
    write(
      () => axios.post(templateUrl(), { name, sourceTodoId: todoId }, auth()),
      () => { setSaved(true); setOpen(false); setName(''); },
      'Unable to save the template. Check Manage templates before trying again.'
    );
  };

  return <>
    {saved && !open && <Feedback>Template saved.</Feedback>}
    {!open && <Button variant="secondary" onClick={() => setOpen(true)}>Save as template</Button>}
    {open && <form onSubmit={submit} aria-busy={busy}>
      <div className="ui-auth-field">
        <label htmlFor="new-template-name">Template name</label>
        <input id="new-template-name" className="ui-input" required disabled={busy} value={name} onChange={event => setName(event.target.value)} />
      </div>
      {error && <Feedback tone="danger">{error}</Feedback>}
      <div className="ui-row-actions ui-form-actions">
        <Button type="submit" disabled={!name.trim()} busy={busy}>Save template</Button>
        <Button variant="secondary" disabled={busy} onClick={() => setOpen(false)}>Cancel</Button>
      </div>
    </form>}
  </>;
}

export function TodoTemplatePicker({ onApply, disabled }) {
  const result = useTemplateRead();
  const [selectedId, setSelectedId] = useState('');
  if (!result.data) return <TemplateReadStatus {...result} />;
  const selected = result.data.find(template => String(template.id) === selectedId);
  return <div className="ui-auth-field">
    <label htmlFor="todo-template-picker">Todo template</label>
    <select id="todo-template-picker" className="ui-input" disabled={disabled} value={selectedId} onChange={event => setSelectedId(event.target.value)}>
      <option value="">{result.data.length ? 'Choose a template' : 'No saved templates'}</option>
      {result.data.map(template => <option value={template.id} key={template.id}>{template.name}</option>)}
    </select>
    <div><Button variant="secondary" disabled={disabled || !selected} onClick={() => onApply(selected)}>Apply template</Button></div>
  </div>;
}

export function TodoTemplateList() {
  const result = useTemplateRead();
  const { state } = useLocation();
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleted, setDeleted] = useState(false);
  const { busy, error, write } = useTemplateWrite();

  const remove = () => write(
    () => axios.delete(templateUrl(deleteTarget.id), auth()),
    () => { setDeleteTarget(null); setDeleted(true); result.reload(); },
    'Unable to delete the template.'
  );

  return <section className="ui-panel ui-editor" aria-labelledby="templates-heading">
    <h2 id="templates-heading">Manage templates</h2>
    {deleted && <Feedback>Template deleted.</Feedback>}
    {state?.updated && !deleted && <Feedback>Template updated.</Feedback>}
    <TemplateReadStatus {...result} />
    {result.data?.length === 0 && <Feedback>Save a template from a Todo’s details to see it here.</Feedback>}
    {result.data?.length > 0 && <ul className="ui-details">
      {result.data.map(template => <li key={template.id}>
        <p>{template.name}</p>
        <div className="ui-row-actions">
          <Link className="ui-button ui-button--secondary" aria-label={`Edit ${template.name}`} to={`/templates/${template.id}/edit`}>Edit</Link>
          <Button variant="danger" aria-label={`Delete ${template.name}`} disabled={!!deleteTarget} onClick={() => setDeleteTarget(template)}>Delete</Button>
        </div>
      </li>)}
    </ul>}
    {deleteTarget && <div>
      <p>Delete the template “{deleteTarget.name}”?</p>
      {error && <Feedback tone="danger">{error}</Feedback>}
      <div className="ui-row-actions">
        <Button variant="danger" busy={busy} onClick={remove}>Confirm delete</Button>
        <Button variant="secondary" disabled={busy} onClick={() => setDeleteTarget(null)}>Cancel</Button>
      </div>
    </div>}
    <Link className="ui-nav-link" to="/create">Back to Create Todo</Link>
  </section>;
}

function EditTemplateFields({ template }) {
  const [values, setValues] = useState({ ...template, activityType: template.activityType ?? '', priority: template.priority ?? '' });
  const set = (field, value) => setValues(previous => ({ ...previous, [field]: value }));
  const navigate = useNavigate();
  const { busy, error, write } = useTemplateWrite();

  const submit = event => {
    event.preventDefault();
    if (!values.name.trim() || !values.title.trim()) return;
    const { name, title, tags, priority, activityType } = values;
    write(
      () => axios.put(templateUrl(template.id), { name, title, tags, priority: priority || null, activityType: activityType || null }, auth()),
      () => navigate('/templates', { state: { updated: true } }),
      'Unable to update the template. Your input has been kept.'
    );
  };

  return <form onSubmit={submit} aria-busy={busy}>
    <fieldset className="ui-form-fields" disabled={busy}>
      <div className="ui-auth-field">
        <label htmlFor="edit-template-name">Template name</label>
        <input id="edit-template-name" className="ui-input" required value={values.name} onChange={event => set('name', event.target.value)} />
      </div>
      <TodoReusableFields values={values} set={set} templateFields />
      <div className="ui-auth-field">
        <span className="ui-field-label">Tags</span>
        <TagInput value={values.tags} onChange={tags => set('tags', tags)} apiBase={apiBase} />
      </div>
    </fieldset>
    {error && <Feedback tone="danger">{error}</Feedback>}
    <div className="ui-row-actions ui-form-actions">
      <Button type="submit" busy={busy} disabled={!values.name.trim() || !values.title.trim()}>Save changes</Button>
      <Link className="ui-nav-link" to="/templates">Back to templates</Link>
    </div>
  </form>;
}

export function TodoTemplateEditor() {
  const { id } = useParams();
  const result = useTemplateRead(id);
  return <section className="ui-panel ui-editor" aria-labelledby="edit-template-heading">
    <h2 id="edit-template-heading">Edit template</h2>
    <TemplateReadStatus {...result} />
    {result.data ? <EditTemplateFields key={id} template={result.data} /> : <Link className="ui-nav-link" to="/templates">Back to templates</Link>}
  </section>;
}
