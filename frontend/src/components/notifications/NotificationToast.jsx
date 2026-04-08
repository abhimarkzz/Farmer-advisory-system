import { useEffect, useRef } from 'react';
import { useNotifications } from '../../context/NotificationContext';
import toast from 'react-hot-toast';

const severityStyle = {
  CRITICAL: { icon: '🚨', bg: '#fef2f2', border: '#fca5a5', color: '#991b1b' },
  HIGH: { icon: '⚠️', bg: '#fff7ed', border: '#fdba74', color: '#9a3412' },
  MEDIUM: { icon: '📢', bg: '#fffbeb', border: '#fcd34d', color: '#92400e' },
  LOW: { icon: '💡', bg: '#f0fdf4', border: '#86efac', color: '#166534' },
};

// Shows a toast whenever a NEW unread notification arrives
export default function NotificationToastListener() {
  const { notifications } = useNotifications();
  const seenIds = useRef(new Set(notifications.filter((n) => n.read).map((n) => n.id)));

  useEffect(() => {
    notifications.forEach((n) => {
      if (!n.read && !seenIds.current.has(n.id)) {
        seenIds.current.add(n.id);
        const s = severityStyle[n.severity] || severityStyle.LOW;
        toast.custom(
          (t) => (
            <div
              className={`flex items-start gap-3 px-4 py-3 rounded-2xl shadow-lg border max-w-sm cursor-pointer ${t.visible ? 'animate-slide-in-right' : 'opacity-0'}`}
              style={{ background: s.bg, borderColor: s.border }}
              onClick={() => toast.dismiss(t.id)}
            >
              <span className="text-xl shrink-0 mt-0.5">{n.icon || s.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="font-body text-sm font-semibold" style={{ color: s.color }}>
                  {n.title}
                </p>
                <p
                  className="font-body text-xs mt-0.5 leading-relaxed"
                  style={{ color: s.color, opacity: 0.75 }}
                >
                  {n.message.length > 80 ? n.message.slice(0, 80) + '…' : n.message}
                </p>
              </div>
            </div>
          ),
          {
            duration: n.severity === 'CRITICAL' ? 8000 : n.severity === 'HIGH' ? 6000 : 4000,
            position: 'top-right',
          },
        );
      }
    });
  }, [notifications]);

  return null;
}
