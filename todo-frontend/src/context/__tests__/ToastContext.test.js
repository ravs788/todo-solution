import React from 'react';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import { ToastProvider, useToast } from '../ToastContext';
import { ThemeProvider } from '../ThemeContext';
import ToastContainer from '../../components/ToastContainer';

// Test component that uses the toast hook
const TestComponent = ({ onToastCountChange }) => {
  const { showToast, toasts, clearToasts } = useToast();

  // Notify parent of toast count changes
  React.useEffect(() => {
    onToastCountChange?.(toasts.length);
  }, [toasts.length, onToastCountChange]);

  return (
    <div>
      <button onClick={() => showToast('Test message', 'success')}>
        Show Success Toast
      </button>
      <button onClick={() => showToast('Error message', 'error', { action: 'Retry', onAction: () => {} })}>
        Show Error Toast with Action
      </button>
      <button onClick={() => clearToasts()}>
        Clear Toasts
      </button>
    </div>
  );
};

function Providers({ children }) {
  return (
    <ThemeProvider>
      <ToastProvider>{children}</ToastProvider>
    </ThemeProvider>
  );
}

function Controls() {
  const { showToast, removeToast } = useToast();
  const idRef = React.useRef(null);

  return (
    <div>
      <button
        data-testid="show-default-type"
        onClick={() => showToast('Default Type Only')}
      >
        show-default
      </button>

      <button
        data-testid="show-custom-duration"
        onClick={() => showToast('Custom Duration', undefined, { duration: 1234 })}
      >
        show-custom-duration
      </button>

      <button
        data-testid="show-persistent"
        onClick={() => showToast('Persistent Toast', 'info', { persistent: true, duration: 100 })}
      >
        show-persistent
      </button>

      <button
        data-testid="show-nopin-after-action"
        onClick={() => showToast('No Pin After Action', 'info', { persistent: true, noPinAfterAction: true, duration: 100 })}
      >
        show-nopin-after-action
      </button>

      <button
        data-testid="show-removable-toast"
        onClick={() => {
          idRef.current = showToast('Removable Toast');
        }}
      >
        show-removable-toast
      </button>

      <button
        data-testid="remove-toast"
        onClick={() => removeToast(idRef.current)}
      >
        remove-toast
      </button>
    </div>
  );
}

describe('ToastContext', () => {
  let toastCount = 0;
  const setToastCount = (count) => { toastCount = count; };

  beforeEach(() => {
    jest.useFakeTimers();
    toastCount = 0;
  });

  afterEach(async () => {
    await act(async () => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
  });

  it('should show and auto-remove toasts', async () => {
    render(
      <ThemeProvider>
        <ToastProvider>
          <TestComponent onToastCountChange={setToastCount} />
          <ToastContainer />
        </ToastProvider>
      </ThemeProvider>
    );

    const showButton = screen.getByText('Show Success Toast');
    fireEvent.click(showButton);

    await waitFor(() => expect(toastCount).toBe(1));
    expect(screen.getByText('Test message')).toBeInTheDocument();

    // Fast-forward timers to trigger auto-removal
    act(() => {
      jest.advanceTimersByTime(5000);
    });

    await waitFor(() => expect(toastCount).toBe(0));
  });

  it('should handle toast with action', async () => {
    render(
      <ThemeProvider>
        <ToastProvider>
          <TestComponent onToastCountChange={setToastCount} />
          <ToastContainer />
        </ToastProvider>
      </ThemeProvider>
    );

    const actionButton = screen.getByText('Show Error Toast with Action');
    fireEvent.click(actionButton);

    await waitFor(() => expect(toastCount).toBe(1));
    expect(screen.getByText('Error message')).toBeInTheDocument();
    expect(screen.getByText('Retry')).toBeInTheDocument();
  });

  it('should manually remove toast', async () => {
    render(
      <ThemeProvider>
        <ToastProvider>
          <TestComponent onToastCountChange={setToastCount} />
          <ToastContainer />
        </ToastProvider>
      </ThemeProvider>
    );

    const showButton = screen.getByText('Show Success Toast');
    fireEvent.click(showButton);

    await waitFor(() => expect(toastCount).toBe(1));

    const closeButton = screen.getByLabelText('Close notification');
    fireEvent.click(closeButton);

    await waitFor(() => expect(toastCount).toBe(0));
  });

  it('should clear all toasts', async () => {
    render(
      <ThemeProvider>
        <ToastProvider>
          <TestComponent onToastCountChange={setToastCount} />
          <ToastContainer />
        </ToastProvider>
      </ThemeProvider>
    );

    const showButton = screen.getByText('Show Success Toast');
    fireEvent.click(showButton);
    fireEvent.click(showButton);

    await waitFor(() => expect(toastCount).toBe(2));

    const clearButton = screen.getByText('Clear Toasts');
    fireEvent.click(clearButton);

    await waitFor(() => expect(toastCount).toBe(0));
  });

  it('should handle action click', async () => {
    const mockOnAction = jest.fn();

    const TestActionComponent = () => {
      const { showToast } = useToast();

      return (
        <button
          onClick={() => showToast('Test', 'info', {
            action: 'Test Action',
            onAction: mockOnAction
          })}
        >
          Show Action Toast
        </button>
      );
    };

    render(
      <ThemeProvider>
        <ToastProvider>
          <TestActionComponent />
          <ToastContainer />
        </ToastProvider>
      </ThemeProvider>
    );

    const button = screen.getByText('Show Action Toast');
    fireEvent.click(button);

    await screen.findByText('Test Action');

    const actionButton = screen.getByText('Test Action');
    fireEvent.click(actionButton);

    expect(mockOnAction).toHaveBeenCalled();
  });

  // Extra targeted tests to improve branch coverage
  describe('extra branches', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });
    afterEach(() => {
      jest.runOnlyPendingTimers();
      jest.useRealTimers();
    });

    it('defaults type to "info" when not provided as a polite status', async () => {
      render(
        <Providers>
          <Controls />
          <ToastContainer />
        </Providers>
      );

      fireEvent.click(screen.getByTestId('show-default-type'));

      // Toast should appear
      const status = await screen.findByRole('status');
      expect(status).toHaveTextContent('Default Type Only');
    });

    it('uses provided numeric duration and auto-removes at that duration (duration ternary branch)', async () => {
      render(
        <Providers>
          <Controls />
          <ToastContainer />
        </Providers>
      );

      fireEvent.click(screen.getByTestId('show-custom-duration'));

      await screen.findByText('Custom Duration');

      // Advance just beyond the specified duration
      act(() => {
        jest.advanceTimersByTime(1300);
      });

      await waitFor(() => {
        expect(screen.queryByText('Custom Duration')).not.toBeInTheDocument();
      });
    });

    it('persistent: true prevents auto-removal (else path of if(!toast.persistent))', async () => {
      render(
        <Providers>
          <Controls />
          <ToastContainer />
        </Providers>
      );

      fireEvent.click(screen.getByTestId('show-persistent'));

      const el = await screen.findByText('Persistent Toast');

      // Even after a long time, it should still be present
      act(() => {
        jest.advanceTimersByTime(10_000);
      });

      expect(el).toBeInTheDocument();
    });

    it('persistent blocked by noPinAfterAction (persistent becomes false so auto-removes)', async () => {
      render(
        <Providers>
          <Controls />
          <ToastContainer />
        </Providers>
      );

      fireEvent.click(screen.getByTestId('show-nopin-after-action'));

      await screen.findByText('No Pin After Action');

      act(() => {
        jest.advanceTimersByTime(150);
      });

      await waitFor(() => {
        expect(screen.queryByText('No Pin After Action')).not.toBeInTheDocument();
      });
    });

    it('removeToast dismisses a toast by its ID', async () => {
      render(
        <Providers>
          <Controls />
          <ToastContainer />
        </Providers>
      );

      // Create a toast and record its id
      fireEvent.click(screen.getByTestId('show-removable-toast'));
      await screen.findByText('Removable Toast');

      // Dismiss the toast by its saved ID
      fireEvent.click(screen.getByTestId('remove-toast'));

      await waitFor(() => {
        expect(screen.queryByText('Removable Toast')).not.toBeInTheDocument();
      });
    });

    it('useToast throws when used outside ToastProvider (error branch)', () => {
      const Faulty = () => {
        useToast();
        return null;
      };

      expect(() => render(<Faulty />)).toThrow(
        'useToast must be used within a ToastProvider'
      );
    });

    it('defaults type to info and honors custom numeric duration', async () => {
      const Extra = () => {
        const { showToast } = useToast();
        return (
          <>
            <button data-testid="default-type" onClick={() => showToast('Default Type Only')}>a</button>
            <button data-testid="custom-duration" onClick={() => showToast('Custom Duration', undefined, { duration: 123 })}>b</button>
          </>
        );
      };
      render(
        <ThemeProvider>
          <ToastProvider>
            <Extra />
            <ToastContainer />
          </ToastProvider>
        </ThemeProvider>
      );

      fireEvent.click(screen.getByTestId('default-type'));
      const status = await screen.findByRole('status');
      expect(status).toHaveTextContent('Default Type Only');

      fireEvent.click(screen.getByTestId('custom-duration'));
      await screen.findByText('Custom Duration');
      act(() => {
        jest.advanceTimersByTime(200); // >123ms
      });
      await waitFor(() => {
        expect(screen.queryByText('Custom Duration')).not.toBeInTheDocument();
      });
    });

    it('keeps persistent toasts when another toast is dismissed by ID', async () => {
      const ControlsExtra = () => {
        const { showToast, removeToast } = useToast();
        const idRef = React.useRef(null);
        return (
          <>
            <button
              data-testid="make-persistent"
              onClick={() => showToast('Persistent Toast', 'info', { persistent: true, duration: 100 })}
            >
              P
            </button>
            <button
              data-testid="show-removable-toast"
              onClick={() => {
                idRef.current = showToast('Removable Toast');
              }}
            >
              G
            </button>
            <button
              data-testid="remove-toast"
              onClick={() => removeToast(idRef.current)}
            >
              X
            </button>
          </>
        );
      };

      render(
        <ThemeProvider>
          <ToastProvider>
            <ControlsExtra />
            <ToastContainer />
          </ToastProvider>
        </ThemeProvider>
      );

      // Persistent should stay even after long time
      fireEvent.click(screen.getByTestId('make-persistent'));
      const el = await screen.findByText('Persistent Toast');
      act(() => {
        jest.advanceTimersByTime(10_000);
      });
      expect(el).toBeInTheDocument();

      // Dismiss the second toast by its saved ID
      fireEvent.click(screen.getByTestId('show-removable-toast'));
      await screen.findByText('Removable Toast');
      fireEvent.click(screen.getByTestId('remove-toast'));
      await waitFor(() => {
        expect(screen.queryByText('Removable Toast')).not.toBeInTheDocument();
        expect(screen.getByText('Persistent Toast')).toBeInTheDocument();
      });
    });

    it('noPinAfterAction disables persistence so it auto-removes', async () => {
      const Extra = () => {
        const { showToast } = useToast();
        return (
          <button
            data-testid="nopin"
            onClick={() =>
              showToast('No Pin After Action', 'info', { persistent: true, noPinAfterAction: true, duration: 100 })
            }
          >
            N
          </button>
        );
      };
      render(
        <ThemeProvider>
          <ToastProvider>
            <Extra />
            <ToastContainer />
          </ToastProvider>
        </ThemeProvider>
      );
      fireEvent.click(screen.getByTestId('nopin'));
      await screen.findByText('No Pin After Action');
      act(() => {
        jest.advanceTimersByTime(200);
      });
      await waitFor(() => {
        expect(screen.queryByText('No Pin After Action')).not.toBeInTheDocument();
      });
    });
  });
});
