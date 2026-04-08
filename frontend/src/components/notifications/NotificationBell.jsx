import { useState, useRef, useEffect } from 'react';
import { Bell, CheckCheck, Settings } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { NotificationItem } from './NotificationItem';

const FILTERS = ['All', 'Unread', 'Alerts', 'Market'];

const typeFilter = {
  All: () => true,
  Unread: (n) => !n.read,
  Alerts: (n) => ['WEATHER_ALERT', 'PEST_DISEASE', 'IRRIGATION'].includes(n.type),
  Market: (n) => n.type === 'MARKET',
};

export default function NotificationBell() {
  const { notifications, unreadCount, markRead, markAllRead, dismiss } = useNotifications();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('All');
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filtered = notifications.filter(typeFilter[filter] || typeFilter.All);

  return (
    <div className="relative" ref={ref}>
      {/* Bell button */}
      <button
        onClick={() => setOpen((o) => !o)}
        className={`relative p-2 rounded-xl border transition-all ${
          open
            ? 'bg-forest-50 border-forest-200 text-forest-600'
            : 'border-earth-200 text-earth-500 hover:bg-earth-50'
        }`}
      >
        <Bell size={17} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-mono font-bold rounded-full flex items-center justify-center border-2 border-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute right-0 top-12 w-96 bg-white rounded-2xl border border-earth-100 shadow-2xl z-50 animate-slide-in-right overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-earth-100">
            <div className="flex items-center gap-2">
              <Bell size={15} className="text-earth-500" />
              <span className="font-display text-base text-earth-900">Notifications</span>
              {unreadCount > 0 && (
                <span className="text-xs font-body font-medium text-white bg-red-500 px-1.5 py-0.5 rounded-full">
                  {unreadCount} new
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="flex items-center gap-1 text-xs font-body text-forest-600 hover:text-forest-700 transition-colors"
              >
                <CheckCheck size={12} /> Mark all read
              </button>
            )}
          </div>

          {/* Filter tabs */}
          <div className="flex gap-1 px-3 py-2 border-b border-earth-50 bg-earth-50/50">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1 rounded-lg text-xs font-body font-medium transition-all ${
                  filter === f
                    ? 'bg-white text-earth-900 shadow-sm border border-earth-100'
                    : 'text-earth-500 hover:text-earth-700'
                }`}
              >
                {f}
                {f === 'Unread' && unreadCount > 0 && (
                  <span className="ml-1 text-red-500 font-semibold">{unreadCount}</span>
                )}
              </button>
            ))}
          </div>

          {/* List */}
          <div className="max-h-80 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center py-10 gap-2">
                <span className="text-3xl">🔔</span>
                <p className="font-body text-sm text-earth-400">
                  {filter === 'Unread' ? 'All caught up!' : 'No notifications'}
                </p>
              </div>
            ) : (
              filtered.map((n) => (
                <NotificationItem
                  key={n.id}
                  notification={n}
                  onRead={markRead}
                  onDismiss={dismiss}
                />
              ))
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-earth-100 px-4 py-3 bg-earth-50/50 flex items-center justify-between">
            <p className="font-body text-xs text-earth-400">
              {notifications.length} total notifications
            </p>
            <button className="flex items-center gap-1 text-xs font-body text-earth-400 hover:text-earth-600 transition-colors">
              <Settings size={12} /> Preferences
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
