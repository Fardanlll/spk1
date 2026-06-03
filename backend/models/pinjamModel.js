const db = require('../config/db');

const Pinjam = {
    getAll: (callback) => {
        const sql = `
            SELECT peminjaman.*, users.username, alat.nama_alat 
            FROM peminjaman
            JOIN users ON peminjaman.id_user = users.id_user
            JOIN alat ON peminjaman.id_alat = alat.id_alat
            ORDER BY peminjaman.id_peminjaman DESC
        `;
        db.query(sql, callback);
    },
    create: (data, callback) => {
        const sql = "INSERT INTO peminjaman (id_user, id_alat, jumlah, tanggal_pinjam, status) VALUES (?, ?, ?, ?, 'Dipinjam')";
        db.query(sql, [data.id_user, data.id_alat, data.jumlah, data.tanggal_pinjam], callback);
    },
    kembalikan: (id, tanggal, callback) => {
        const sql = "UPDATE peminjaman SET tanggal_kembali = ?, status = 'Dikembalikan' WHERE id_peminjaman = ?";
        db.query(sql, [tanggal, id], callback);
    },
    delete: (id, callback) => {
        db.query("DELETE FROM peminjaman WHERE id_peminjaman = ?", [id], callback);
    }
};

module.exports = Pinjam;