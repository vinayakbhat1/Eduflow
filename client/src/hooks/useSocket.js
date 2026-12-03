import { useEffect } from 'react';
import { io } from 'socket.io-client';
import { API_URL, getToken } from '../api.js';

// Opens an authenticated socket while the component is mounted.
// handlers = { 'event:name': fn }. Server rejects the connection if the JWT is invalid.
export default function useSocket(handlers) {
  useEffect(() => {
    const socket = io(API_URL || undefined, { auth: { token: getToken() } });
    Object.entries(handlers).forEach(([event, fn]) => socket.on(event, fn));
    return () => socket.disconnect();
    // handlers are intentionally registered once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
