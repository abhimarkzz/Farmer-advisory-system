import { formatDistanceToNow, parseISO } from 'date-fns';
import { X, CheckCheck } from 'lucide-react';

const severityDot = {
  CRITICAL: 'bg-red-500',
  HIGH: 'bg-orange-500',
  MEDIUM: 'bg-amber-400',
  LOW: 'bg-forest-400',
};

function timeAgo(iso) {
  try {
    return formatDistanceToNow(parseISO(iso), { addSuffix: true });
  } catch {
    return '';
  }
}

export function NotificationItem({ notification, onRead, onDismiss }) {
  const { id, icon, title, message, severity, read, createdAt } = notification;

  return (
    <div
      className={`group flex gap-3 px-4 py-3.5 border-b border-earth-50 last:border-0 transition-colors cursor-pointer ${
        read ? 'bg-white hover:bg-earth-50/50' : 'bg-forest-50/40 hover:bg-forest-50/70'
      }`}
      onClick={() => !read && onRead(id)}
    >
      {/* Icon + unread dot */}
      <div className="relative shrink-0 mt-0.5">
        <span className="text-xl">{icon}</span>
        {!read && (
          <span
            className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${severityDot[severity] || 'bg-forest-400'}`}
          />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p
          className={`font-body text-sm leading-snug ${read ? 'text-earth-600' : 'text-earth-900 font-medium'}`}
        >
          {title}
        </p>
        <p className="font-body text-xs text-earth-400 mt-0.5 line-clamp-2 leading-relaxed">
          {message}
        </p>
        <p className="font-body text-xs text-earth-300 mt-1">{timeAgo(createdAt)}</p>
      </div>

      {/* Actions */}
      <div className="flex flex-col items-end gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        {!read && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRead(id);
            }}
            className="p-1 rounded-lg hover:bg-forest-100 text-forest-500 transition-colors"
            title="Mark as read"
          >
            <CheckCheck size={13} />
          </button>
        )}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDismiss(id);
          }}
          className="p-1 rounded-lg hover:bg-red-50 text-earth-300 hover:text-red-400 transition-colors"
          title="Dismiss"
        >
          <X size={13} />
        </button>
      </div>
    </div>
  );
}
