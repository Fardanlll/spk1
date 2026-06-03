const express = require('express');
const router = express.Router();
const User = require('../models/userModel'); // Import Model
const bcrypt = require('bcryptjs');

// --- LOGIN ---
router.post('/login', (req, res) => {
    const { username, password } = req.body;
    
    User.findByUsername(username, (err, result) => {
        if (err) return res.status(500).json(err);
        if (result.length > 0) {
            const user = result[0];
            const isMatch = bcrypt.compareSync(password, user.password);
            const isPlainMatch = (password === user.password);

            if (isMatch || isPlainMatch) {
                res.json({ message: "Login Berhasil", user: user });
            } else {
                res.status(401).json({ message: "Password salah!" });
            }
        } else {
            res.status(404).json({ message: "Username tidak ditemukan!" });
        }
    });
});

// --- GET ALL USERS ---
router.get('/', (req, res) => {
    User.getAll((err, result) => {
        if (err) return res.status(500).json(err);
        res.json(result);
    });
});

// --- TAMBAH USER ---
router.post('/', (req, res) => {
    const { username, password, role, no_hp, kelas } = req.body;
    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);
    
    const newUser = { username, password: hashedPassword, role, no_hp, kelas };

    User.create(newUser, (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "User Berhasil Ditambahkan" });
    });
});

// --- UPDATE USER ---
router.put('/:id', (req, res) => {
    User.update(req.params.id, req.body, (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Update Berhasil" });
    });
});

// --- DELETE USER ---
router.delete('/:id', (req, res) => {
    User.delete(req.params.id, (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Hapus Berhasil" });
    });
});

module.exports = router;