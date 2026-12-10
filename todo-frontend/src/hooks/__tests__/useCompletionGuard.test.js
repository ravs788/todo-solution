import { renderHook } from '@testing-library/react';
import useCompletionGuard from '../useCompletionGuard';

afterEach(() => {
  window.history.replaceState(null, '', '/');
  localStorage.clear();
});

test('accepts completion only while the submitting screen and session remain current', () => {
  localStorage.setItem('jwtToken', 'original-session');
  const { result } = renderHook(() => useCompletionGuard());
  const isCurrent = result.current();
  expect(isCurrent()).toBe(true);
  // Keep the hook mounted: the router has changed the URL but its render is pending.
  window.history.pushState(null, '', '/settings');
  expect(isCurrent()).toBe(false);
});

test('rejects a response after session replacement', () => {
  localStorage.setItem('jwtToken', 'original-session');
  const { result } = renderHook(() => useCompletionGuard());
  const isCurrent = result.current();
  localStorage.setItem('jwtToken', 'replacement-session');
  expect(isCurrent()).toBe(false);
});

test('rejects a response after the submitting component unmounts', () => {
  const { result, unmount } = renderHook(() => useCompletionGuard());
  const isCurrent = result.current();
  unmount();
  expect(isCurrent()).toBe(false);
});
