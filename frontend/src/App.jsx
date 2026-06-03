import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ManageUsers from './pages/ManageUsers'; // Impor halaman yang baru dibuat
import ManageKategori from './pages/ManageKategori';
import ManagePeminjaman from './pages/ManagePeminjaman';
import ManagePengembalian from './pages/ManagePengembalian';
import ManageLogs from './pages/ManageLogs';
import ManageLaporan from './pages/ManageLaporan';
import PeminjamDashboard from './pages/PeminjamDashboard';

function App() {
  return (
    <Router>
      <Routes>
        {/* Route untuk Halaman Login */}
        <Route path="/" element={<Login />} />
        
        {/* Route untuk Dashboard Utama (Kelola Alat) */}
        <Route path="/dashboard" element={<Dashboard />} />
        
        {/* Route untuk Kelola User (Hanya Admin) */}
        {/* Sesuai instruksi UKK untuk fitur CRUD User */}
        <Route path="/manage-users" element={<ManageUsers />} />
        <Route path="/manage-kategori" element={<ManageKategori />} />
        <Route path="/manage-peminjaman" element={<ManagePeminjaman/>}/>
        <Route path="/manage-pengembalian" element={<ManagePengembalian/>}/>
        <Route path="/manage-logs" element={<ManageLogs/>}/>
        <Route path="/manage-laporan" element={<ManageLaporan/>}/>
        <Route path="/peminjam-dashboard" element={<PeminjamDashboard/>}/>
        
        {/* Kamu bisa menambahkan route lain di sini nanti, seperti /peminjaman */}
      </Routes>
    </Router>
  );
}

export default App;