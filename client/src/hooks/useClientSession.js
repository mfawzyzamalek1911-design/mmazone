import { useEffect, useState } from 'react';

const KEY = 'mmazone_client_token';
export const CLIENT_SESSION_EVENT = 'mmazone-client-session';

function read() {
  try {
    return Boolean(localStorage.getItem(KEY));
  } catch {
    return false;
  }
}

// Tracks whether a client account is signed in, and stays in sync when the
// account page signs in or out in this tab or another one.
export function useClientSession() {
  const [signedIn, setSignedIn] = useState(read);

  useEffect(() => {
    const sync = () => setSignedIn(read());
    window.addEventListener(CLIENT_SESSION_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CLIENT_SESSION_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return signedIn;
}
