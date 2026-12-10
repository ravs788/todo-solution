import { useEffect, useRef } from 'react';

// BrowserRouter updates the address before its concurrent render unmounts a form.
// Capture the submitting screen and session so a late response cannot navigate
// over a more recent user navigation, even while that render is still pending.
export default function useCompletionGuard() {
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  return () => {
    const address = window.location.href;
    const token = localStorage.getItem('jwtToken');
    return () => mounted.current && window.location.href === address && localStorage.getItem('jwtToken') === token;
  };
}
