import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../components/Sidebar';

const PeminjamDashboard = () => {
    const [user, setUser] = useState(null);
    const [activeTab, setActiveTab] = useState('daftar'); 
    const [alat, setAlat] = useState([]);
    const [peminjaman, setPeminjaman] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    
    const [showModal, setShowModal] = useState(false);
    const [selectedAlat, setSelectedAlat] = useState(null);
    const [jumlahPinjam, setJumlahPinjam] = useState(1);

    const navigate = useNavigate();

    useEffect(() => {
        const loggedInUser = JSON.parse(localStorage.getItem('user'));
        if (!loggedInUser || loggedInUser.role !== 'Peminjam') {
            navigate('/'); 
        } else {
            setUser(loggedInUser);
            fetchAlat();
            fetchRiwayatPeminjaman(loggedInUser.id_user);
        }
    }, [navigate]);

    const fetchAlat = async () => {
        try {
            const res = await axios.get('http://localhost:5000/alat');
            setAlat(res.data);
        } catch (err) {
            console.error("Gagal mengambil data alat:", err);
        }
    };

    const fetchRiwayatPeminjaman = async (userId) => {
        try {
            const res = await axios.get('http://localhost:5000/peminjaman');
            const myLoans = res.data.filter(item => item.id_user === userId);
            setPeminjaman(myLoans);
        } catch (err) {
            console.error("Gagal mengambil riwayat peminjaman:", err);
        }
    };

    const formatTanggal = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
    };

    const openPinjamModal = (item) => {
        setSelectedAlat(item);
        setJumlahPinjam(1);
        setShowModal(true);
    };

    const handleAjukanPinjam = async (e) => {
        e.preventDefault();
        if (jumlahPinjam <= 0) {
            alert("Jumlah peminjaman minimal 1!");
            return;
        }
        if (jumlahPinjam > selectedAlat.stok) {
            alert(`Stok alat tidak mencukupi! Stok saat ini: ${selectedAlat.stok} pcs`);
            return;
        }

        try {
            const tokenUser = JSON.parse(localStorage.getItem('user'));
            await axios.post('http://localhost:5000/peminjaman', {
                id_user: user.id_user,
                id_alat: selectedAlat.id_alat,
                jumlah: jumlahPinjam,
                status: 'Menunggu Persetujuan'
            }, {
                headers: {
                    'x-user-role': tokenUser.role,
                    'x-user-id': tokenUser.id_user,
                    'x-user-username': tokenUser.username
                }
            });

            alert(`Pengajuan peminjaman alat ${selectedAlat.nama_alat} sebanyak ${jumlahPinjam} pcs berhasil dikirim! Silakan menunggu persetujuan Petugas.`);
            setShowModal(false);
            fetchAlat(); 
            fetchRiwayatPeminjaman(user.id_user);
        } catch (err) {
            console.error("Gagal mengajukan peminjaman:", err);
            alert("Gagal memproses pengajuan peminjaman!");
        }
    };

    const handleKembalikanAlat = async (id_peminjaman, nama_alat) => {
        if (!window.confirm(`Apakah Anda yakin ingin mengajukan pengembalian alat: ${nama_alat}?`)) return;

        try {
            const tokenUser = JSON.parse(localStorage.getItem('user'));
            const res = await axios.put(`http://localhost:5000/peminjaman/kembali/${id_peminjaman}`, {}, {
                headers: {
                    'x-user-role': tokenUser.role,
                    'x-user-id': tokenUser.id_user,
                    'x-user-username': tokenUser.username
                }
            });
            alert(res.data.message || "Pengembalian berhasil diproses!");
            fetchAlat();
            fetchRiwayatPeminjaman(user.id_user);
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || "Gagal mengembalikan barang!");
        }
    };

    const filteredAlat = alat.filter(item => 
        item.nama_alat.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.merk.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (!user) return null;

    return (
        <div className="app-layout">
            <Sidebar user={user} navigate={navigate} />

            <main className="app-main">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">
                            <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: '28px', height: '28px', color: 'var(--primary)' }}>
                                <rect x="3" y="3" width="7" height="7" />
                                <rect x="14" y="3" width="7" height="7" />
                                <rect x="14" y="14" width="7" height="7" />
                                <rect x="3" y="14" width="7" height="7" />
                            </svg>
                            Halo, {user.username}!
                        </h1>
                        <p className="page-subtitle">Sistem Peminjaman Mandiri Sarana & Prasarana Sekolah.</p>
                    </div>
                </div>

                <div className="tabs-container">
                    <button 
                        onClick={() => setActiveTab('daftar')} 
                        className={`btn-tab ${activeTab === 'daftar' ? 'active' : ''}`}
                    >
                        📦 Daftar Katalog Alat
                    </button>
                    <button 
                        onClick={() => setActiveTab('riwayat')} 
                        className={`btn-tab ${activeTab === 'riwayat' ? 'active' : ''}`}
                    >
                        📑 Riwayat & Pengembalian
                    </button>
                </div>

                {/* TAB 1: DAFTAR ALAT */}
                {activeTab === 'daftar' && (
                    <>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '14.5px', margin: 0 }}>
                                Silakan cari dan pilih alat/barang di bawah ini untuk diajukan peminjamannya.
                            </p>
                            <input 
                                type="text" 
                                placeholder="🔍 Cari nama barang atau merk..." 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="search-input"
                            />
                        </div>

                        <div className="dashboard-grid">
                            {filteredAlat.length > 0 ? (
                                filteredAlat.map((item) => (
                                    <div key={item.id_alat} className="user-card">
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '16px', fontWeight: '700' }}>
                                                {item.nama_alat}
                                            </h3>
                                            <span className="badge badge-info">
                                                {item.nama_kategori || 'Umum'}
                                            </span>
                                        </div>
                                        
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13.5px', color: 'var(--text-secondary)' }}>
                                            <p><strong>Merk:</strong> {item.merk || '-'}</p>
                                            <p><strong>Kondisi:</strong> {item.kondisi}</p>
                                            <p><strong>Lokasi:</strong> {item.lokasi || '-'}</p>
                                            <p style={{ marginTop: '4px', fontStyle: 'italic', fontSize: '12.5px', color: 'var(--text-muted)' }}>
                                                "{item.deskripsi || '-'}"
                                            </p>
                                        </div>
                                        
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', borderTop: '1px solid var(--border-color)', paddingTop: '14px' }}>
                                            <div>
                                                <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: '600' }}>Tersedia</span>
                                                <span style={{ fontSize: '16px', fontWeight: '800', color: item.stok > 0 ? 'var(--success)' : 'var(--danger)' }}>
                                                    {item.stok} pcs
                                                </span>
                                            </div>
                                            <button 
                                                onClick={() => openPinjamModal(item)}
                                                disabled={item.stok <= 0}
                                                className={`btn ${item.stok > 0 ? 'btn-primary' : 'btn-secondary'}`}
                                                style={{ padding: '8px 16px', fontSize: '13px' }}
                                            >
                                                {item.stok > 0 ? '📌 Pinjam' : 'Habis'}
                                            </button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', width: '100%', gridColumn: '1 / -1' }}>
                                    Tidak ada alat yang cocok dengan kriteria pencarian...
                                </div>
                            )}
                        </div>
                    </>
                )}

                {/* TAB 2: RIWAYAT PEMINJAMAN */}
                {activeTab === 'riwayat' && (
                    <div className="card">
                        <h3 className="card-title" style={{ marginBottom: '16px' }}>Riwayat Transaksi Peminjaman Anda</h3>
                        <div className="table-container">
                            <table className="table-custom">
                                <thead>
                                    <tr>
                                        <th>Nama Alat</th>
                                        <th>Jumlah</th>
                                        <th>Tanggal Pinjam</th>
                                        <th>Tanggal Kembali</th>
                                        <th>Status Transaksi</th>
                                        <th style={{ textAlign: 'center' }}>Tindakan Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {peminjaman.length > 0 ? (
                                        peminjaman.map((item) => {
                                            let statusClass = 'badge-secondary';
                                            if (item.status === 'Menunggu Persetujuan') statusClass = 'badge-warning';
                                            else if (item.status === 'Ditolak') statusClass = 'badge-danger';
                                            else if (item.status === 'Dikembalikan') statusClass = 'badge-success';
                                            else if (item.status === 'Dipinjam') statusClass = 'badge-info';

                                            return (
                                                <tr key={item.id_peminjaman}>
                                                    <td style={{ fontWeight: '600' }}>{item.nama_alat}</td>
                                                    <td style={{ fontWeight: '700' }}>{item.jumlah} pcs</td>
                                                    <td>{formatTanggal(item.tanggal_pinjam)}</td>
                                                    <td>{formatTanggal(item.tanggal_kembali)}</td>
                                                    <td>
                                                        <span className={`badge ${statusClass}`}>
                                                            {item.status || 'Dipinjam'}
                                                        </span>
                                                    </td>
                                                    <td style={{ textAlign: 'center' }}>
                                                        {item.status === 'Dipinjam' ? (
                                                            <button 
                                                                onClick={() => handleKembalikanAlat(item.id_peminjaman, item.nama_alat)}
                                                                className="btn btn-success"
                                                                style={{ padding: '6px 12px', fontSize: '12px' }}
                                                            >
                                                                🔄 Kembalikan Alat
                                                            </button>
                                                        ) : (
                                                            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Selesai</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan="6" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                                                Anda belum memiliki riwayat pengajuan peminjaman alat...
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </main>

            {/* DYNAMIC MODAL PINJAM ALAT */}
            {showModal && selectedAlat && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h2 className="modal-title">Pengajuan Peminjaman</h2>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                            Anda akan mengajukan peminjaman alat: <strong>{selectedAlat.nama_alat}</strong>
                        </p>
                        
                        <form onSubmit={handleAjukanPinjam} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div className="form-group">
                                <label className="label-custom">Jumlah Peminjaman (Stok Tersedia: {selectedAlat.stok} pcs)</label>
                                <input 
                                    type="number" 
                                    min="1" 
                                    max={selectedAlat.stok}
                                    value={jumlahPinjam}
                                    onChange={(e) => setJumlahPinjam(parseInt(e.target.value) || 1)}
                                    className="input-custom"
                                    required
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
                                <button 
                                    type="button" 
                                    onClick={() => setShowModal(false)}
                                    className="btn btn-secondary"
                                    style={{ padding: '8px 16px', fontSize: '13px' }}
                                >
                                    Batal
                                </button>
                                <button 
                                    type="submit"
                                    className="btn btn-primary"
                                    style={{ padding: '8px 16px', fontSize: '13px' }}
                                >
                                    Kirim Pengajuan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PeminjamDashboard;
