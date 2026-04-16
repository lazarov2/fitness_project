import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import './Auth.css';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => { setForm({ ...form, [e.target.name]: e.target.value }); setError(''); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/login', form);
      const { token, username, email } = res.data;
      login({ username, email }, token);
      navigate('/home');
    } catch (err) {
      setError(err.response?.data?.message || 'Грешка при влизане. Опитайте отново.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-branding">
          <div className="auth-logo">
            <span className="logo-icon">💪</span>
            <span className="logo-name">FitLife</span>
          </div>
          <h1 className="auth-tagline">Изгради тялото,<br />което заслужаваш.</h1>
          <p className="auth-sub">22 упражнения за 5 мускулни групи — с видео и снимки.</p>
          <div className="auth-features">
            <div className="auth-feature"><span>✓</span> Гърди, Гръб, Крака</div>
            <div className="auth-feature"><span>✓</span> Рамене, Ръце</div>
            <div className="auth-feature"><span>✓</span> Видео демонстрации</div>
          </div>
        </div>
      </div>
      <div className="auth-right">
        <div className="auth-card fade-in-up">
          <h2 className="auth-title">Добре дошъл обратно</h2>
          <p className="auth-desc">Влез в своя акаунт</p>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="email">Имейл</label>
              <input id="email" name="email" type="email" placeholder="твоят@имейл.com" value={form.email} onChange={handleChange} required autoComplete="email" />
            </div>
            <div className="form-group">
              <label htmlFor="password">Парола</label>
              <input id="password" name="password" type="password" placeholder="••••••••" value={form.password} onChange={handleChange} required autoComplete="current-password" />
            </div>
            <button type="submit" className="btn btn-primary auth-btn" disabled={loading}>
              {loading ? <span className="btn-spinner"></span> : null}
              {loading ? 'Влизане...' : 'Влез'}
            </button>
          </form>
          <p className="auth-switch">Нямаш акаунт? <Link to="/register">Регистрирай се</Link></p>
        </div>
      </div>
    </div>
  );
}
