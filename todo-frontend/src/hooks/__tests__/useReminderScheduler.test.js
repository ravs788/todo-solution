import { act, render, screen } from '@testing-library/react';

jest.mock('../../services/pushService', () => ({
  __esModule: true,
  default: {
    getBrowserSubscription: jest.fn(),
    isRegistered: jest.fn()
  }
}));

const AuthContext = require('../../context/AuthContext').default;
const { ToastProvider, useToast } = require('../../context/ToastContext');
const useReminderScheduler = require('../useReminderScheduler').default;
const pushService = require('../../services/pushService').default;

const task = {
  id: 10, title: 'Review a reminder', reminderStatus: 'PENDING',
  reminderAt: '2000-01-01T00:00:00Z', reminderVersion: 'original'
};

function Poller() {
  useReminderScheduler();
  return null;
}

function Notices() {
  return useToast().toasts.map(toast => <div key={toast.id}>{toast.message}</div>);
}

function Workspace({ token, open = true }) {
  return (
    <AuthContext.Provider value={{ token, user: { status: 'ACTIVE' } }}>
      <ToastProvider key={token}>
        {open && <Poller />}
        <Notices />
      </ToastProvider>
    </AuthContext.Provider>
  );
}

beforeEach(() => {
  pushService.getBrowserSubscription.mockResolvedValue(null);
  pushService.isRegistered.mockResolvedValue(false);
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
  localStorage.removeItem('jwtToken');
});

test('a due reminder appears once across polls and reopening the list', async () => {
  jest.useFakeTimers();
  localStorage.setItem('jwtToken', 'owner');
  const fetchTodos = jest.spyOn(global, 'fetch')
    .mockResolvedValue({ ok: true, json: async () => [task] });
  const { rerender } = render(<Workspace token="owner" />);
  expect(await screen.findByText('Reminder: Review a reminder')).toBeInTheDocument();

  await act(async () => { jest.advanceTimersByTime(30000); });
  expect(fetchTodos).toHaveBeenCalledTimes(2);
  expect(screen.queryByText('Reminder: Review a reminder')).not.toBeInTheDocument();

  rerender(<Workspace token="owner" open={false} />);
  await act(async () => rerender(<Workspace token="owner" />));
  expect(fetchTodos).toHaveBeenCalledTimes(3);
  expect(screen.queryByText('Reminder: Review a reminder')).not.toBeInTheDocument();

  fetchTodos.mockResolvedValue({ ok: true, json: async () => [{ ...task, reminderVersion: 'edited' }] });
  await act(async () => { jest.advanceTimersByTime(30000); });
  expect(screen.getByText('Reminder: Review a reminder')).toBeInTheDocument();
});

test('an old poll completing after an account switch cannot display a reminder', async () => {
  localStorage.setItem('jwtToken', 'owner');
  let completeOldPoll;
  const pending = new Promise(resolve => { completeOldPoll = resolve; });
  jest.spyOn(global, 'fetch')
    .mockReturnValueOnce(pending)
    .mockResolvedValue({ ok: true, json: async () => [] });
  const { rerender } = render(<Workspace token="owner" />);

  localStorage.setItem('jwtToken', 'other');
  await act(async () => rerender(<Workspace token="other" />));
  await act(async () => completeOldPoll({ ok: true, json: async () => [task] }));
  expect(screen.queryByText('Reminder: Review a reminder')).not.toBeInTheDocument();
});
