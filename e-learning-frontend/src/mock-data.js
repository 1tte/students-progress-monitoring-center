// Data ini mensimulasikan apa yang akan Anda dapatkan dari database
export const mockUsers = {
  admin: { id: 'admin01', name: 'Admin Utama', role: 'admin' },
  guru: { id: 'guru01', name: 'Budi Guru', role: 'guru' },
  siswa: { id: 'siswa01', name: 'Siti Siswa', role: 'siswa' },
  siswa2: { id: 'siswa02', name: 'Eko Siswa', role: 'siswa' },
  orangtua: { id: 'ortu01', name: 'Ayah Siti', role: 'orangtua' },
};

export const mockPosts = [
  {
    id: 'post001',
    title: 'Selamat Datang di Forum Diskusi!',
    content: 'Ini adalah tempat kita berdiskusi mengenai materi pelajaran.',
    authorId: 'admin01',
    authorName: 'Admin Utama',
    createdAt: '2025-09-12T08:00:00Z',
  },
  {
    id: 'post002',
    title: 'Pertanyaan tentang Bab 1 Matematika',
    content: 'Saya masih bingung dengan rumus turunan, ada yang bisa bantu jelaskan?',
    authorId: 'siswa01',
    authorName: 'Siti Siswa',
    createdAt: '2025-09-12T09:30:00Z',
  },
  {
    id: 'post003',
    title: 'Jadwal Ujian Tengah Semester',
    content: 'Sekedar mengingatkan, UTS akan dilaksanakan minggu depan.',
    authorId: 'guru01',
    authorName: 'Budi Guru',
    createdAt: '2025-09-12T10:15:00Z',
  },
];