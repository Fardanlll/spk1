import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../components/Sidebar';

const ManagePeminjaman = () => {
    const [user, setUser] = useState(null);
    const [peminjaman, setPeminjaman] = useState([]);
    const [users, setUsers] = useState([]);
    const [alat, setAlat] = useState([]);

    const [activeTab, setActiveTab] = useState('daftar'); 
    const [isEdit, setIsEdit] = useState(false);
    const [editId, setEditId] = useState(null);

    const [formPinjam, setFormPinjam] = useState({
        id_user: '',
        id_alat: '',
        jumlah: '1',
        status: 'Menunggu Persetujuan'
    });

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
            fetchInitialData();
        }
    }, [navigate]);

    const fetchInitialData = async () => {
        try {
            const [resPinjam, resUsers, resAlat] = await Promise.all([
                axios.get('http://localhost:5000/peminjaman'),
                axios.get('http://localhost:5000/users'),
                axios.get('http://localhost:5000/alat')
            ]);
            setPeminjaman(resPinjam.data);
            setUsers(resUsers.data);
            setAlat(resAlat.data);
        } catch (err) {
            console.error("Gagal mengambil data awal:", err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEdit) {
                await axios.put(`http://localhost:5000/peminjaman/${editId}`, formPinjam);
                alert("Data Peminjaman berhasil diperbarui!");
            } else {
                await axios.post('http://localhost:5000/peminjaman', formPinjam);
                alert("Data Peminjaman baru berhasil disimpan!");
            }
            resetForm();
            fetchInitialData();
            setActiveTab('daftar'); 
        } catch (err) {
            alert("Gagal memproses transaksi peminjaman!");
        }
    };

    const handleEdit = (item) => {
        setIsEdit(true);
        setEditId(item.id_peminjaman);
        setFormPinjam({
            id_user: item.id_user,
            id_alat: item.id_alat,
            jumlah: item.jumlah,
            status: item.status || 'Dipinjam'
        });
        setActiveTab('tambah'); 
    };

    const handleDelete = async (id) => {
        if (window.confirm("Apakah Anda yakin ingin menghapus transaksi peminjaman ini secara permanen?")) {
            try {
                await axios.delete(`http://localhost:5000/peminjaman/${id}`);
                alert("Data berhasil dihapus!");
                fetchInitialData();
            } catch (err) {
                alert("Gagal menghapus data peminjaman!");
            }
        }
    };

    const resetForm = () => {
        setIsEdit(false);
        setEditId(null);
        setFormPinjam({ id_user: '', id_alat: '', jumlah: '1', status: 'Menunggu Persetujuan' });
    };

    const formatTanggal = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
    };

    if (!user) return null;

    return (
        <div className="app-layout">
            <Sidebar user={user} navigate={navigate} />

            <main className="app-main">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">
                            <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: '28px', height: '28px', color: 'var(--primary)' }}>
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                                <line x1="16" y1="13" x2="8" y2="13" />
                                <line x1="16" y1="17" x2="8" y2="17" />
                                <polyline points="10 9 9 9 8 9" />
                            </svg>
                            Data Transaksi Peminjaman
                        </h1>
                        <p className="page-subtitle">Pencatatan dan pengelolaan peminjaman aktif barang inventaris sekolah.</p>
                    </div>
                </div>

                <div className="tabs-container">
                    <button 
                        onClick={() => { setActiveTab('daftar'); resetForm(); }} 
                        className={`btn-tab ${activeTab === 'daftar' ? 'active' : ''}`}
                    >
                        📋 Daftar Transaksi Aktif
                    </button>
                    <button 
                        onClick={() => setActiveTab('tambah')} 
                        className={`btn-tab ${activeTab === 'tambah' ? 'active' : ''}`}
                    >
                        {isEdit ? '📝 Edit Transaksi Peminjaman' : '➕ Input Transaksi Baru'}
                    </button>
                </div>

                {activeTab === 'tambah' && (
                    <div className="card">
                        <h3 className="card-title">{isEdit ? 'Update Informasi Peminjaman' : 'Input Transaksi Baru'}</h3>
                        <form onSubmit={handleSubmit} className="form-style">
                            <div className="form-group" style={{ flex: '1 1 40%' }}>
                                <label className="label-custom">Pilih Peminjam</label>
                                <select 
                                    className="select-custom" 
                                    required 
                                    value={formPinjam.id_user} 
                                    onChange={(e) => setFormPinjam({ ...formPinjam, id_user: e.target.value })}
                                >
                                    <option value="">-- Pilih User --</option>
                                    {users.map(u => <option key={u.id_user} value={u.id_user}>{u.username} {u.kelas ? `(${u.kelas})` : ''}</option>)}
                                </select>
                            </div>
                            
                            <div className="form-group" style={{ flex: '1 1 40%' }}>
                                <label className="label-custom">Pilih Barang/Alat</label>
                                <select 
                                    className="select-custom" 
                                    required 
                                    value={formPinjam.id_alat} 
                                    onChange={(e) => setFormPinjam({ ...formPinjam, id_alat: e.target.value })}
                                >
                                    <option value="">-- Pilih Alat --</option>
                                    {alat.map(a => <option key={a.id_alat} value={a.id_alat}>{a.nama_alat} {a.merk ? `[${a.merk}]` : ''} - (Tersedia: {a.stok})</option>)}
                                </select>
                            </div>

                            <div className="form-group" style={{ flex: '1 1 15%' }}>
                                <label className="label-custom">Jumlah Pinjam</label>
                                <input 
                                    type="number" 
                                    min="1" 
                                    className="input-custom" 
                                    required 
                                    value={formPinjam.jumlah} 
                                    onChange={(e) => setFormPinjam({ ...formPinjam, jumlah: e.target.value })} 
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '10px', marginTop: '20px', width: '100%' }}>
                                <button type="submit" className={isEdit ? "btn btn-warning" : "btn btn-primary"}>
                                    {isEdit ? 'Simpan Perubahan' : 'Simpan Transaksi Peminjaman'}
                                </button>
                                <button type="button" onClick={() => { setActiveTab('daftar'); resetForm(); }} className="btn btn-secondary">
                                    Batal
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {activeTab === 'daftar' && (
                    <div className="table-container">
                        <table className="table-custom">
                            <thead>
                                <tr>
                                    <th>Peminjam</th>
                                    <th>Alat / Barang</th>
                                    <th>Jumlah</th>
                                    <th>Tanggal Pinjam</th>
                                    <th>Status Transaksi</th>
                                    <th style={{ textAlign: 'right' }}>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {peminjaman.filter(item => item.status !== 'Dikembalikan').length > 0 ? (
                                    peminjaman.filter(item => item.status !== 'Dikembalikan').map((item) => {
                                        let statusClass = 'badge-secondary';
                                        if (item.status === 'Menunggu Persetujuan') statusClass = 'badge-warning';
                                        else if (item.status === 'Ditolak') statusClass = 'badge-danger';
                                        else if (item.status === 'Dipinjam') statusClass = 'badge-info';

                                        return (
                                            <tr key={item.id_peminjaman}>
                                                <td style={{ fontWeight: '600' }}>{item.username}</td>
                                                <td>{item.nama_alat}</td>
                                                <td style={{ fontWeight: '700' }}>{item.jumlah} pcs</td>
                                                <td>{formatTanggal(item.tanggal_pinjam)}</td>
                                                <td>
                                                    <span className={`badge ${statusClass}`}>
                                                        {item.status || 'Dipinjam'}
                                                    </span>
                                                </td>
                                                <td style={{ textAlign: 'right' }}>
                                                    {(user.role === 'Petugas' || user.role === 'Admin') && (
                                                        <>
                                                            <button onClick={() => handleEdit(item)} className="btn-link-edit">Edit</button>
                                                            <button onClick={() => handleDelete(item.id_peminjaman)} className="btn-link-delete">Hapus</button>
                                                        </>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="6" style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                                            Belum ada data transaksi peminjaman aktif...
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>
        </div>
    );
};

export default ManagePeminjaman;