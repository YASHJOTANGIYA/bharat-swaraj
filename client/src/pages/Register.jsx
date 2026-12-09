import React, { useState } from 'react';
import { Mail, Lock, User as UserIcon, ArrowRight, CheckCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../config/api';
import { toast } from 'react-toastify';
import '../pages/Login.css';

const Register = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await axios.post(`${API_URL}/api/auth/register`, formData);
            toast.success('એકાઉન્ટ બની ગયું. હવે લૉગિન કરો.');
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.message || 'એકાઉન્ટ ન બન્યું. ફરી પ્રયાસ કરો.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                {/* Header */}
                <div className="login-header">
                    <h1 className="login-title">એકાઉન્ટ બનાવો</h1>
                    <p className="login-subtitle">ઈ-પેપર વાંચવા અને સમાચાર પર ટિપ્પણી લખવા માટે</p>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="register-error" role="alert">
                        {error}
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="login-form">
                    <div className="login-input-group">
                        <label className="login-label" htmlFor="reg-name">નામ</label>
                        <div className="login-input-wrapper">
                            <UserIcon size={18} className="login-input-icon" />
                            <input
                                type="text"
                                id="reg-name"
                                autoComplete="name"
                                className="login-input"
                                placeholder="ટિપ્પણીમાં આ નામ દેખાશે"
                                value={formData.username}
                                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div className="login-input-group">
                        <label className="login-label" htmlFor="reg-email">ઈમેલ</label>
                        <div className="login-input-wrapper">
                            <Mail size={18} className="login-input-icon" />
                            <input
                                type="email"
                                id="reg-email"
                                autoComplete="email"
                                className="login-input"
                                placeholder="you@example.com"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div className="login-input-group">
                        <label className="login-label" htmlFor="reg-password">પાસવર્ડ</label>
                        <div className="login-input-wrapper">
                            <Lock size={18} className="login-input-icon" />
                            <input
                                type="password"
                                id="reg-password"
                                autoComplete="new-password"
                                className="login-input"
                                placeholder="નવો પાસવર્ડ"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                required
                                minLength={8}
                            />
                        </div>
                        <p className="password-hint">ઓછામાં ઓછા 8 અક્ષર</p>
                    </div>

                    <div className="register-features">
                        <div className="feature-item">
                            <CheckCircle size={16} />
                            <span>બધાં શહેરોનું ઈ-પેપર વાંચો</span>
                        </div>
                        <div className="feature-item">
                            <CheckCircle size={16} />
                            <span>સમાચાર પર ટિપ્પણી લખો</span>
                        </div>
                    </div>

                    <button type="submit" className="login-submit-btn" disabled={loading}>
                        <span>{loading ? 'એકાઉન્ટ બની રહ્યું છે…' : 'એકાઉન્ટ બનાવો'}</span>
                        <ArrowRight size={18} />
                    </button>
                </form>

                {/* Footer */}
                <div className="login-footer">
                    <p>પહેલેથી એકાઉન્ટ છે? <Link to="/login" className="login-register-link">લૉગિન કરો</Link></p>
                </div>
            </div>

        </div>
    );
};

export default Register;
