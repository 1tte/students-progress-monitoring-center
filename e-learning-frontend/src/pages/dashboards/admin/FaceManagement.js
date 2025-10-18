import React, { useState, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:5000/api/attendance';

const RegisteredFacesPage = () => {
    const [knownFaces, setKnownFaces] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchKnownFaces = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/get-known-faces`);
                if (!response.ok) {
                    throw new Error('Failed to fetch known faces. Please check your backend connection.');
                }
                const data = await response.json();
                setKnownFaces(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchKnownFaces();
    }, []);

    if (loading) {
        return <div className="p-6 text-center text-gray-500">Memuat data wajah...</div>;
    }

    if (error) {
        return <div className="p-6 text-center text-red-500">Error: {error}</div>;
    }

    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold mb-6">Daftar Wajah Terdaftar</h1>
            <div className="bg-white p-6 rounded-xl shadow-md">
                {knownFaces.length === 0 ? (
                    <p className="text-gray-500">Belum ada wajah yang terdaftar.</p>
                ) : (
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama Siswa</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Deskriptor Wajah</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {knownFaces.map((face) => (
                                <tr key={face.name}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{face.name}</td>
                                    <td className="px-6 py-4 truncate text-sm text-gray-500 max-w-xs">{face.descriptor.join(', ').substring(0, 100)}...</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default RegisteredFacesPage;
