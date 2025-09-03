import React, { useState, useEffect } from 'react';
import api from '../api/api';

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/notifications/my');
      setNotifications(response.data);
    } catch (err) {
      setError("Gagal mengambil notifikasi.");
      console.error("Failed to fetch notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Memuat notifikasi...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-700 bg-red-100 rounded-lg">{error}</div>;
  }
  
  return (
    <div className="p-8 font-sans bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <h3 className="text-3xl font-bold text-gray-900 mb-6">Notifikasi Anda</h3>
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          {notifications.length > 0 ? (
            <ul className="divide-y divide-gray-200">
              {notifications.map(notif => (
                <li key={notif._id} className="py-4">
                  <div className="flex items-center space-x-4">
                    <div className={`flex-shrink-0 w-3 h-3 rounded-full ${notif.isRead ? 'bg-gray-400' : 'bg-blue-500'}`}></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {notif.subject}
                      </p>
                      <p className="text-sm text-gray-500 truncate">
                        {notif.message}
                      </p>
                    </div>
                    <div className="text-xs text-gray-400">
                      {new Date(notif.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500">Anda tidak memiliki notifikasi baru.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationsPage;