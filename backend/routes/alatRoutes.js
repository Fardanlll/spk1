const express = require('express');
const router = express.Router();
const Alat = require('../models/alatModel');

router.get('/', (req, res) => {
    Alat.getAll((err, result) => {
        if (err) return res.status(500).json(err);
        res.json(result);
    });
});

router.post('/', (req, res) => {
    Alat.create(req.body, (err, result) => {
        if (err) {
            // LIAT ERROR INI DI TERMINAL VS CODE KALAU MASIH GAGAL
            console.error("ERROR SQL NYA INI DAN:", err.sqlMessage);
            return res.status(500).json({ error: err.sqlMessage });
        }
        res.json({ message: "Berhasil ditambahkan", id: result.insertId });
    });
});

router.delete('/:id', (req, res) => {
    Alat.delete(req.params.id, (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Berhasil dihapus" });
    });
});

router.put('/:id', (req, res) => {
    Alat.update(req.params.id, req.body, (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Alat berhasil diupdate" });
    });
});

module.exports = router;