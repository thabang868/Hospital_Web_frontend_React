import { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { token, isAuthenticated } = useAuth();
  const [connected, setConnected] = useState(false);
  const [emergencyAlert, setEmergencyAlert] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        setConnected(false);
      }
      return;
    }

    const socket = io(window.location.origin, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('emergency:alert', (alert) => {
      setEmergencyAlert(alert);
    });

    socket.on('emergency:cancelled', () => {
      setEmergencyAlert(null);
    });

    socket.on('notification', (notification) => {
      setNotifications((prev) => [notification, ...prev]);
    });

    socket.on('reminder', (reminder) => {
      setNotifications((prev) => [
        { type: 'reminder', ...reminder, timestamp: new Date().toISOString() },
        ...prev,
      ]);
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [isAuthenticated, token]);

  const clearNotification = (index) => {
    setNotifications((prev) => prev.filter((_, i) => i !== index));
  };

  const clearAllNotifications = () => setNotifications([]);

  const value = {
    socket: socketRef.current,
    connected,
    emergencyAlert,
    setEmergencyAlert,
    notifications,
    clearNotification,
    clearAllNotifications,
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useSocket() {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
}

export default SocketContext;
