import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/home" className="navbar-logo">
          <span className="logo-icon">💪</span>
          <span className="logo-text">FitLife</span>
        </Link>
        <div className="navbar-links">
          <Link to="/home" className={`navbar-home-btn ${location.pathname === '/home' ? 'active' : ''}`}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
              <polyline points="9,22 9,12 15,12 15,22"/>
            </svg>
            Начало
          </Link>
        </div>
        <div className="navbar-user">
          {user && <span className="navbar-username">Здравей, <strong>{user.username}</strong></span>}
          <button className="btn btn-outline btn-sm" onClick={handleLogout}>Изход</button>
        </div>
      </div>
    </nav>
  );
}
