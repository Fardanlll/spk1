import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../components/Sidebar';

const Dashboard = () => {
    const [user, setUser] = useState(null);
    const [alat, setAlat] = useState([]);
    const [kategori, setKategori] = useState([]);
    
    const [activeTab, setActiveTab] = useState('daftar'); 
    const [isEdit, setIsEdit] = useState(false);
    const [editId, setEditId] = useState(null);
    
    const [formAlat, setFormAlat] = useState({ 
        nama_alat: '', merk: '', stok: '', id_kategori: '', kondisi: 'Baik', lokasi: '', deskripsi: '-' 
    });

    const [searchTerm, setSearchTerm] = useState('');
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
            const [resAlat, resKategori] = await Promise.all([
                axios.get('http://localhost:5000/alat'),
                axios.get('http://localhost:5000/kategori')
            ]);
            setAlat(resAlat.data);
            setKategori(resKategori.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEdit) {
                await axios.put(`http://localhost:5000/alat/${editId}`, formAlat);
                alert("Data Alat Berhasil Diperbarui!");
            } else {
                await axios.post('http://localhost:5000/alat', formAlat);
                alert("Alat Baru Berhasil Ditambahkan!");
            }
            resetForm();
            fetchInitialData();
            setActiveTab('daftar'); 
        } catch (err) {
            alert("Gagal memproses data alat!");
        }
    };

    const handleEdit = (item) => {
        setIsEdit(true);
        setEditId(item.id_alat);
        setFormAlat({
            nama_alat: item.nama_alat,
            merk: item.merk || '',
            stok: item.stok,
            id_kategori: item.id_kategori,
            kondisi: item.kondisi || 'Baik',
            lokasi: item.lokasi || '',
            deskripsi: item.deskripsi || '-'
        });
        setActiveTab('tambah'); 
    };

    const handleDelete = async (id) => {
        if (window.confirm("Apakah Anda yakin ingin menghapus alat ini dari database?")) {
            try {
                await axios.delete(`http://localhost:5000/alat/${id}`);
                fetchInitialData();
            } catch (err) {
                alert("Gagal menghapus!");
            }
        }
    };

    const resetForm = () => {
        setIsEdit(false);
        setEditId(null);
        setFormAlat({ nama_alat: '', merk: '', stok: '', id_kategori: '', kondisi: 'Baik', lokasi: '', deskripsi: '-' });
    };

    const filteredAlat = alat.filter((item) => {
        const matchesNama = item.nama_alat?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesMerk = item.merk?.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesNama || matchesMerk;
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
                                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                                <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                                <line x1="12" y1="22.08" x2="12" y2="12" />
                            </svg>
                            Kelola Sarana & Prasarana
                        </h1>
                        <p className="page-subtitle">Sistem pendataan inventaris dan alat operasional sekolah.</p>
                    </div>
                </div>

                <div className="tabs-container">
                    <button 
                        onClick={() => { setActiveTab('daftar'); resetForm(); }} 
                        className={`btn-tab ${activeTab === 'daftar' ? 'active' : ''}`}
                    >
                        📋 Daftar Alat
                    </button>
                    <button 
                        onClick={() => setActiveTab('tambah')} 
                        className={`btn-tab ${activeTab === 'tambah' ? 'active' : ''}`}
                    >
                        {isEdit ? '📝 Edit Data Alat' : '➕ Tambah Alat Baru'}
                    </button>
                </div>

                {activeTab === 'tambah' && (
                    <div className="card">
                        <h3 className="card-title">{isEdit ? 'Update Informasi Alat' : 'Tambah Alat Baru'}</h3>
                        <form onSubmit={handleSubmit} className="form-style">
                            <div className="form-group" style={{ flex: '1 1 45%' }}>
                                <label className="label-custom">Nama Alat</label>
                                <input 
                                    type="text" 
                                    className="input-custom" 
                                    placeholder="Masukkan nama barang"
                                    required 
                                    value={formAlat.nama_alat} 
                                    onChange={(e) => setFormAlat({...formAlat, nama_alat: e.target.value})}
                                />
                            </div>
                            <div className="form-group" style={{ flex: '1 1 45%' }}>
                                <label className="label-custom">Merk Alat</label>
                                <input 
                                    type="text" 
                                    placeholder="Contoh: Epson, Canon, Sony" 
                                    className="input-custom" 
                                    value={formAlat.merk} 
                                    onChange={(e) => setFormAlat({...formAlat, merk: e.target.value})}
                                />
                            </div>
                            <div className="form-group" style={{ flex: '1 1 20%' }}>
                                <label className="label-custom">Stok Barang</label>
                                <input 
                                    type="number" 
                                    className="input-custom" 
                                    min="0"
                                    required 
                                    value={formAlat.stok} 
                                    onChange={(e) => setFormAlat({...formAlat, stok: e.target.value})}
                                />
                            </div>
                            <div className="form-group" style={{ flex: '1 1 25%' }}>
                                <label className="label-custom">Kategori</label>
                                <select 
                                    className="select-custom" 
                                    required 
                                    value={formAlat.id_kategori} 
                                    onChange={(e) => setFormAlat({...formAlat, id_kategori: e.target.value})}
                                >
                                    <option value="">Pilih Kategori</option>
                                    {kategori.map(cat => (<option key={cat.id_kategori} value={cat.id_kategori}>{cat.nama_kategori}</option>))}
                                </select>
                            </div>
                            <div className="form-group" style={{ flex: '1 1 25%' }}>
                                <label className="label-custom">Kondisi Alat</label>
                                <select 
                                    className="select-custom" 
                                    required 
                                    value={formAlat.kondisi} 
                                    onChange={(e) => setFormAlat({...formAlat, kondisi: e.target.value})}
                                >
                                    <option value="Baik">Baik (Operasional)</option>
                                    <option value="Buruk">Buruk (Butuh Servis)</option>
                                    <option value="Rusak">Rusak Total</option>
                                </select>
                            </div>
                            <div className="form-group" style={{ flex: '1 1 25%' }}>
                                <label className="label-custom">Lokasi Penyimpanan</label>
                                <input 
                                    type="text" 
                                    placeholder="Contoh: Lab RPL, Lemari A" 
                                    className="input-custom" 
                                    value={formAlat.lokasi} 
                                    onChange={(e) => setFormAlat({...formAlat, lokasi: e.target.value})}
                                />
                            </div>
                            <div className="form-group" style={{ flex: '1 1 100%' }}>
                                <label className="label-custom">Deskripsi Singkat</label>
                                <textarea 
                                    className="input-custom" 
                                    placeholder="Tambahkan catatan tambahan..."
                                    style={{ height: '80px', resize: 'none' }}
                                    value={formAlat.deskripsi} 
                                    onChange={(e) => setFormAlat({...formAlat, deskripsi: e.target.value})}
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '20px', width: '100%' }}>
                                <button type="submit" className={isEdit ? "btn btn-warning" : "btn btn-primary"}>
                                    {isEdit ? 'Update Informasi Alat' : 'Simpan Barang Baru'}
                                </button>
                                <button type="button" onClick={() => { setActiveTab('daftar'); resetForm(); }} className="btn btn-secondary">
                                    Batal
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {activeTab === 'daftar' && (
                    <>
                        <div className="search-box-container">
                            <input 
                                type="text" 
                                placeholder="🔍 Cari berdasarkan nama alat atau merk..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="search-input"
                            />
                        </div>

                        <div className="table-container">
                            <table className="table-custom">
                                <thead>
                                    <tr>
                                        <th>Nama Alat</th>
                                        <th>Merk</th>
                                        <th>Stok</th>
                                        <th>Kategori</th>
                                        <th>Kondisi</th>
                                        <th>Lokasi</th>
                                        <th style={{ textAlign: 'right' }}>Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredAlat.length > 0 ? (
                                        filteredAlat.map((item) => (
                                            <tr key={item.id_alat}>
                                                <td style={{ fontWeight: '600' }}>{item.nama_alat}</td>
                                                <td>{item.merk || '-'}</td>
                                                <td style={{ fontWeight: '700' }}>{item.stok} pcs</td>
                                                <td>
                                                    <span className="badge badge-secondary">
                                                        {item.nama_kategori || 'Umum'}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className={`badge ${
                                                        item.kondisi === 'Baik' ? 'badge-success' : item.kondisi === 'Buruk' ? 'badge-warning' : 'badge-danger'
                                                    }`}>
                                                        {item.kondisi || 'Baik'}
                                                    </span>
                                                </td>
                                                <td>{item.lokasi || '-'}</td>
                                                <td style={{ textAlign: 'right' }}>
                                                    <button onClick={() => handleEdit(item)} className="btn-link-edit">Edit</button>
                                                    <button onClick={() => handleDelete(item.id_alat)} className="btn-link-delete">Hapus</button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="7" style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                                                Tidak ada data alat yang cocok dengan kriteria pencarian...
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </main>
        </div>
    );
};

export default Dashboard;