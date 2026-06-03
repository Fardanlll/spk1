import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        localStorage.clear();
        sessionStorage.clear();
    }, []);

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('http://localhost:5000/users/login', { username, password });
            localStorage.setItem('user', JSON.stringify(res.data.user));
            
            alert("Login Berhasil!");
            if (res.data.user.role === 'Admin') {
                navigate('/dashboard');
            } else if (res.data.user.role === 'Petugas') {
                navigate('/manage-pengembalian');
            } else if (res.data.user.role === 'Peminjam') {
                navigate('/peminjam-dashboard');
            } else {
                navigate('/');
            }
        } catch (err) {
            alert("Username atau Password salah!");
        }
    };

    return (
        <div className="login-bg">
            <div className="login-card">
                <div className="login-header">
                    <div className="login-logo">F</div>
                    <h2 className="login-title">fardan app,ehe</h2>
                    <p className="login-subtitle">Sistem Peminjaman & Manajemen Alat</p>
                </div>
                
                <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div className="form-group">
                        <label className="label-custom" htmlFor="username">Username</label>
                        <input 
                            id="username"
                            type="text" 
                            placeholder="Masukkan username Anda" 
                            className="login-input"
                            value={username} 
                            onChange={(e) => setUsername(e.target.value)} 
                            autoComplete="off"
                            required 
                        />
                    </div>
                    <div className="form-group">
                        <label className="label-custom" htmlFor="password">Password</label>
                        <input 
                            id="password"
                            type="password" 
                            placeholder="••••••••" 
                            className="login-input"
                            value={password} 
                            onChange={(e) => setPassword(e.target.value)} 
                            autoComplete="new-password"
                            required 
                        />
                    </div>
                    <button type="submit" className="login-btn">Masuk ke Sistem</button>
                </form>
            </div>
        </div>
    );
};

export default Login;