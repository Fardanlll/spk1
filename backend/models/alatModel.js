// models/alatModel.js
const db = require('../config/db');

const Alat = {
    getAll: (callback) => {
        const sql = `
            SELECT alat.*, kategori.nama_kategori 
            FROM alat 
            LEFT JOIN kategori ON alat.id_kategori = kategori.id_kategori
        `;
        db.query(sql, callback);
    },

    create: (data, callback) => {
        const sql = "INSERT INTO alat (nama_alat, id_kategori, stok, deskripsi) VALUES (?, ?, ?, ?)";
        const values = [data.nama_alat, data.id_kategori, data.stok, data.deskripsi || '-'];
        db.query(sql, values, callback);
    },

    // --- TAMBAHKAN FUNGSI INI ---
    update: (id, data, callback) => {
        const sql = "UPDATE alat SET nama_alat = ?, id_kategori = ?, stok = ?, deskripsi = ? WHERE id_alat = ?";
        const values = [data.nama_alat, data.id_kategori, data.stok, data.deskripsi || '-', id];
        db.query(sql, values, callback);
    },

    delete: (id, callback) => {
        const sql = "DELETE FROM alat WHERE id_alat = ?";
        db.query(sql, [id], callback);
    }
};

module.exports = Alat;