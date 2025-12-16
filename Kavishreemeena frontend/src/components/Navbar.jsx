import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { isAuthenticated, logout, tokenExpiry } = useAuth();
  const navigate = useNavigate();
  const [timeRemaining, setTimeRemaining] = useState(null);

  useEffect(() => {
    if (!isAuthenticated || !tokenExpiry) {
      setTimeRemaining(null);
      return;
    }

    const updateTimer = () => {
      const remaining = Math.max(0, Math.floor((tokenExpiry - Date.now()) / 1000));
      setTimeRemaining(remaining);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [isAuthenticated, tokenExpiry]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <Link to="/">Job Portal</Link>
        </div>
        
        <div className="navbar-menu">
          {isAuthenticated ? (
            <>
              <Link to="/jobs" className="nav-link">
                Jobs
              </Link>
              <div className="nav-user-section">
                <span className="token-timer">
                  Token expires in:{' '}
                  {timeRemaining === null ? '—' : `${timeRemaining}s`}
                </span>
                <button onClick={handleLogout} className="btn-logout">
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <span className="nav-link disabled" title="Login required to access jobs">
                Jobs
              </span>
              <Link to="/login" className="btn-login">
                Login
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
