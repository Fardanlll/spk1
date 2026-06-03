import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from 'axios';
import Sidebar from '../components/Sidebar';

const ManagePengembalian = () => {
    const [user, setUser] = useState(null);
    const [peminjaman, setPeminjaman] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeSubTab, setActiveSubTab] = useState('persetujuan');

    const navigate = useNavigate();

    useEffect(() => {
        const loggedInUser = JSON.parse(localStorage.getItem('user'));
        if (!loggedInUser || loggedInUser.role !== 'Petugas') {
            navigate('/dashboard'); 
        } else {
            setUser(loggedInUser);
            fetchPeminjaman();
        }
    }, [navigate]);

    const fetchPeminjaman = async () => {
        try {
            const res = await axiosInstance.get('http://localhost:5000/peminjaman');
            setPeminjaman(res.data);
        } catch (err) {
            console.error("Gagal mengambil data peminjaman:", err);
        }
    };

    const handleSetujui = async (id) => {
        const loggedInUser = JSON.parse(localStorage.getItem('user'));
        try {
            await axiosInstance.put(`http://localhost:5000/peminjaman/setujui/${id}`, {}, {
                headers: {
                    'x-user-role': loggedInUser.role,
                    'x-user-id': loggedInUser.id_user,
                    'x-user-username': loggedInUser.username
                }
            });
            alert("Peminjaman berhasil disetujui!");
            fetchPeminjaman();
        } catch (err) {
            alert("Gagal menyetujui peminjaman!");
        }
    };

    const handleTolak = async (id) => {
        const loggedInUser = JSON.parse(localStorage.getItem('user'));
        try {
            await axiosInstance.put(`http://localhost:5000/peminjaman/tolak/${id}`, {}, {
                headers: {
                    'x-user-role': loggedInUser.role,
                    'x-user-id': loggedInUser.id_user,
                    'x-user-username': loggedInUser.username
                }
            });
            alert("Peminjaman berhasil ditolak!");
            fetchPeminjaman();
        } catch (err) {
            alert("Gagal menolak peminjaman!");
        }
    };

    const handleKembalikan = async (id) => {
        if (window.confirm("Apakah Anda yakin ingin memproses pengembalian alat ini?")) {
            const loggedInUser = JSON.parse(localStorage.getItem('user'));
            try {
                await axiosInstance.put(`http://localhost:5000/peminjaman/kembali/${id}`, {}, {
                    headers: {
                        'x-user-role': loggedInUser.role,
                        'x-user-id': loggedInUser.id_user,
                        'x-user-username': loggedInUser.username
                    }
                });
                alert("Barang berhasil dikembalikan!");
                fetchPeminjaman();
            } catch (err) {
                alert("Gagal memproses pengembalian barang!");
            }
        }
    };

    const formatTanggal = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
    };

    const filteredPeminjaman = peminjaman.filter((item) => {
        const matchesUser = item.username?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesAlat = item.nama_alat?.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesUser || matchesAlat;
    });

    const dataTampil = filteredPeminjaman.filter((item) => {
        if (activeSubTab === 'persetujuan') {
            return item.status === 'Menunggu Persetujuan';
        } else {
            return item.status === 'Dipinjam' || item.status === 'Dikembalikan';
        }
    });

    const totalPending = peminjaman.filter(item => item.status === 'Menunggu Persetujuan').length;
    const totalDipinjam = peminjaman.filter(item => item.status === 'Dipinjam').length;
    const totalDikembalikan = peminjaman.filter(item => item.status === 'Dikembalikan').length;

    if (!user) return null;

    return (
        <div className="app-layout">
            <Sidebar user={user} navigate={navigate} />

            <main className="app-main">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">
                            <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: '28px', height: '28px', color: 'var(--primary)' }}>
                                <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
                            </svg>
                            Panel Petugas Operasional
                        </h1>
                        <p className="page-subtitle">Persetujuan peminjaman sarpras dan pendataan pengembalian alat sekolah.</p>
                    </div>
                </div>

                {/* Dashboard Statistik Real-time Pemantauan */}
                <div className="stats-grid">
                    <div className="stat-card pending">
                        <span className="stat-card-label">🕒 Pengajuan Pending</span>
                        <h3 className="stat-card-value">{totalPending} Transaksi</h3>
                    </div>
                    <div className="stat-card active-loan">
                        <span className="stat-card-label">📦 Sedang Dipinjam</span>
                        <h3 className="stat-card-value">{totalDipinjam} Alat Keluar</h3>
                    </div>
                    <div className="stat-card completed">
                        <span className="stat-card-label">🔄 Selesai Dikembalikan</span>
                        <h3 className="stat-card-value">{totalDikembalikan} Transaksi</h3>
                    </div>
                </div>

                <div className="tabs-container" style={{ marginTop: '12px' }}>
                    <button 
                        onClick={() => setActiveSubTab('persetujuan')} 
                        className={`btn-tab ${activeSubTab === 'persetujuan' ? 'active' : ''}`}
                    >
                        🕒 Persetujuan Peminjaman ({totalPending})
                    </button>
                    <button 
                        onClick={() => setActiveSubTab('pengembalian')} 
                        className={`btn-tab ${activeSubTab === 'pengembalian' ? 'active' : ''}`}
                    >
                        🔄 Pengembalian Alat ({totalDipinjam})
                    </button>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '14.5px', margin: 0 }}>
                        {activeSubTab === 'persetujuan' 
                            ? 'Daftar pengajuan peminjaman alat baru dari siswa/guru yang memerlukan verifikasi.' 
                            : 'Memantau peminjaman aktif dan memproses pengembalian barang operasional.'
                        }
                    </p>
                    <input 
                        type="text" 
                        placeholder="🔍 Cari peminjam atau nama barang..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="search-input"
                    />
                </div>

                <div className="table-container">
                    <table className="table-custom">
                        <thead>
                            <tr>
                                <th>Peminjam</th>
                                <th>Alat / Barang</th>
                                <th>Jumlah</th>
                                <th>Tanggal Pinjam</th>
                                <th>Tanggal Kembali</th>
                                <th>Status</th>
                                <th style={{ textAlign: 'center' }}>Aksi Tindakan</th>
                            </tr>
                        </thead>
                        <tbody>
                            {dataTampil.length > 0 ? (
                                dataTampil.map((item) => {
                                    let statusClass = 'badge-secondary';
                                    if (item.status === 'Menunggu Persetujuan') statusClass = 'badge-warning';
                                    else if (item.status === 'Dikembalikan') statusClass = 'badge-success';
                                    else if (item.status === 'Dipinjam') statusClass = 'badge-info';

                                    return (
                                        <tr key={item.id_peminjaman}>
                                            <td style={{ fontWeight: '600' }}>{item.username}</td>
                                            <td>{item.nama_alat}</td>
                                            <td style={{ fontWeight: '700' }}>{item.jumlah} pcs</td>
                                            <td>{formatTanggal(item.tanggal_pinjam)}</td>
                                            <td>{formatTanggal(item.tanggal_kembali)}</td>
                                            <td>
                                                <span className={`badge ${statusClass}`}>
                                                    {item.status || 'Dipinjam'}
                                                </span>
                                            </td>
                                            <td style={{ textAlign: 'center' }}>
                                                {/* AKSI SUB TAB PERSETUJUAN */}
                                                {activeSubTab === 'persetujuan' && (
                                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                                        <button 
                                                            onClick={() => handleSetujui(item.id_peminjaman)} 
                                                            className="btn btn-success"
                                                            style={{ padding: '6px 12px', fontSize: '12px' }}
                                                        >
                                                            Terima
                                                        </button>
                                                        <button 
                                                            onClick={() => handleTolak(item.id_peminjaman)} 
                                                            className="btn btn-danger"
                                                            style={{ padding: '6px 12px', fontSize: '12px' }}
                                                        >
                                                            Tolak
                                                        </button>
                                                    </div>
                                                )}

                                                {/* AKSI SUB TAB PENGEMBALIAN */}
                                                {activeSubTab === 'pengembalian' && (
                                                    <>
                                                        {item.status === 'Dipinjam' ? (
                                                            <button 
                                                                onClick={() => handleKembalikan(item.id_peminjaman)} 
                                                                className="btn btn-success"
                                                                style={{ padding: '6px 14px', fontSize: '12.5px' }}
                                                            >
                                                                🔄 Kembalikan Alat
                                                            </button>
                                                        ) : (
                                                            <span className="badge badge-success" style={{ padding: '6px 14px', fontSize: '12.5px' }}>
                                                                Selesai
                                                            </span>
                                                        )}
                                                    </>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                                        {activeSubTab === 'persetujuan' 
                                            ? 'Tidak ada pengajuan peminjaman pending saat ini.' 
                                            : 'Tidak ada peminjaman aktif atau data pengembalian.'
                                        }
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

export default ManagePengembalian;
