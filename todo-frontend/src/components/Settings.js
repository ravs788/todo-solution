import React, { useContext, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import usePushNotifications from '../hooks/usePushNotifications';
import Button from './ui/Button';
import Feedback from './ui/Feedback';
import ThemeToggle from './ThemeToggle';
import '../css/ui.css';

export default function Settings() {
  const { user } = useContext(AuthContext);
  const { isSupported, isSubscribed, hasBrowserSubscription, permission, isInitializing = false, isLoading, error, enableNotifications, disableNotifications, reconnectNotifications } = usePushNotifications();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const changeNotifications = async (action, successMessage) => {
    if (lock.current || isLoading) return;
    lock.current = true; setBusy(true); setMessage('');
    try {
      if (await action() !== false) setMessage(successMessage);
    } catch { /* The hook exposes the error; retain a useful screen without a success notice. */ }
    finally { lock.current = false; setBusy(false); }
  };
  if (user?.status === 'PENDING') return <section className="ui-panel"><h2>Account Pending Approval</h2><Feedback>Your registration is successful but your account is pending approval by an admin.</Feedback></section>;
  const pending = busy || isLoading || isInitializing;
  return <section aria-labelledby="settings-heading">
    <div className="ui-page-heading"><div><h2 id="settings-heading">Settings</h2><p className="ui-muted">Make this workspace feel right for you.</p></div><Link className="ui-button ui-button--secondary" to="/">Back to Todos</Link></div>
    {message && <Feedback tone="success">{message}</Feedback>}
    {error && <Feedback tone="danger"><strong>Error:</strong> {error}</Feedback>}
    <div className="ui-settings-grid">
      <section className="ui-panel" aria-labelledby="push-heading"><h3 id="push-heading">Push Notifications</h3>
        {!isSupported ? <Feedback><strong>Not Supported:</strong> Push notifications are not supported in this browser. In-app reminders remain available while the task list is open.</Feedback> : <>
          <p className="ui-muted">Enable browser reminders for this account. Enabling on a shared browser moves its notification registration to this account. Browser notifications contain a generic message.</p>
          <p><strong>Status:</strong> {isSubscribed ? 'Enabled in this browser' : 'Disabled'}</p>
          <p><strong>Permission:</strong> {permission === 'granted' ? 'Granted' : permission === 'denied' ? 'Denied' : 'Not requested'}</p>
          {permission === 'denied' && <Feedback><strong>Permission Denied:</strong> Change notification permission in your browser settings, then reload this page.</Feedback>}
          <div className="ui-row-actions ui-form-actions">
            {!isSubscribed ? (
              <Button busy={pending} disabled={permission === 'denied'} onClick={() => changeNotifications(enableNotifications, 'Push notifications enabled successfully!')}>
                {isInitializing ? 'Checking notifications...' : pending ? 'Enabling...' : 'Enable Notifications'}
              </Button>
            ) : (
              <Button variant="danger" busy={pending} onClick={() => changeNotifications(disableNotifications, 'Push notifications disabled successfully!')}>
                {pending ? 'Disabling...' : 'Disable Notifications'}
              </Button>
            )}
            {(isSubscribed || hasBrowserSubscription) && (
              <Button variant="secondary" disabled={pending || permission === 'denied'} onClick={() => changeNotifications(reconnectNotifications, 'Push notifications reconnected successfully!')}>
                Reconnect notifications
              </Button>
            )}
          </div>
        </>}
      </section>
      <div className="ui-settings-aside">
        <section className="ui-panel"><h3>Appearance</h3><p className="ui-muted">Choose a comfortable light or dark theme. Your choice is saved in this browser.</p><ThemeToggle /></section>
        <section className="ui-panel"><h3>Reminder delivery</h3><p className="ui-muted">If browser reminders stop arriving after a backend restart or an expired subscription, sign in if prompted and reconnect notifications in this browser.</p><p className="ui-muted">Delivery depends on browser support, permission and connectivity. Custom notification sounds are not configured here.</p></section>
      </div>
    </div>
  </section>;
}
