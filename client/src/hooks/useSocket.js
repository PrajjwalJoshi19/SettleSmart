import { useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';

export const useSocket = (groupId) => {
  const socketRef = useRef(null);

  useEffect(() => {
    if (!groupId) return;
    const token = localStorage.getItem('ss_token');
    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      auth: { token },
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;
    socket.on('connect', () => {
      socket.emit('join:group', groupId);
    });
    return () => {
      if (socket.connected) socket.emit('leave:group', groupId);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [groupId]);

  // Memoized so its reference never changes between renders, preventing
  // dependent useEffects (e.g. in GroupPage) from re-running on every render.
  const on = useCallback((event, handler) => {
    socketRef.current?.on(event, handler);
    return () => socketRef.current?.off(event, handler);
  }, []); // stable: only depends on the ref, which doesn't change

  return { socket: socketRef.current, on };
};
