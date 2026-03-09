import { useState } from 'react';
import { login, register } from '../api/taskApi';

export default function Auth({ onAuthSuccess }) {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            let data;
            if (isLogin) {
                data = await login({ email: formData.email, password: formData.password });
            } else {
                data = await register(formData);
            }
            onAuthSuccess(data);
        } catch (err) {
            setError(err.response?.data?.message || 'Bir hata oluştu. Lütfen tekrar deneyin.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card card">
                <div className="auth-header">
                    <div className="auth-logo">
                        <i className="fi fi-rr-list-check"></i>
                    </div>
                    <h2 className="auth-title">Görev Yöneticisi</h2>
                    <p className="auth-subtitle">Devam etmek için hesabınıza giriş yapın</p>
                </div>

                <div className="auth-tabs">
                    <button className={`auth-tab ${isLogin ? 'active' : ''}`} onClick={() => setIsLogin(true)}>Giriş Yap</button>
                    <button className={`auth-tab ${!isLogin ? 'active' : ''}`} onClick={() => setIsLogin(false)}>Kayıt Ol</button>
                </div>

                {error && (
                    <div className="error-box" style={{ marginBottom: '16px' }}>
                        <i className="fi fi-rr-exclamation"></i>
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="auth-form">
                    {!isLogin && (
                        <div className="form-group">
                            <label className="form-label">Ad Soyad</label>
                            <input
                                className="form-input"
                                type="text"
                                name="name"
                                placeholder="Örn. Test Kullanıcı"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    )}
                    <div className="form-group">
                        <label className="form-label">E-posta</label>
                        <input
                            className="form-input"
                            type="email"
                            name="email"
                            placeholder="ornek@mail.com"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Şifre</label>
                        <input
                            className="form-input"
                            type="password"
                            name="password"
                            placeholder="••••••••"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            minLength="6"
                        />
                    </div>

                    <button className="auth-btn" type="submit" disabled={loading}>
                        {loading ? (
                            <span>Bekleniyor...</span>
                        ) : (
                            <>
                                <span>{isLogin ? 'Giriş Yap' : 'Kayıt Ol'}</span>
                                <i className="fi fi-rr-arrow-right"></i>
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}
