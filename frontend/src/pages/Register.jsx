import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import './Auth.css';

export default function Register() {
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => { setForm({ ...form, [e.target.name]: e.target.value }); setError(''); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) { setError('Паролите не съвпадат.'); return; }
    if (form.password.length < 6) { setError('Паролата трябва да е поне 6 символа.'); return; }
    setLoading(true);
    try {
      const res = await api.post('/auth/register', { username: form.username, email: form.email, password: form.password });
      const { token, username, email } = res.data;
      login({ username, email }, token);
      navigate('/home');
    } catch (err) {
      setError(err.response?.data?.message || 'Грешка при регистрация. Опитайте отново.');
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
          <h1 className="auth-tagline">Започни своето<br />фитнес пътуване.</h1>
          <p className="auth-sub">Регистрирай се безплатно и получи достъп до всички упражнения.</p>
          <div className="auth-features">
            <div className="auth-feature"><span>✓</span> 22 упражнения с видео</div>
            <div className="auth-feature"><span>✓</span> 5 мускулни групи</div>
            <div className="auth-feature"><span>✓</span> Подробни инструкции</div>
          </div>
        </div>
      </div>
      <div className="auth-right">
        <div className="auth-card fade-in-up">
          <h2 className="auth-title">Създай акаунт</h2>
          <p className="auth-desc">Безплатна регистрация за секунди</p>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="username">Потребителско име</label>
              <input id="username" name="username" type="text" placeholder="твоето_име" value={form.username} onChange={handleChange} required autoComplete="username" />
            </div>
            <div className="form-group">
              <label htmlFor="email">Имейл</label>
              <input id="email" name="email" type="email" placeholder="твоят@имейл.com" value={form.email} onChange={handleChange} required autoComplete="email" />
            </div>
            <div className="form-group">
              <label htmlFor="password">Парола</label>
              <input id="password" name="password" type="password" placeholder="Минимум 6 символа" value={form.password} onChange={handleChange} required autoComplete="new-password" />
            </div>
            <div className="form-group">
              <label htmlFor="confirmPassword">Потвърди паролата</label>
              <input id="confirmPassword" name="confirmPassword" type="password" placeholder="••••••••" value={form.confirmPassword} onChange={handleChange} required autoComplete="new-password" />
            </div>
            <button type="submit" className="btn btn-primary auth-btn" disabled={loading}>
              {loading ? <span className="btn-spinner"></span> : null}
              {loading ? 'Регистрация...' : 'Регистрирай се'}
            </button>
          </form>
          <p className="auth-switch">Вече имаш акаунт? <Link to="/login">Влез тук</Link></p>
        </div>
      </div>
    </div>
  );
}
