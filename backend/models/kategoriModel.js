const db = require('../config/db');

const Kategori = {
    getAll: (callback) => {
        db.query("SELECT * FROM kategori", callback);
    },
    // Tambah Kategori Baru
    create: (nama, callback) => {
        db.query("INSERT INTO kategori (nama_kategori) VALUES (?)", [nama], callback);
    },
    // Update Kategori
    update: (id, nama, callback) => {
        db.query("UPDATE kategori SET nama_kategori = ? WHERE id_kategori = ?", [nama, id], callback);
    },
    // Hapus Kategori
    delete: (id, callback) => {
        db.query("DELETE FROM kategori WHERE id_kategori = ?", [id], callback);
    }
};

module.exports = Kategori;