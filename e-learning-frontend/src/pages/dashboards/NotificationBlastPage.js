import React, { useState } from 'react';
import api from '../../api/api';

const NotificationBlastPage = () => {
  const [formData, setFormData] = useState({
    recipientRole: 'siswa',
    subject: '',
    message: '',
  });
  const [statusMessage, setStatusMessage] = useState(null);
  const [isError, setIsError] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMessage(null);
    setIsError(false);
    try {
      const response = await api.post('/notifications/broadcast', formData);
      setStatusMessage(response.data.message);
      setFormData({ recipientRole: 'siswa', subject: '', message: '' });
    } catch (err) {
      setIsError(true);
      setStatusMessage(err.response?.data?.message || 'Gagal mengirimkan notifikasi.');
      console.error('Broadcast failed:', err);
    }
  };

  return (
    <div className="p-8 font-sans bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <h3 className="text-3xl font-bold text-gray-900 mb-6">Kirim Notifikasi Broadcast</h3>
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="recipientRole" className="block text-sm font-medium text-gray-700">Penerima:</label>
              <select
                id="recipientRole"
                name="recipientRole"
                value={formData.recipientRole}
                onChange={handleChange}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              >
                <option value="siswa">Siswa</option>
                <option value="guru">Guru</option>
                <option value="orangtua">Orang Tua</option>
              </select>
            </div>
            <div>
              <label htmlFor="subject" className="block text-sm font-medium text-gray-700">Subjek:</label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="message" className="block text-sm font-medium text-gray-700">Pesan:</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                rows="4"
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              ></textarea>
            </div>
            <button
              type="submit"
              className="w-full px-4 py-2 bg-blue-600 text-white font-medium rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Kirim Notifikasi
            </button>
          </form>
          {statusMessage && (
            <div className={`mt-4 p-3 rounded-md ${isError ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
              {statusMessage}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationBlastPage;