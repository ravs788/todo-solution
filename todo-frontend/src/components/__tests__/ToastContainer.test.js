import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import ToastContainer from '../ToastContainer';
import ToastContext from '../../context/ToastContext';

test('toast action runs once while pending and retains actionable failure', async () => {
  let reject;
  const action = jest.fn(() => new Promise((resolve, fail) => { reject = fail; }));
  const removeToast = jest.fn();
  render(<ToastContext.Provider value={{ toasts: [{ id: 1, message: 'Release note removed', type: 'success', action: 'Undo', onAction: action }], removeToast }}><ToastContainer /></ToastContext.Provider>);
  const button = screen.getByRole('button', { name: 'Undo - Release note removed' });
  fireEvent.click(button); fireEvent.click(button);
  expect(action).toHaveBeenCalledTimes(1);
  expect(button).toBeDisabled();
  await act(async () => reject(new Error('offline')));
  expect(await screen.findByRole('alert')).toHaveTextContent('Unable to complete this action');
  expect(removeToast).not.toHaveBeenCalled();
  expect(button).toBeEnabled();
});
