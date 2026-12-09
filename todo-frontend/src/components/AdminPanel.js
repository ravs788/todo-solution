import React, { useEffect, useRef, useState } from 'react';
import Button from './ui/Button';
import Feedback from './ui/Feedback';
import '../css/ui.css';

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [view, setView] = useState('ACTIVE');
  const [currentPage, setCurrentPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [approving, setApproving] = useState(null);
  const lock = useRef(false);
  const token = localStorage.getItem('jwtToken');
  const apiBase = process.env.REACT_APP_API_BASE_URL;
  useEffect(() => {
    let active = true;
    setLoading(true); setError('');
    fetch(`${apiBase}/api/admin/all-users`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async response => { if (!response.ok) throw new Error('Failed to fetch users.'); return response.json(); })
      .then(data => {
        if (!active) return;
        setUsers(data);
        if (!data.some(u => u.status?.trim().toUpperCase() === 'ACTIVE' && u.username.toLowerCase() !== 'admin') && data.some(u => u.status?.trim().toUpperCase() === 'PENDING')) setView('PENDING');
      }).catch(() => { if (active) setError('Failed to fetch users. Check your session and connection, then retry.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [apiBase, token, reload]);
  const approveUser = async id => {
    if (lock.current) return;
    lock.current = true; setApproving(id); setError(''); setStatusMsg('');
    try {
      const response = await fetch(`${apiBase}/api/admin/approve-user/${id}`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } });
      if (!response.ok) throw new Error();
      setUsers(previous => previous.map(u => u.id === id ? { ...u, status: 'ACTIVE' } : u));
      setStatusMsg('User approved');
    } catch { setError('Failed to approve user. Refresh the user list to check their status before retrying.'); }
    finally { lock.current = false; setApproving(null); }
  };
  const visible = users.filter(u => u.status?.trim().toUpperCase() === view && (view !== 'ACTIVE' || u.username.toLowerCase() !== 'admin'));
  if (view === 'ACTIVE') visible.sort((a, b) => a.createdAt && b.createdAt ? new Date(b.createdAt) - new Date(a.createdAt) : b.id - a.id);
  const pages = Math.max(1, Math.ceil(visible.length / 5));
  useEffect(() => { setCurrentPage(1); }, [view]);
  useEffect(() => { setCurrentPage(page => Math.min(page, pages)); }, [pages]);
  return <section className="ui-panel ui-admin" aria-labelledby="admin-heading">
    <div className="ui-page-heading"><div><h2 id="admin-heading">Admin Panel – All Users</h2><p className="ui-muted">Review workspace access and approve pending accounts.</p></div><Button variant="secondary" disabled={loading || approving !== null} onClick={() => setReload(n => n + 1)}>Refresh users</Button></div>
    <label className="ui-admin-filter" htmlFor="user-view">View:<select id="user-view" className="ui-input" value={view} onChange={e => setView(e.target.value)}><option value="ACTIVE">Active Users</option><option value="PENDING">Pending Users</option></select></label>
    {loading && <Feedback>Loading...</Feedback>}
    {error && <Feedback tone="danger">{error}</Feedback>}
    {statusMsg && <Feedback tone="success">{statusMsg}</Feedback>}
    {!loading && <><table className="ui-admin-table" aria-label="Workspace users"><thead><tr><th scope="col">Username</th><th scope="col">Status</th><th scope="col">Action</th></tr></thead><tbody>
      {visible.length === 0 && !error && <tr><td colSpan={3}>{view === 'ACTIVE' ? 'No active users.' : 'No users pending approval.'}</td></tr>}
      {visible.slice((currentPage - 1) * 5, currentPage * 5).map(user => <tr key={user.id}><td>{user.username}</td><td><span className={`ui-chip ${view === 'ACTIVE' ? 'ui-chip--success' : ''}`}>{user.status}</span></td><td>{view === 'PENDING' ? <Button busy={approving === user.id} disabled={approving !== null} onClick={() => approveUser(user.id)}>Approve</Button> : '—'}</td></tr>)}
    </tbody></table>
    {pages > 1 && <nav className="ui-pagination" aria-label="User pages"><Button variant="secondary" disabled={currentPage === 1} onClick={() => setCurrentPage(page => page - 1)}>Prev</Button><span role="status">Page {currentPage} of {pages}</span><Button variant="secondary" disabled={currentPage === pages} onClick={() => setCurrentPage(page => page + 1)}>Next</Button></nav>}</>}
  </section>;
}
