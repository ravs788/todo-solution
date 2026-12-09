import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Button from '../Button';

it('keeps ordinary actions out of form submission and blocks a busy submit until ready', () => {
  const submit = jest.fn(event => event.preventDefault());
  const click = jest.fn();
  const view = busy => <form onSubmit={submit}><Button onClick={click}>Cancel</Button><Button type="submit" busy={busy}>Save Todo</Button></form>;
  const { rerender } = render(view(true));
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(click).toHaveBeenCalledTimes(1);
  expect(submit).not.toHaveBeenCalled();
  const save = screen.getByRole('button', { name: 'Save Todo' });
  expect(save).toBeDisabled();
  expect(save).toHaveAttribute('aria-busy', 'true');
  fireEvent.click(save);
  expect(submit).not.toHaveBeenCalled();
  rerender(view(false));
  fireEvent.click(screen.getByRole('button', { name: 'Save Todo' }));
  expect(submit).toHaveBeenCalledTimes(1);
});
