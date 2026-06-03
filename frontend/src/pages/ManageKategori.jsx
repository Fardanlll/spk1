import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../components/Sidebar';

const ManageKategori = () => {
    const [user, setUser] = useState(null);
    const [kategori, setKategori] = useState([]);
    
    const [activeTab, setActiveTab] = useState('daftar');
    const [isEdit, setIsEdit] = useState(false);
    const [editId, setEditId] = useState(null);
    
    const [formKategori, setFormKategori] = useState({ kode_kategori: '', nama_kategori: '', deskripsi_kategori: '' });
    const [searchKategori, setSearchKategori] = useState('');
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
            fetchKategori();
        }
    }, [navigate]);

    const fetchKategori = async () => {
        try {
            const res = await axios.get('http://localhost:5000/kategori');
            setKategori(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEdit) {
                await axios.put(`http://localhost:5000/kategori/${editId}`, formKategori);
                alert("Kategori berhasil diperbarui!");
            } else {
                await axios.post('http://localhost:5000/kategori', formKategori);
                alert("Kategori berhasil ditambah!");
            }
            resetForm();
            fetchKategori();
            setActiveTab('daftar');
        } catch (err) {
            alert("Gagal memproses kategori!");
        }
    };

    const handleEdit = (cat) => {
        setIsEdit(true);
        setEditId(cat.id_kategori);
        setFormKategori({
            kode_kategori: cat.kode_kategori || '',
            nama_kategori: cat.nama_kategori,
            deskripsi_kategori: cat.deskripsi_kategori || ''
        });
        setActiveTab('tambah');
    };

    const handleDelete = async (id) => {
        if (window.confirm("Apakah Anda yakin ingin menghapus kategori ini? Semua barang dengan kategori ini akan disesuaikan.")) {
            try {
                await axios.delete(`http://localhost:5000/kategori/${id}`);
                fetchKategori();
            } catch (err) {
                alert("Gagal menghapus kategori!");
            }
        }
    };

    const resetForm = () => {
        setIsEdit(false);
        setEditId(null);
        setFormKategori({ kode_kategori: '', nama_kategori: '', deskripsi_kategori: '' });
    };

    const filteredKategori = kategori.filter((cat) => {
        const matchesNama = cat.nama_kategori?.toLowerCase().includes(searchKategori.toLowerCase());
        const matchesKode = cat.kode_kategori?.toLowerCase().includes(searchKategori.toLowerCase());
        return matchesNama || matchesKode;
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
                                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                            </svg>
                            Kelola Kategori Alat
                        </h1>
                        <p className="page-subtitle">Pengelompokan barang inventaris sarana dan prasarana.</p>
                    </div>
                </div>

                <div className="tabs-container">
                    <button 
                        onClick={() => { setActiveTab('daftar'); resetForm(); }} 
                        className={`btn-tab ${activeTab === 'daftar' ? 'active' : ''}`}
                    >
                        📋 Daftar Kategori
                    </button>
                    <button 
                        onClick={() => setActiveTab('tambah')} 
                        className={`btn-tab ${activeTab === 'tambah' ? 'active' : ''}`}
                    >
                        {isEdit ? '📝 Edit Kategori' : '➕ Tambah Kategori Baru'}
                    </button>
                </div>

                {activeTab === 'tambah' && (
                    <div className="card">
                        <h3 className="card-title">{isEdit ? 'Update Kategori' : 'Kategori Baru'}</h3>
                        <form onSubmit={handleSubmit} className="form-style">
                            <div className="form-group" style={{ flex: '1 1 30%' }}>
                                <label className="label-custom">Kode Kategori</label>
                                <input 
                                    type="text" 
                                    placeholder="Misal: ELEK, COMP, MUBI" 
                                    className="input-custom" 
                                    required 
                                    value={formKategori.kode_kategori} 
                                    onChange={(e) => setFormKategori({...formKategori, kode_kategori: e.target.value.toUpperCase()})}
                                />
                            </div>
                            <div className="form-group" style={{ flex: '1 1 65%' }}>
                                <label className="label-custom">Nama Kategori</label>
                                <input 
                                    type="text" 
                                    placeholder="Misal: Elektronik, Komputer" 
                                    className="input-custom" 
                                    required 
                                    value={formKategori.nama_kategori} 
                                    onChange={(e) => setFormKategori({...formKategori, nama_kategori: e.target.value})}
                                />
                            </div>
                            <div className="form-group" style={{ flex: '1 1 100%' }}>
                                <label className="label-custom">Deskripsi Kategori</label>
                                <textarea 
                                    placeholder="Keterangan singkat kategori..." 
                                    className="input-custom" 
                                    style={{ height: '80px', resize: 'none' }}
                                    value={formKategori.deskripsi_kategori} 
                                    onChange={(e) => setFormKategori({...formKategori, deskripsi_kategori: e.target.value})}
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '20px', width: '100%' }}>
                                <button type="submit" className={isEdit ? "btn btn-warning" : "btn btn-primary"}>
                                    {isEdit ? 'Update' : 'Simpan Kategori'}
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
                                placeholder="🔍 Cari berdasarkan nama atau kode..." 
                                value={searchKategori}
                                onChange={(e) => setSearchKategori(e.target.value)}
                                className="search-input"
                            />
                        </div>

                        <div className="table-container">
                            <table className="table-custom">
                                <thead>
                                    <tr>
                                        <th>Kode Kategori</th>
                                        <th>Nama Kategori</th>
                                        <th>Deskripsi Keterangan</th>
                                        <th style={{ textAlign: 'right' }}>Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredKategori.length > 0 ? (
                                        filteredKategori.map((cat) => (
                                            <tr key={cat.id_kategori}>
                                                <td style={{ fontWeight: '700', color: 'var(--primary)' }}>
                                                    {cat.kode_kategori || 'UMUM'}
                                                </td>
                                                <td style={{ fontWeight: '600' }}>{cat.nama_kategori}</td>
                                                <td>{cat.deskripsi_kategori || '-'}</td>
                                                <td style={{ textAlign: 'right' }}>
                                                    <button onClick={() => handleEdit(cat)} className="btn-link-edit">Edit</button>
                                                    <button onClick={() => handleDelete(cat.id_kategori)} className="btn-link-delete">Hapus</button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="4" style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                                                Tidak ada kategori yang ditemukan...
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

export default ManageKategori;