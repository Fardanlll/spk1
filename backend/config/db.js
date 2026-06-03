const mysql = require('mysql');

const db = mysql.createConnection({
    host: 'localhost',
    user: 'Enigma',
    password: '2341',
    database: 'pardan_peminjaman_app'
});

db.connect((err) => {
    if (err) {
        console.error('Koneksi Database Gagal: ' + err.stack);
        return;
    }
    console.log('--- DATABASE TERHUBUNG (AMAN) ---');
});

module.exports = db;