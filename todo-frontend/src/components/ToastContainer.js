import React, { useContext, useRef, useState } from 'react';
import ToastContext from '../context/ToastContext';
import Button from './ui/Button';
import '../css/ui.css';

function ToastItem({ toast, removeToast }) {
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const act = async () => {
    if (lock.current) return;
    lock.current = true; setBusy(true); setError('');
    try { await toast.onAction?.(); removeToast(toast.id); }
    catch { setError('Unable to complete this action. Check the task list before retrying.'); }
    finally { lock.current = false; setBusy(false); }
  };
  return <div className={`ui-toast ui-toast--${toast.type}`} role={toast.type === 'error' || error ? 'alert' : 'status'}>
    <div className="ui-toast-content"><p>{toast.message}</p>
      {toast.action && <Button variant="secondary" busy={busy} onClick={act} aria-label={`${toast.action} - ${toast.message}`}>{toast.action}</Button>}
      {error && <p className="ui-toast-error">{error}</p>}
    </div>
    <Button variant="secondary" className="ui-toast-close" disabled={busy} onClick={() => removeToast(toast.id)} aria-label="Close notification">×</Button>
  </div>;
}
export default function ToastContainer() {
  const { toasts, removeToast } = useContext(ToastContext);
  if (!toasts.length) return null;
  return <div className="ui-toasts" role="region" aria-label="Toast notifications">{toasts.map(toast => <ToastItem key={toast.id} toast={toast} removeToast={removeToast} />)}</div>;
}
