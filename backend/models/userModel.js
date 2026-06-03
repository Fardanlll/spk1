const db = require('../config/db');

const User = {
    // Cari user berdasarkan username (untuk Login)
    findByUsername: (username, callback) => {
        const sql = "SELECT * FROM users WHERE username = ?";
        db.query(sql, [username], callback);
    },

    // Ambil semua data user
    getAll: (callback) => {
        const sql = "SELECT id_user, username, role, no_hp, kelas FROM users";
        db.query(sql, callback);
    },

    // Tambah user baru
    create: (data, callback) => {
        const sql = "INSERT INTO users (username, password, role, no_hp, kelas) VALUES (?, ?, ?, ?, ?)";
        db.query(sql, [data.username, data.password, data.role, data.no_hp, data.kelas], callback);
    },

    // Update data user
    update: (id, data, callback) => {
    const sql = "UPDATE users SET username=?, role=?, no_hp=?, kelas=? WHERE id_user=?";
    db.query(sql, [data.username, data.role, data.no_hp, data.kelas, id], callback);
},

    // Hapus user
    delete: (id, callback) => {
        const sql = "DELETE FROM users WHERE id_user = ?";
        db.query(sql, [id], callback);
    }
};

module.exports = User;