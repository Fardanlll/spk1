import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../components/Sidebar';

const ManageLogs = () => {
    const [user, setUser] = useState(null);
    const [logs, setLogs] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');

    const navigate = useNavigate();

    useEffect(() => {
        const loggedInUser = JSON.parse(localStorage.getItem('user'));
        if (!loggedInUser) {
            navigate('/');
        } else if (loggedInUser.role !== 'Admin') {
            if (loggedInUser.role === 'Petugas') {
                navigate('/manage-pengembalian');
            } else {
                navigate('/');
            }
        } else {
            setUser(loggedInUser);
            fetchLogs();
        }
    }, [navigate]);

    const fetchLogs = async () => {
        try {
            const res = await axios.get('http://localhost:5000/logs');
            setLogs(res.data);
        } catch (err) {
            console.error("Gagal mengambil data log:", err);
        }
    };

    const formatWaktu = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        
        const pad = (num) => String(num).padStart(2, '0');
        const hari = pad(date.getDate());
        const bulan = pad(date.getMonth() + 1);
        const tahun = date.getFullYear();
        const jam = pad(date.getHours());
        const menit = pad(date.getMinutes());
        const detik = pad(date.getSeconds());

        return `${hari}/${grayBulan(bulan)}/${tahun} ${jam}:${menit}:${detik}`;
    };

    const grayBulan = (bulan) => {
        const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
        return months[parseInt(bulan) - 1] || bulan;
    };

    const getBadgeClass = (aksi) => {
        const action = aksi.toUpperCase();
        if (action.includes('LOGIN')) return 'badge-success';
        if (action.includes('TAMBAH') || action.includes('CREATE')) return 'badge-info';
        if (action.includes('EDIT') || action.includes('UPDATE')) return 'badge-warning';
        if (action.includes('HAPUS') || action.includes('DELETE')) return 'badge-danger';
        if (action.includes('PINJAM')) return 'badge-secondary';
        if (action.includes('KEMBALI')) return 'badge-success';
        return 'badge-secondary';
    };

    const filteredLogs = logs.filter((log) => {
        const matchesUser = log.username?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesAksi = log.aksi?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesDesc = log.keterangan?.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesUser || matchesAksi || matchesDesc;
    });

    if (!user) return null;

    return (
        <div className="app-layout">
            <Sidebar user={user} navigate={navigate} />

            <main className="app-main">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">
                            <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: '28px', height: '28px', color: 'var(--primary)' }}>
                                <circle cx="12" cy="12" r="10" />
                                <polyline points="12 6 12 12 16 14" />
                            </svg>
                            Log Aktivitas Sistem
                        </h1>
                        <p className="page-subtitle">Riwayat audit aktivitas pengguna dan perubahan data inventaris.</p>
                    </div>
                </div>

                <div className="search-box-container">
                    <input 
                        type="text" 
                        placeholder="🔍 Cari log berdasarkan pelaku, aksi, atau keterangan..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="search-input"
                        style={{ width: '400px' }}
                    />
                </div>

                <div className="table-container">
                    <table className="table-custom">
                        <thead>
                            <tr>
                                <th>Waktu</th>
                                <th>Pelaku</th>
                                <th>Role</th>
                                <th>Aksi</th>
                                <th>Keterangan Aktivitas</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredLogs.length > 0 ? (
                                filteredLogs.map((log) => (
                                    <tr key={log.id_log}>
                                        <td style={{ color: 'var(--text-secondary)', fontSize: '13px', whiteSpace: 'nowrap' }}>
                                            {formatWaktu(log.tanggal)}
                                        </td>
                                        <td style={{ fontWeight: '700' }}>{log.username}</td>
                                        <td>
                                            <span className={`badge ${log.role === 'Admin' ? 'badge-danger' : 'badge-secondary'}`}>
                                                {log.role || 'Peminjam'}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`badge ${getBadgeClass(log.aksi)}`} style={{ textTransform: 'uppercase' }}>
                                                {log.aksi.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td style={{ color: 'var(--text-primary)', fontSize: '13.5px' }}>
                                            {log.keterangan}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                                        Belum ada riwayat aktivitas yang tercatat...
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
    );
};

export default ManageLogs;
