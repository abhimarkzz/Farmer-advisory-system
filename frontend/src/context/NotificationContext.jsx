import { createContext, useContext, useState, useCallback, useEffect } from 'react';

// Since the backend has an alerts table but no SSE/WebSocket push,
// we simulate notifications from advisory severity and weather events.
// In production, replace with GET /api/alerts polling or WebSocket.

const NotificationContext = createContext(null);

const DEMO_NOTIFICATIONS = [
  {
    id: 1,
    type: 'WEATHER_ALERT',
    title: 'Heavy Rainfall Alert',
    message: 'Heavy rainfall expected in Telangana over the next 48 hours. Ensure field drainage.',
    severity: 'HIGH',
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(), // 15 min ago
    icon: '⛈️',
  },
  {
    id: 2,
    type: 'PEST_DISEASE',
    title: 'Fungal Disease Risk',
    message: 'High humidity conditions detected. Risk of blast and blight for paddy crops.',
    severity: 'MEDIUM',
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(), // 1 hr ago
    icon: '🐛',
  },
  {
    id: 3,
    type: 'MARKET',
    title: 'Wheat Price Rising',
    message: 'Wheat modal price at Azadpur Mandi has risen 4.2% in the last 3 days.',
    severity: 'LOW',
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(), // 3 hrs ago
    icon: '📈',
  },
  {
    id: 4,
    type: 'SOWING_RECOMMENDATION',
    title: 'Optimal Sowing Window',
    message: 'Soil moisture and temperature are ideal for sowing Rabi crops this week.',
    severity: 'LOW',
    read: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
    icon: '🌱',
  },
  {
    id: 5,
    type: 'IRRIGATION',
    title: 'Irrigation Reminder',
    message: 'No rainfall recorded for 5 days. Consider supplemental irrigation for cotton.',
    severity: 'MEDIUM',
    read: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), // 2 days ago
    icon: '💧',
  },
];

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState(DEMO_NOTIFICATIONS);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markRead = useCallback((id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const dismiss = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  // Simulate a new notification arriving every 2 minutes (demo)
  useEffect(() => {
    const timer = setInterval(() => {
      const alerts = [
        {
          type: 'WEATHER_ALERT',
          title: 'Temperature Rising',
          message: 'Temperature exceeding 38°C. Increase irrigation frequency.',
          severity: 'HIGH',
          icon: '☀️',
        },
        {
          type: 'MARKET',
          title: 'Onion Price Spike',
          message: 'Onion prices up 12% at Lasalgaon APMC today.',
          severity: 'MEDIUM',
          icon: '📊',
        },
      ];
      const pick = alerts[Math.floor(Math.random() * alerts.length)];
      setNotifications((prev) => [
        {
          id: Date.now(),
          ...pick,
          read: false,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    }, 120_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <NotificationContext.Provider
      value={{ notifications, unreadCount, markRead, markAllRead, dismiss }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
};
