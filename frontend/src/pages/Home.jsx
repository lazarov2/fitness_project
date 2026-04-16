import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import './Home.css';

const MUSCLE_ICONS = {
  chest: (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" width="56" height="56">
      <ellipse cx="20" cy="30" rx="14" ry="18" fill="currentColor" opacity="0.15" stroke="currentColor" strokeWidth="2.5"/>
      <ellipse cx="44" cy="30" rx="14" ry="18" fill="currentColor" opacity="0.15" stroke="currentColor" strokeWidth="2.5"/>
      <path d="M20 18 Q32 12 44 18" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
      <path d="M20 42 Q32 50 44 42" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
    </svg>
  ),
  back: (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" width="56" height="56">
      <path d="M32 8 L32 56" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
      <path d="M12 18 Q32 14 52 18" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
      <path d="M12 32 Q32 28 52 32" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
      <path d="M16 46 Q32 42 48 46" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
      <ellipse cx="32" cy="32" rx="22" ry="26" stroke="currentColor" strokeWidth="2" opacity="0.3"/>
    </svg>
  ),
  legs: (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" width="56" height="56">
      <rect x="18" y="8" width="12" height="28" rx="6" fill="currentColor" opacity="0.15" stroke="currentColor" strokeWidth="2.5"/>
      <rect x="34" y="8" width="12" height="28" rx="6" fill="currentColor" opacity="0.15" stroke="currentColor" strokeWidth="2.5"/>
      <rect x="18" y="38" width="12" height="20" rx="6" fill="currentColor" opacity="0.15" stroke="currentColor" strokeWidth="2.5"/>
      <rect x="34" y="38" width="12" height="20" rx="6" fill="currentColor" opacity="0.15" stroke="currentColor" strokeWidth="2.5"/>
    </svg>
  ),
  shoulders: (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" width="56" height="56">
      <circle cx="12" cy="28" r="10" fill="currentColor" opacity="0.15" stroke="currentColor" strokeWidth="2.5"/>
      <circle cx="52" cy="28" r="10" fill="currentColor" opacity="0.15" stroke="currentColor" strokeWidth="2.5"/>
      <path d="M22 28 Q32 20 42 28" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round"/>
      <ellipse cx="32" cy="36" rx="10" ry="14" fill="currentColor" opacity="0.1" stroke="currentColor" strokeWidth="2"/>
    </svg>
  ),
  arms: (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" width="56" height="56">
      <path d="M14 52 Q10 36 16 22 Q20 12 28 14 Q38 16 36 28 Q34 38 28 40" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round"/>
      <ellipse cx="26" cy="28" rx="10" ry="14" fill="currentColor" opacity="0.15" stroke="currentColor" strokeWidth="2" transform="rotate(-10 26 28)"/>
      <path d="M50 52 Q54 36 48 22 Q44 12 36 14" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.5"/>
    </svg>
  )
};

const MUSCLE_BG_COLORS = {
  chest: '#F5EDE0', back: '#E8F0DC', legs: '#EDE0F5', shoulders: '#DCF0EC', arms: '#F0DCDC'
};

export default function Home() {
  const [muscleGroups, setMuscleGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const res = await api.get('/musclegroups');
        setMuscleGroups(res.data);
      } catch {
        setError('Грешка при зареждане на мускулните групи.');
      } finally {
        setLoading(false);
      }
    };
    fetchGroups();
  }, []);

  const handleGroupClick = (group) => {
    navigate(`/exercises/${group.id}`, { state: { groupName: group.nameBg } });
  };

  return (
    <div className="home-page">
      <Navbar />
      <main className="home-main">
        <div className="home-hero">
          <div className="hero-content">
            <p className="hero-greeting">Здравей, {user?.username}! 👋</p>
            <h1 className="hero-title">Избери мускулна група</h1>
            <p className="hero-sub">Разгледай упражненията за всяка мускулна група с видео и снимки</p>
          </div>
          <div className="hero-stats">
            <div className="stat-item"><span className="stat-number">22</span><span className="stat-label">Упражнения</span></div>
            <div className="stat-divider"></div>
            <div className="stat-item"><span className="stat-number">5</span><span className="stat-label">Мускулни групи</span></div>
            <div className="stat-divider"></div>
            <div className="stat-item"><span className="stat-number">HD</span><span className="stat-label">Видео</span></div>
          </div>
        </div>

        {loading && <div className="home-loading"><div className="spinner"></div><p>Зареждане...</p></div>}
        {error && <div className="alert alert-error" style={{ maxWidth: 500, margin: '0 auto' }}>{error}</div>}

        {!loading && !error && (
          <div className="muscle-grid">
            {muscleGroups.map((group, idx) => (
              <button
                key={group.id}
                className="muscle-card"
                onClick={() => handleGroupClick(group)}
                style={{ '--card-bg': MUSCLE_BG_COLORS[group.icon] || '#F5EDE0', animationDelay: `${idx * 0.1}s` }}
              >
                <div className="muscle-card-icon" style={{ color: 'var(--olive)' }}>
                  {MUSCLE_ICONS[group.icon] || ''}
                </div>
                <div className="muscle-card-body">
                  <h2 className="muscle-card-title">{group.nameBg}</h2>
                  <p className="muscle-card-desc">{group.description}</p>
                </div>
                <div className="muscle-card-arrow">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                </div>
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
