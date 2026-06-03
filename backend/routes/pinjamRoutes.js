const express = require('express');
const router = express.Router();
const Pinjam = require('../models/pinjamModel');

router.get('/', (req, res) => {
    Pinjam.getAll((err, result) => {
        if (err) return res.status(500).json(err);
        res.json(result);
    });
});

router.post('/', (req, res) => {
    Pinjam.create(req.body, (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Peminjaman berhasil dicatat" });
    });
});

router.put('/kembali/:id', (req, res) => {
    const tanggal = new Date().toISOString().split('T')[0]; // Tanggal hari ini
    Pinjam.kembalikan(req.params.id, tanggal, (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Alat telah dikembalikan" });
    });
});

module.exports = router;