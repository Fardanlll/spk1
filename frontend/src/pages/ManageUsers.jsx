import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../components/Sidebar';

const ManageUsers = () => {
    const [user, setUser] = useState(null);
    const [users, setUsers] = useState([]);
    
    const [activeTab, setActiveTab] = useState('daftar'); 
    const [isEdit, setIsEdit] = useState(false);
    const [editId, setEditId] = useState(null);
    
    const [formUser, setFormUser] = useState({ 
        username: '', password: '', role: 'Peminjam', no_hp: '', kelas: '', jenis_kelamin: 'Laki-laki', status_user: 'Aktif' 
    });

    const [searchUser, setSearchUser] = useState('');
    const navigate = useNavigate();

    const daftarKelas = [
        "X RPL ", "X TKJ ",  "X AKL", "X MPLB", "X DKV",
        "XI RPL ", "XI TKJ ", "XI AKL", "XI MPLB",
        "XII RPL ", "XII TKJ ", "XII AKL", "XII MPLB",
        "Guru", "Staff"
    ];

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
            fetchUsers();
        }
    }, [navigate]);

    const fetchUsers = async () => {
        try {
            const res = await axios.get('http://localhost:5000/users');
            setUsers(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEdit) {
                await axios.put(`http://localhost:5000/users/${editId}`, formUser);
                alert("User berhasil diperbarui!");
            } else {
                await axios.post('http://localhost:5000/users', formUser);
                alert("User berhasil ditambah!");
            }
            resetForm();
            fetchUsers();
            setActiveTab('daftar'); 
        } catch (err) {
            alert("Gagal memproses data user!");
        }
    };

    const handleEdit = (u) => {
        setIsEdit(true);
        setEditId(u.id_user);
        setFormUser({ 
            username: u.username, 
            password: '', 
            role: u.role, 
            no_hp: u.no_hp || '', 
            kelas: u.kelas || '',
            jenis_kelamin: u.jenis_kelamin || 'Laki-laki',
            status_user: u.status_user || 'Aktif'
        });
        setActiveTab('tambah'); 
    };

    const handleDelete = async (id) => {
        if (window.confirm("Apakah Anda yakin ingin menghapus akun user ini secara permanen?")) {
            try {
                await axios.delete(`http://localhost:5000/users/${id}`);
                fetchUsers();
            } catch (err) {
                alert("Gagal menghapus user!");
            }
        }
    };

    const resetForm = () => {
        setIsEdit(false);
        setEditId(null);
        setFormUser({ username: '', password: '', role: 'Peminjam', no_hp: '', kelas: '', jenis_kelamin: 'Laki-laki', status_user: 'Aktif' });
    };

    const filteredUsers = users.filter((u) => {
        const matchesUsername = u.username?.toLowerCase().includes(searchUser.toLowerCase());
        const matchesKelas = u.kelas?.toLowerCase().includes(searchUser.toLowerCase());
        return matchesUsername || matchesKelas;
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
                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                <circle cx="9" cy="7" r="4" />
                                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                            </svg>
                            Kelola Pengguna Aplikasi
                        </h1>
                        <p className="page-subtitle">Manajemen data hak akses user (Admin, Petugas, Peminjam).</p>
                    </div>
                </div>

                <div className="tabs-container">
                    <button 
                        onClick={() => { setActiveTab('daftar'); resetForm(); }} 
                        className={`btn-tab ${activeTab === 'daftar' ? 'active' : ''}`}
                    >
                        📋 Daftar User
                    </button>
                    <button 
                        onClick={() => setActiveTab('tambah')} 
                        className={`btn-tab ${activeTab === 'tambah' ? 'active' : ''}`}
                    >
                        {isEdit ? '📝 Edit Informasi Akun' : '➕ Registrasi User Baru'}
                    </button>
                </div>

                {activeTab === 'tambah' && (
                    <div className="card">
                        <h3 className="card-title">{isEdit ? 'Update Informasi User' : 'Tambah User Baru'}</h3>
                        <form onSubmit={handleSubmit} className="form-style" autoComplete="off">
                            <div className="form-group" style={{ flex: '1 1 45%' }}>
                                <label className="label-custom">Username</label>
                                <input 
                                    type="text" 
                                    placeholder="Masukkan username unik" 
                                    className="input-custom" 
                                    required 
                                    value={formUser.username} 
                                    onChange={(e) => setFormUser({...formUser, username: e.target.value})} 
                                    autoComplete="new-password"
                                />
                            </div>
                            <div className="form-group" style={{ flex: '1 1 45%' }}>
                                <label className="label-custom">Password</label>
                                <input 
                                    type="password" 
                                    placeholder={isEdit ? "Kosongkan jika tidak diganti" : "Masukkan password akun"} 
                                    className="input-custom" 
                                    required={!isEdit} 
                                    value={formUser.password} 
                                    onChange={(e) => setFormUser({...formUser, password: e.target.value})} 
                                    autoComplete="new-password"
                                />
                            </div>
                            <div className="form-group" style={{ flex: '1 1 45%' }}>
                                <label className="label-custom">Nomor Telepon (WhatsApp)</label>
                                <input 
                                    type="text" 
                                    placeholder="Contoh: 0812XXXXXXXX" 
                                    className="input-custom" 
                                    value={formUser.no_hp} 
                                    onChange={(e) => setFormUser({...formUser, no_hp: e.target.value})}
                                />
                            </div>
                            <div className="form-group" style={{ flex: '1 1 45%' }}>
                                <label className="label-custom">Kelas / Jabatan</label>
                                <select 
                                    className="select-custom" 
                                    required 
                                    value={formUser.kelas} 
                                    onChange={(e) => setFormUser({...formUser, kelas: e.target.value})}
                                >
                                    <option value="">-- Pilih Kelas --</option>
                                    {daftarKelas.map((k, idx) => <option key={idx} value={k}>{k}</option>)}
                                </select>
                            </div>
                            <div className="form-group" style={{ flex: '1 1 30%' }}>
                                <label className="label-custom">Jenis Kelamin</label>
                                <select 
                                    className="select-custom" 
                                    required 
                                    value={formUser.jenis_kelamin} 
                                    onChange={(e) => setFormUser({...formUser, jenis_kelamin: e.target.value})}
                                >
                                    <option value="Laki-laki">Laki-laki</option>
                                    <option value="Perempuan">Perempuan</option>
                                </select>
                            </div>
                            <div className="form-group" style={{ flex: '1 1 30%' }}>
                                <label className="label-custom">Status Akun</label>
                                <select 
                                    className="select-custom" 
                                    required 
                                    value={formUser.status_user} 
                                    onChange={(e) => setFormUser({...formUser, status_user: e.target.value})}
                                >
                                    <option value="Aktif">Aktif</option>
                                    <option value="Nonaktif">Nonaktif</option>
                                </select>
                            </div>
                            <div className="form-group" style={{ flex: '1 1 30%' }}>
                                <label className="label-custom">Role Access</label>
                                <select 
                                    className="select-custom" 
                                    required 
                                    value={formUser.role} 
                                    onChange={(e) => setFormUser({...formUser, role: e.target.value})}
                                >
                                    <option value="Admin">Admin</option>
                                    <option value="Petugas">Petugas</option>
                                    <option value="Peminjam">Peminjam (Siswa/Guru)</option>
                                </select>
                            </div>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '20px', width: '100%' }}>
                                <button type="submit" className={isEdit ? "btn btn-warning" : "btn btn-primary"}>
                                    {isEdit ? 'Update User' : 'Simpan User Baru'}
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
                                placeholder="🔍 Cari berdasarkan username atau kelas..." 
                                value={searchUser}
                                onChange={(e) => setSearchUser(e.target.value)}
                                className="search-input"
                            />
                        </div>

                        <div className="table-container">
                            <table className="table-custom">
                                <thead>
                                    <tr>
                                        <th>Username</th>
                                        <th>Kelas</th>
                                        <th>Gender</th>
                                        <th>No HP</th>
                                        <th>Role</th>
                                        <th>Status</th>
                                        <th style={{ textAlign: 'right' }}>Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredUsers.length > 0 ? (
                                        filteredUsers.map((u) => (
                                            <tr key={u.id_user}>
                                                <td style={{ fontWeight: '600' }}>{u.username}</td>
                                                <td>{u.kelas || '-'}</td>
                                                <td>{u.jenis_kelamin || 'Laki-laki'}</td>
                                                <td>{u.no_hp || '-'}</td>
                                                <td>
                                                    <span className={`badge ${
                                                        u.role === 'Admin' ? 'badge-danger' : u.role === 'Petugas' ? 'badge-warning' : 'badge-info'
                                                    }`}>
                                                        {u.role}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className={`badge ${
                                                        u.status_user === 'Aktif' ? 'badge-success' : 'badge-danger'
                                                    }`}>
                                                        {u.status_user || 'Aktif'}
                                                    </span>
                                                </td>
                                                <td style={{ textAlign: 'right' }}>
                                                    <button onClick={() => handleEdit(u)} className="btn-link-edit">Edit</button>
                                                    <button onClick={() => handleDelete(u.id_user)} className="btn-link-delete">Hapus</button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="7" style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                                                Tidak ada user yang cocok dengan kata kunci pencarian...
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

export default ManageUsers;