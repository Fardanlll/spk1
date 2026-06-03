const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// --- MIDDLEWARE & HELPER LOG AKTIVITAS ---
app.use((req, res, next) => {
    req.operatorId = req.headers['x-user-id'] ? parseInt(req.headers['x-user-id']) : null;
    req.operatorUsername = req.headers['x-user-username'] || 'Sistem';
    next();
});

// --- KONEKSI DATABASE ---
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'pardan_peminjaman' // Sesuaikan dengan nama database lo Dan
});

db.connect((err) => {
    if (err) {
        console.error('Database gagal terkoneksi:', err);
    } else {
        console.log('Database MySQL Berhasil Terhubung!');
        
        // Buat tabel log_aktivitas secara otomatis jika belum ada (UKK Standard)
        const createLogTable = `
        CREATE TABLE IF NOT EXISTS log_aktivitas (
            id_log INT AUTO_INCREMENT PRIMARY KEY,
            id_user INT NULL,
            username VARCHAR(100) NULL,
            aksi VARCHAR(100) NOT NULL,
            keterangan TEXT NOT NULL,
            tanggal TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            CONSTRAINT fk_log_user FOREIGN KEY (id_user) REFERENCES users (id_user) ON DELETE SET NULL ON UPDATE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `;
        db.query(createLogTable, (tableErr) => {
            if (tableErr) console.error("Gagal inisialisasi tabel log_aktivitas:", tableErr);
            else console.log("Tabel log_aktivitas siap digunakan!");
        });
    }
});

const tulisLog = (id_user, username, aksi, keterangan) => {
    const sql = "INSERT INTO log_aktivitas (id_user, username, aksi, keterangan) VALUES (?, ?, ?, ?)";
    db.query(sql, [id_user || null, username || 'Sistem', aksi, keterangan], (err) => {
        if (err) console.error("Gagal mencatat log aktivitas:", err);
    });
};

// ==========================================
// 1. ROUTE AUTH / LOGIN
// ==========================================
const handleLoginRequest = (req, res) => {
    const { username, password } = req.body;
    const sql = "SELECT * FROM users WHERE username = ? AND password = ?";
    db.query(sql, [username, password], (err, result) => {
        if (err) return res.status(500).json(err);
        if (result.length > 0) {
            tulisLog(result[0].id_user, result[0].username, 'LOGIN', 'Berhasil masuk ke aplikasi');
            res.json({ message: "Login Berhasil", user: result[0] });
        } else {
            res.status(401).json({ message: "Username atau Password Salah" });
        }
    });
};

app.post('/login', handleLoginRequest);
app.post('/users/login', handleLoginRequest);


// ==========================================
// 2. ROUTE MANAJEMEN USERS (KELOLA USER)
// ==========================================
app.get('/users', (req, res) => {
    const sql = "SELECT * FROM users";
    db.query(sql, (err, result) => {
        if (err) return res.status(500).json(err);
        res.json(result);
    });
});

app.post('/users', (req, res) => {
    const { username, password, role, no_hp, kelas, jenis_kelamin, status_user } = req.body;
    const sql = "INSERT INTO users (username, password, role, no_hp, kelas, jenis_kelamin, status_user) VALUES (?, ?, ?, ?, ?, ?, ?)";
    db.query(sql, [username, password, role, no_hp, kelas, jenis_kelamin, status_user], (err, result) => {
        if (err) return res.status(500).json(err);
        tulisLog(req.operatorId, req.operatorUsername, 'TAMBAH_USER', `Menambahkan user baru: ${username} (Role: ${role})`);
        res.json({ message: "User Berhasil Ditambahkan!" });
    });
});

app.put('/users/:id', (req, res) => {
    const { id } = req.params;
    const { username, password, role, no_hp, kelas, jenis_kelamin, status_user } = req.body;
    
    // Logic jika password dikosongkan saat edit, maka pakai password lama
    let sql = "UPDATE users SET username=?, role=?, no_hp=?, kelas=?, jenis_kelamin=?, status_user=? WHERE id_user=?";
    let params = [username, role, no_hp, kelas, jenis_kelamin, status_user, id];

    if (password && password.trim() !== "") {
        sql = "UPDATE users SET username=?, password=?, role=?, no_hp=?, kelas=?, jenis_kelamin=?, status_user=? WHERE id_user=?";
        params = [username, password, role, no_hp, kelas, jenis_kelamin, status_user, id];
    }

    db.query(sql, params, (err, result) => {
        if (err) return res.status(500).json(err);
        tulisLog(req.operatorId, req.operatorUsername, 'EDIT_USER', `Memperbarui data user: ${username} (ID: ${id})`);
        res.json({ message: "User Berhasil Diperbarui!" });
    });
});

app.delete('/users/:id', (req, res) => {
    const { id } = req.params;
    const sql = "DELETE FROM users WHERE id_user = ?";
    db.query(sql, [id], (err, result) => {
        if (err) return res.status(500).json(err);
        tulisLog(req.operatorId, req.operatorUsername, 'HAPUS_USER', `Menghapus user dengan ID: ${id}`);
        res.json({ message: "User Berhasil Dihapus!" });
    });
});


// ==========================================
// 3. ROUTE MANAJEMEN KATEGORI
// ==========================================
app.get('/kategori', (req, res) => {
    const sql = "SELECT * FROM kategori";
    db.query(sql, (err, result) => {
        if (err) return res.status(500).json(err);
        res.json(result);
    });
});

app.post('/kategori', (req, res) => {
    const { kode_kategori, nama_kategori, deskripsi_kategori } = req.body;
    const sql = "INSERT INTO kategori (kode_kategori, nama_kategori, deskripsi_kategori) VALUES (?, ?, ?)";
    db.query(sql, [kode_kategori, nama_kategori, deskripsi_kategori], (err, result) => {
        if (err) return res.status(500).json(err);
        tulisLog(req.operatorId, req.operatorUsername, 'TAMBAH_KATEGORI', `Menambahkan kategori baru: ${nama_kategori} (${kode_kategori})`);
        res.json({ message: "Kategori Berhasil Ditambahkan!" });
    });
});

app.put('/kategori/:id', (req, res) => {
    const { id } = req.params;
    const { kode_kategori, nama_kategori, deskripsi_kategori } = req.body;
    const sql = "UPDATE kategori SET kode_kategori = ?, nama_kategori = ?, deskripsi_kategori = ? WHERE id_kategori = ?";
    db.query(sql, [kode_kategori, nama_kategori, deskripsi_kategori, id], (err, result) => {
        if (err) return res.status(500).json(err);
        tulisLog(req.operatorId, req.operatorUsername, 'EDIT_KATEGORI', `Memperbarui data kategori: ${nama_kategori} (ID: ${id})`);
        res.json({ message: "Kategori Berhasil Diperbarui!" });
    });
});

app.delete('/kategori/:id', (req, res) => {
    const { id } = req.params;
    const sql = "DELETE FROM kategori WHERE id_kategori = ?";
    db.query(sql, [id], (err, result) => {
        if (err) return res.status(500).json(err);
        tulisLog(req.operatorId, req.operatorUsername, 'HAPUS_KATEGORI', `Menghapus kategori dengan ID: ${id}`);
        res.json({ message: "Kategori Berhasil Dihapus!" });
    });
});


// ==========================================
// 4. ROUTE MANAJEMEN ALAT / BARANG
// ==========================================
// Pakai JOIN agar nama_kategori otomatis terbawa ke tabel frontend
app.get('/alat', (req, res) => {
    const sql = `
        SELECT alat.*, kategori.nama_kategori 
        FROM alat 
        LEFT JOIN kategori ON alat.id_kategori = kategori.id_kategori
    `;
    db.query(sql, (err, result) => {
        if (err) return res.status(500).json(err);
        res.json(result);
    });
});

app.post('/alat', (req, res) => {
    const { nama_alat, merk, stok, id_kategori, kondisi, lokasi, deskripsi } = req.body;
    const sql = "INSERT INTO alat (nama_alat, merk, stok, id_kategori, kondisi, lokasi, deskripsi) VALUES (?, ?, ?, ?, ?, ?, ?)";
    db.query(sql, [nama_alat, merk, stok, id_kategori, kondisi, lokasi, deskripsi], (err, result) => {
        if (err) return res.status(500).json(err);
        tulisLog(req.operatorId, req.operatorUsername, 'TAMBAH_ALAT', `Menambahkan alat baru: ${nama_alat} (Merk: ${merk}, Stok: ${stok})`);
        res.json({ message: "Alat Berhasil Ditambahkan!" });
    });
});

app.put('/alat/:id', (req, res) => {
    const { id } = req.params;
    const { nama_alat, merk, stok, id_kategori, kondisi, lokasi, deskripsi } = req.body;
    const sql = "UPDATE alat SET nama_alat=?, merk=?, stok=?, id_kategori=?, kondisi=?, lokasi=?, deskripsi=? WHERE id_alat=?";
    db.query(sql, [nama_alat, merk, stok, id_kategori, kondisi, lokasi, deskripsi, id], (err, result) => {
        if (err) return res.status(500).json(err);
        tulisLog(req.operatorId, req.operatorUsername, 'EDIT_ALAT', `Memperbarui data alat: ${nama_alat} (ID: ${id})`);
        res.json({ message: "Data Alat Berhasil Diperbarui!" });
    });
});

app.delete('/alat/:id', (req, res) => {
    const { id } = req.params;
    const sql = "DELETE FROM alat WHERE id_alat = ?";
    db.query(sql, [id], (err, result) => {
        if (err) return res.status(500).json(err);
        tulisLog(req.operatorId, req.operatorUsername, 'HAPUS_ALAT', `Menghapus alat dengan ID: ${id}`);
        res.json({ message: "Alat Berhasil Dihapus!" });
    });
});


// ==========================================
// 5. ROUTE TRANSAKSI PEMINJAMAN ALAT
// ==========================================
// Pakai JOIN ganda agar data text username & nama_alat terbaca di frontend
app.get('/peminjaman', (req, res) => {
    const sql = `
        SELECT peminjaman.*, users.username, alat.nama_alat 
        FROM peminjaman
        JOIN users ON peminjaman.id_user = users.id_user
        JOIN alat ON peminjaman.id_alat = alat.id_alat
        ORDER BY peminjaman.id_peminjaman DESC
    `;
    db.query(sql, (err, result) => {
        if (err) return res.status(500).json(err);
        res.json(result);
    });
});

app.post('/peminjaman', (req, res) => {
    const { id_user, id_alat, jumlah, status } = req.body;
    const tanggal_pinjam = new Date(); // Otomatis generate tanggal server saat ini
    const loanStatus = status || 'Dipinjam';
    
    // 1. Cek stok alat terlebih dahulu
    db.query("SELECT stok, nama_alat FROM alat WHERE id_alat = ?", [id_alat], (errAlat, resAlat) => {
        if (errAlat) return res.status(500).json(errAlat);
        if (resAlat.length === 0) return res.status(404).json({ message: "Alat tidak ditemukan!" });
        
        const currentStock = resAlat[0].stok;
        const namaAlat = resAlat[0].nama_alat;
        
        if (loanStatus === 'Dipinjam' && currentStock < jumlah) {
            return res.status(400).json({ message: `Stok alat tidak mencukupi! Stok saat ini: ${currentStock} pcs` });
        }
        
        // 2. Insert data peminjaman
        const sql = "INSERT INTO peminjaman (id_user, id_alat, jumlah, tanggal_pinjam, status) VALUES (?, ?, ?, ?, ?)";
        db.query(sql, [id_user, id_alat, jumlah, tanggal_pinjam, loanStatus], (errInsert, resultInsert) => {
            if (errInsert) return res.status(500).json(errInsert);
            
            // 3. Jika status langsung 'Dipinjam' (misal diinput Admin), kurangi stok barang
            if (loanStatus === 'Dipinjam') {
                db.query("UPDATE alat SET stok = stok - ? WHERE id_alat = ?", [jumlah, id_alat], (errUpdate) => {
                    if (errUpdate) console.error("Gagal mengurangi stok alat:", errUpdate);
                });
            }
            
            // Log log_aktivitas detail
            db.query("SELECT username FROM users WHERE id_user = ?", [id_user], (eUser, rUser) => {
                const usernamePeminjam = rUser[0]?.username || `ID ${id_user}`;
                tulisLog(req.operatorId, req.operatorUsername, 'PINJAM_ALAT', `Mencatat peminjaman alat: ${namaAlat} (${jumlah} pcs) oleh ${usernamePeminjam} dengan status ${loanStatus}`);
            });
            
            res.json({ message: "Peminjaman Berhasil Dicatat!" });
        });
    });
});

app.put('/peminjaman/:id', (req, res) => {
    const { id } = req.params;
    const { id_user, id_alat, jumlah, status } = req.body;
    const sql = "UPDATE peminjaman SET id_user = ?, id_alat = ?, jumlah = ?, status = ? WHERE id_peminjaman = ?";
    db.query(sql, [id_user, id_alat, jumlah, status, id], (err, result) => {
        if (err) return res.status(500).json(err);
        tulisLog(req.operatorId, req.operatorUsername, 'EDIT_PEMINJAMAN', `Memperbarui data transaksi peminjaman ID: ${id}`);
        res.json({ message: "Data Peminjaman Berhasil Diperbarui!" });
    });
});

app.delete('/peminjaman/:id', (req, res) => {
    const { id } = req.params;
    const sql = "DELETE FROM peminjaman WHERE id_peminjaman = ?";
    db.query(sql, [id], (err, result) => {
        if (err) return res.status(500).json(err);
        tulisLog(req.operatorId, req.operatorUsername, 'HAPUS_PEMINJAMAN', `Menghapus riwayat peminjaman dengan ID: ${id}`);
        res.json({ message: "Data Peminjaman Berhasil Dihapus!" });
    });
});

app.put('/peminjaman/kembali/:id', (req, res) => {
    const { id } = req.params;
    const userRole = req.headers['x-user-role'];
    
    // Validasi hanya Petugas atau Peminjam yang boleh memproses pengembalian
    if (userRole !== 'Petugas' && userRole !== 'Peminjam') {
        return res.status(403).json({ message: "Hanya Petugas atau Peminjam yang diperbolehkan memproses pengembalian alat!" });
    }
    
    // 1. Ambil detail data peminjaman
    db.query("SELECT * FROM peminjaman WHERE id_peminjaman = ?", [id], (errPinjam, resPinjam) => {
        if (errPinjam) return res.status(500).json(errPinjam);
        if (resPinjam.length === 0) return res.status(404).json({ message: "Data peminjaman tidak ditemukan!" });
        
        const record = resPinjam[0];
        if (record.status === 'Dikembalikan') {
            return res.status(400).json({ message: "Alat dari transaksi ini sudah dikembalikan sebelumnya!" });
        }
        
        const tanggal_kembali = new Date();
        
        // 2. Update status peminjaman jadi 'Dikembalikan'
        const sql = "UPDATE peminjaman SET tanggal_kembali = ?, status = 'Dikembalikan' WHERE id_peminjaman = ?";
        db.query(sql, [tanggal_kembali, id], (errUpdatePinjam) => {
            if (errUpdatePinjam) return res.status(500).json(errUpdatePinjam);
            
            // 3. Tambahkan stok barang kembali di tabel alat jika status sebelumnya adalah 'Dipinjam'
            if (record.status === 'Dipinjam') {
                db.query("UPDATE alat SET stok = stok + ? WHERE id_alat = ?", [record.jumlah, record.id_alat], (errUpdateAlat) => {
                    if (errUpdateAlat) return res.status(500).json(errUpdateAlat);
                });
            }
            
            // Log pengembalian detail
            db.query("SELECT nama_alat FROM alat WHERE id_alat = ?", [record.id_alat], (eAlat, rAlat) => {
                db.query("SELECT username FROM users WHERE id_user = ?", [record.id_user], (eUser, rUser) => {
                    const namaAlat = rAlat[0]?.nama_alat || `ID ${record.id_alat}`;
                    const usernamePeminjam = rUser[0]?.username || `ID ${record.id_user}`;
                    tulisLog(req.operatorId, req.operatorUsername, 'KEMBALI_ALAT', `Memproses pengembalian alat: ${namaAlat} yang dipinjam oleh ${usernamePeminjam}`);
                });
            });
            
            res.json({ message: "Barang Berhasil Dikembalikan!" });
        });
    });
});

app.put('/peminjaman/setujui/:id', (req, res) => {
    const { id } = req.params;
    const userRole = req.headers['x-user-role'];
    
    // Validasi hanya petugas yang boleh menyetujui peminjaman
    if (userRole !== 'Petugas') {
        return res.status(403).json({ message: "Hanya Petugas yang diperbolehkan menyetujui peminjaman!" });
    }
    
    // 1. Ambil info detail peminjaman
    db.query("SELECT * FROM peminjaman WHERE id_peminjaman = ?", [id], (errPinjam, resPinjam) => {
        if (errPinjam) return res.status(500).json(errPinjam);
        if (resPinjam.length === 0) return res.status(404).json({ message: "Data peminjaman tidak ditemukan!" });
        
        const record = resPinjam[0];
        if (record.status === 'Dipinjam') {
            return res.status(400).json({ message: "Peminjaman ini sudah disetujui sebelumnya!" });
        }
        
        // 2. Cek kecukupan stok alat
        db.query("SELECT stok, nama_alat FROM alat WHERE id_alat = ?", [record.id_alat], (errAlat, resAlat) => {
            if (errAlat) return res.status(500).json(errAlat);
            if (resAlat.length === 0) return res.status(404).json({ message: "Alat tidak ditemukan!" });
            
            const currentStock = resAlat[0].stok;
            const namaAlat = resAlat[0].nama_alat;
            
            if (currentStock < record.jumlah) {
                return res.status(400).json({ message: `Gagal menyetujui! Stok alat tidak mencukupi. Stok saat ini: ${currentStock} pcs` });
            }
            
            // 3. Update status peminjaman jadi 'Dipinjam'
            const sql = "UPDATE peminjaman SET status = 'Dipinjam' WHERE id_peminjaman = ?";
            db.query(sql, [id], (errUpdatePinjam) => {
                if (errUpdatePinjam) return res.status(500).json(errUpdatePinjam);
                
                // 4. Kurangi stok barang di tabel alat
                db.query("UPDATE alat SET stok = stok - ? WHERE id_alat = ?", [record.jumlah, record.id_alat], (errUpdateAlat) => {
                    if (errUpdateAlat) return res.status(500).json(errUpdateAlat);
                    
                    // Log detail persetujuan
                    db.query("SELECT username FROM users WHERE id_user = ?", [record.id_user], (eUser, rUser) => {
                        const usernamePeminjam = rUser[0]?.username || `ID ${record.id_user}`;
                        tulisLog(req.operatorId, req.operatorUsername, 'SETUJUI_PEMINJAMAN', `Petugas menyetujui peminjaman alat: ${namaAlat} oleh ${usernamePeminjam}`);
                    });
                    
                    res.json({ message: "Peminjaman Berhasil Disetujui!" });
                });
            });
        });
    });
});
 
app.put('/peminjaman/tolak/:id', (req, res) => {
    const { id } = req.params;
    const userRole = req.headers['x-user-role'];
    
    // Validasi hanya petugas yang boleh menolak peminjaman
    if (userRole !== 'Petugas') {
        return res.status(403).json({ message: "Hanya Petugas yang diperbolehkan menolak peminjaman!" });
    }
    
    const sql = "UPDATE peminjaman SET status = 'Ditolak' WHERE id_peminjaman = ?";
    db.query(sql, [id], (err, result) => {
        if (err) return res.status(500).json(err);
        
        // Log detail penolakan
        db.query(`
            SELECT users.username, alat.nama_alat 
            FROM peminjaman 
            JOIN users ON peminjaman.id_user = users.id_user
            JOIN alat ON peminjaman.id_alat = alat.id_alat
            WHERE peminjaman.id_peminjaman = ?
        `, [id], (eQuery, rQuery) => {
            const info = rQuery[0] || {};
            tulisLog(req.operatorId, req.operatorUsername, 'TOLAK_PEMINJAMAN', `Petugas menolak peminjaman alat: ${info.nama_alat || 'Alat'} oleh ${info.username || 'User'}`);
        });
        
        res.json({ message: "Peminjaman Berhasil Ditolak!" });
    });
});


// ==========================================
// 6. ROUTE LOG AKTIVITAS (UKK STANDARD)
// ==========================================
app.get('/logs', (req, res) => {
    const sql = `
        SELECT log_aktivitas.*, users.role 
        FROM log_aktivitas 
        LEFT JOIN users ON log_aktivitas.id_user = users.id_user
        ORDER BY log_aktivitas.tanggal DESC
    `;
    db.query(sql, (err, result) => {
        if (err) return res.status(500).json(err);
        res.json(result);
    });
});


// --- SERVER LISTENING PORT ---
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server Backend berjalan stabil di http://localhost:${PORT}`);
});