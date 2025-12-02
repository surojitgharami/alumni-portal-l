import { useState, useEffect } from 'react';
// import { useAuth } from '../../App'; // TODO: Uncomment this and remove the mock below in your actual project
import { 
  Bell, 
  Check, 
  Trash2, 
  Clock, 
  CheckCircle, 
  X, 
  Inbox,
  AlertCircle
} from 'lucide-react';

// Mock useAuth for preview purposes - Remove this in your actual app
const useAuth = () => {
  return { token: 'mock-token-for-preview' };
};

interface Notification {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface Toast {
  show: boolean;
  message: string;
  type: 'success' | 'error';
}

export default function NotificationCenter() {
  const { token } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<Toast>({ show: false, message: '', type: 'success' });

  useEffect(() => {
    // Simulate fetch for preview if backend is not available
    if (token === 'mock-token-for-preview') {
       setTimeout(() => {
         setNotifications([
           { id: '1', title: 'Welcome to the platform', message: 'Thanks for joining us! Get started by completing your profile.', isRead: false, createdAt: new Date().toISOString() },
           { id: '2', title: 'Payment Received', message: 'We received your payment for the subscription.', isRead: true, createdAt: new Date(Date.now() - 86400000).toISOString() }
         ]);
         setLoading(false);
       }, 1000);
    } else {
      fetchNotifications();
    }
  }, [token]);

  // Toast Helper
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast(prev => ({ ...prev, show: false })), 3000);
  };

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/notifications`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to fetch');
      const data = await response.json();
      setNotifications(data);
    } catch (error) {
      console.error('Error:', error);
      // Fallback for preview if backend fails
      showToast('Failed to load notifications', 'error');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId: string) => {
    // Optimistic Update
    setNotifications(prev => 
      prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
    );
    showToast('Marked as read');

    if (token !== 'mock-token-for-preview') {
      try {
        await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/notifications/${notificationId}/read`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch (error) {
        console.error('Error:', error);
      }
    }
  };

  const deleteNotification = async (notificationId: string) => {
    // Optimistic Update
    const previousNotifications = [...notifications];
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
    showToast('Notification deleted');

    if (token !== 'mock-token-for-preview') {
      try {
        await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/notifications/${notificationId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch (error) {
        console.error('Error:', error);
        setNotifications(previousNotifications); // Revert on failure
        showToast('Failed to delete', 'error');
      }
    }
  };

  const formatTime = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 relative font-sans">
      <div className="max-w-3xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Inbox</h1>
            {unreadCount > 0 && (
              <span className="bg-blue-600 text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm">
                {unreadCount} New
              </span>
            )}
          </div>
          <button 
            onClick={fetchNotifications} 
            className="text-slate-500 hover:text-blue-600 transition-colors p-2 hover:bg-white rounded-full"
            title="Refresh"
          >
            <Clock size={20} className="animate-in fade-in" />
          </button>
        </div>

        {/* Content List */}
        <div className="space-y-4">
          {loading ? (
            // Skeleton Loader
            [1, 2, 3].map((i) => (
              <div key={i} className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm animate-pulse flex gap-4">
                <div className="h-12 w-12 bg-slate-100 rounded-full"></div>
                <div className="flex-1 space-y-3">
                  <div className="h-4 bg-slate-100 rounded w-3/4"></div>
                  <div className="h-3 bg-slate-100 rounded w-1/2"></div>
                </div>
              </div>
            ))
          ) : notifications.length === 0 ? (
            // Empty State
            <div className="flex flex-col items-center justify-center bg-white rounded-2xl border border-slate-100 border-dashed p-16 text-center shadow-sm">
              <div className="bg-slate-50 p-4 rounded-full mb-4">
                <Inbox size={40} className="text-slate-400" />
              </div>
              <h3 className="text-slate-900 font-semibold text-lg">No notifications yet</h3>
              <p className="text-slate-500 mt-2 max-w-xs mx-auto">
                We'll notify you when something important happens in your account.
              </p>
            </div>
          ) : (
            // Notification Items
            notifications.map((notif) => (
              <div
                key={notif.id}
                className={`group relative flex gap-5 p-6 rounded-xl transition-all duration-200 border ${
                  !notif.isRead 
                    ? 'bg-white border-blue-200 shadow-md ring-1 ring-blue-50' 
                    : 'bg-white/60 border-slate-200 shadow-sm hover:bg-white hover:shadow-md'
                }`}
              >
                {/* Status Indicator */}
                <div className="flex-shrink-0 pt-1">
                  <div className={`p-3 rounded-full ${
                    !notif.isRead ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500'
                  }`}>
                    <Bell size={20} />
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className={`font-semibold text-lg truncate pr-4 ${!notif.isRead ? 'text-slate-900' : 'text-slate-700'}`}>
                      {notif.title}
                    </h3>
                  </div>
                  
                  <p className={`text-sm leading-relaxed ${!notif.isRead ? 'text-slate-600' : 'text-slate-500'}`}>
                    {notif.message}
                  </p>
                  
                  <div className="flex items-center gap-2 mt-3 text-xs font-medium text-slate-400">
                    <Clock size={12} />
                    <span>{formatTime(notif.createdAt)}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2 pl-2 border-l border-slate-100 ml-2">
                  {!notif.isRead && (
                    <button
                      onClick={() => markAsRead(notif.id)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors group/btn relative"
                      title="Mark as read"
                    >
                      <Check size={20} />
                    </button>
                  )}
                  <button
                    onClick={() => deleteNotification(notif.id)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Toast Notification */}
      <div 
        className={`fixed bottom-6 right-6 z-50 transition-all duration-300 transform ${
          toast.show ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0 pointer-events-none'
        }`}
      >
        <div className={`
          flex items-center gap-3 px-4 py-3 rounded-lg shadow-xl border 
          ${toast.type === 'error' ? 'bg-white border-red-100 text-red-800' : 'bg-slate-900 border-slate-800 text-white'}
        `}>
          {toast.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle className="text-green-400" size={18} />}
          <span className="text-sm font-medium pr-8">{toast.message}</span>
          <button 
            onClick={() => setToast(prev => ({ ...prev, show: false }))}
            className={`absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md transition-colors ${
              toast.type === 'error' ? 'hover:bg-red-50' : 'hover:bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <X size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}