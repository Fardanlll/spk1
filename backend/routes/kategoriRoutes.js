const express = require('express');
const router = express.Router();
const Kategori = require('../models/kategoriModel');

router.get('/', (req, res) => {
    Kategori.getAll((err, result) => {
        if (err) return res.status(500).json(err);
        res.json(result);
    });
});

router.post('/', (req, res) => {
    Kategori.create(req.body.nama_kategori, (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Kategori ditambah" });
    });
});

router.put('/:id', (req, res) => {
    Kategori.update(req.params.id, req.body.nama_kategori, (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Kategori diupdate" });
    });
});

router.delete('/:id', (req, res) => {
    Kategori.delete(req.params.id, (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Kategori dihapus" });
    });
});

module.exports = router;