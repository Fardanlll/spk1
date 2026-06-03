import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../components/Sidebar';

const ManageLaporan = () => {
    const [user, setUser] = useState(null);
    const [peminjaman, setPeminjaman] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');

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
            const res = await axios.get('http://localhost:5000/peminjaman');
            setPeminjaman(res.data);
        } catch (err) {
            console.error("Gagal mengambil data peminjaman untuk laporan:", err);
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

    if (!user) return null;

    return (
        <div className="app-layout">
            <style>{`
                @media print {
                    .print-header {
                        display: block !important;
                    }
                    .screen-header, .no-print, .app-sidebar {
                        display: none !important;
                    }
                    main, .app-main {
                        padding: 0 !important;
                        margin: 0 !important;
                        width: 100% !important;
                    }
                    table {
                        width: 100% !important;
                        border-collapse: collapse !important;
                    }
                    th, td {
                        border: 1px solid #475569 !important;
                        padding: 8px !important;
                        color: black !important;
                    }
                }
            `}</style>

            <Sidebar user={user} navigate={navigate} />

            <main className="app-main">
                {/* Print Only Header */}
                <div className="print-header" style={{ display: 'none' }}>
                    <h2 style={{ textAlign: 'center', margin: '0 0 5px 0', color: '#0f172a', fontWeight: '800' }}>
                        LAPORAN TRANSAKSI PEMINJAMAN & PENGEMBALIAN BARANG
                    </h2>
                    <h3 style={{ textAlign: 'center', margin: '0 0 20px 0', color: '#475569', fontWeight: '600' }}>
                        SISTEM INFORMASI INVENTARIS FARDAN APP,EHE
                    </h3>
                    <div style={{ borderBottom: '3px double #0f172a', marginBottom: '20px' }}></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '25px', fontSize: '13px' }}>
                        <span><strong>Petugas Cetak:</strong> {user.username}</span>
                        <span><strong>Tanggal Cetak:</strong> {new Date().toLocaleString('id-ID')}</span>
                    </div>
                </div>

                <div className="page-header screen-header">
                    <div>
                        <h1 className="page-title">
                            <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: '28px', height: '28px', color: 'var(--primary)' }}>
                                <polyline points="6 9 6 2 18 2 18 9" />
                                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                                <rect x="6" y="14" width="12" height="8" />
                            </svg>
                            Cetak Laporan Transaksi
                        </h1>
                        <p className="page-subtitle">Pencetakan data rekapitulasi riwayat peminjaman dan pengembalian sarpras.</p>
                    </div>
                </div>

                <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <button 
                        onClick={() => window.print()} 
                        className="btn btn-primary"
                    >
                        🖨️ Cetak / Simpan ke PDF
                    </button>
                    
                    <input 
                        type="text" 
                        placeholder="🔍 Cari berdasarkan peminjam atau alat..." 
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
                                <th>Alat/Barang</th>
                                <th>Jumlah</th>
                                <th>Tanggal Pinjam</th>
                                <th>Tanggal Kembali</th>
                                <th>Status Transaksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPeminjaman.length > 0 ? (
                                filteredPeminjaman.map((item) => {
                                    let statusClass = 'badge-secondary';
                                    if (item.status === 'Menunggu Persetujuan') statusClass = 'badge-warning';
                                    else if (item.status === 'Ditolak') statusClass = 'badge-danger';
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
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="6" style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                                        Tidak ada data transaksi peminjaman...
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

export default ManageLaporan;
