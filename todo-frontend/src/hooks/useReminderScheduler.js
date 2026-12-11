import { useContext, useEffect } from 'react';
import { useToast } from '../context/ToastContext';
import AuthContext from '../context/AuthContext';
import pushService from '../services/pushService';

const useReminderScheduler = () => {
  const { showReminderToast } = useToast();
  const { token, user } = useContext(AuthContext);

  useEffect(() => {
    if (!token || user?.status !== 'ACTIVE') return;

    const controller = new AbortController();
    let polling = false;
    const checkReminders = async () => {
      if (polling) return;
      polling = true;
      try {
        const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/api/todos`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal
        });
        if (!response.ok) return;
        const todos = await response.json();
        const now = Date.now();
        const due = todos.filter(todo => todo.reminderStatus === 'PENDING' &&
          todo.reminderAt && Date.parse(todo.reminderAt) <= now);
        if (!due.length || controller.signal.aborted) return;

        // In-app delivery is the fallback when this browser has no registered push endpoint.
        const registered = await pushService.getBrowserSubscription()
          .then(subscription => pushService.isRegistered(subscription, token))
          .catch(() => false);
        if (!registered && !controller.signal.aborted && localStorage.getItem('jwtToken') === token) {
          due.forEach(showReminderToast);
        }
      } catch {
        // Retry on the next poll, unless the workspace has closed.
      } finally {
        polling = false;
      }
    };
    checkReminders();
    const interval = setInterval(checkReminders, 30000);
    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, [token, user?.status, showReminderToast]);
};

export default useReminderScheduler;
