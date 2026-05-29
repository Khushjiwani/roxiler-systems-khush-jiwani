import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        Roxiler <span>Store Ratings</span>
      </div>
      <div className="navbar-right">
        <span className="navbar-user">
          Welcome, <strong>{user?.name?.split(' ')[0]}</strong>{' '}
          <span className={`badge ${user?.role}`}>{user?.role?.replace('_', ' ')}</span>
        </span>
        <Link to="/update-password" className="btn-change-pass">Change Password</Link>
        <button onClick={handleLogout} className="btn-logout">Logout</button>
      </div>
    </nav>
  );
};

export default Navbar;
