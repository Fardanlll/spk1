import React from 'react';

const Sidebar = ({ user, navigate }) => {
    const path = window.location.pathname;

    const handleLogout = () => {
        if (window.confirm("Apakah Anda yakin ingin keluar dari sistem?")) {
            localStorage.clear();
            sessionStorage.clear();
            navigate('/');
        }
    };

    return (
        <aside className="app-sidebar">
            <div className="sidebar-brand">
                <div className="brand-logo">F</div>
                <div className="brand-info">
                    <h2 className="brand-name">fardan app,ehe</h2>
                    <span className="brand-tagline">Sistem Sarana & Prasarana</span>
                </div>
            </div>

            <div className="sidebar-user">
                <div className="user-avatar">
                    {user.username ? user.username.substring(0, 2).toUpperCase() : 'US'}
                </div>
                <div className="user-info">
                    <p className="user-name">{user.username}</p>
                    <span className="user-role-badge">{user.role}</span>
                </div>
            </div>

            <nav className="sidebar-nav">
                {user.role === 'Admin' && (
                    <>
                        <button 
                            onClick={() => navigate('/dashboard')} 
                            className={`nav-item ${path === '/dashboard' ? 'active' : ''}`}
                        >
                            <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                                <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                                <line x1="12" y1="22.08" x2="12" y2="12" />
                            </svg>
                            <span>Kelola Alat</span>
                        </button>
                        <button 
                            onClick={() => navigate('/manage-users')} 
                            className={`nav-item ${path === '/manage-users' ? 'active' : ''}`}
                        >
                            <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                <circle cx="9" cy="7" r="4" />
                                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                            </svg>
                            <span>Kelola User</span>
                        </button>
                        <button 
                            onClick={() => navigate('/manage-kategori')} 
                            className={`nav-item ${path === '/manage-kategori' ? 'active' : ''}`}
                        >
                            <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                            </svg>
                            <span>Kelola Kategori</span>
                        </button>
                        <button 
                            onClick={() => navigate('/manage-peminjaman')} 
                            className={`nav-item ${path === '/manage-peminjaman' ? 'active' : ''}`}
                        >
                            <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                                <line x1="16" y1="13" x2="8" y2="13" />
                                <line x1="16" y1="17" x2="8" y2="17" />
                                <polyline points="10 9 9 9 8 9" />
                            </svg>
                            <span>Data Peminjaman</span>
                        </button>
                        <button 
                            onClick={() => navigate('/manage-logs')} 
                            className={`nav-item ${path === '/manage-logs' ? 'active' : ''}`}
                        >
                            <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10" />
                                <polyline points="12 6 12 12 16 14" />
                            </svg>
                            <span>Log Aktivitas</span>
                        </button>
                    </>
                )}

                {user.role === 'Petugas' && (
                    <>
                        <button 
                            onClick={() => navigate('/manage-pengembalian')} 
                            className={`nav-item ${path === '/manage-pengembalian' ? 'active' : ''}`}
                        >
                            <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
                            </svg>
                            <span>Data Pengembalian</span>
                        </button>
                        <button 
                            onClick={() => navigate('/manage-laporan')} 
                            className={`nav-item ${path === '/manage-laporan' ? 'active' : ''}`}
                        >
                            <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="6 9 6 2 18 2 18 9" />
                                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                                <rect x="6" y="14" width="12" height="8" />
                            </svg>
                            <span>Cetak Laporan</span>
                        </button>
                    </>
                )}

                {user.role === 'Peminjam' && (
                    <button 
                        className="nav-item active"
                        style={{ cursor: 'default' }}
                    >
                        <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="3" width="7" height="7" />
                            <rect x="14" y="3" width="7" height="7" />
                            <rect x="14" y="14" width="7" height="7" />
                            <rect x="3" y="14" width="7" height="7" />
                        </svg>
                        <span>Dashboard Peminjam</span>
                    </button>
                )}
            </nav>

            <button onClick={handleLogout} className="sidebar-logout-btn">
                <svg className="logout-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                <span>Keluar</span>
            </button>
        </aside>
    );
};

export default Sidebar;
