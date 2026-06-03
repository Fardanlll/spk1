import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import axios from 'axios'

// --- AXIOS INTERCEPTOR UNTUK LOG AKTIVITAS (OTOMATIS) ---
axios.interceptors.request.use((config) => {
    const loggedInUser = JSON.parse(localStorage.getItem('user'));
    if (loggedInUser) {
        config.headers['x-user-id'] = loggedInUser.id_user;
        config.headers['x-user-username'] = loggedInUser.username;
        config.headers['x-user-role'] = loggedInUser.role;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
