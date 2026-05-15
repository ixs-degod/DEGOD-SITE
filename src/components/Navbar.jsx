import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAppStore } from '../store/useStore';
import { Home, ShoppingBag, ListOrdered, ShieldCheck, LogOut, User, Image, Gift, Bell } from 'lucide-react';
import './Navbar.css';

const THEMES = [
  { key: 'god-demon', icon: '🔥', label: 'God & Demon' },
  { key: 'sea',       icon: '🌊', label: 'Sea' },
  { key: 'cyber',     icon: '💜', label: 'Cyber' },
  { key: 'black-white', icon: '◐', label: 'B&W' },
];

export default function Navbar() {
  const {
    theme, setTheme,
    adminLoggedIn, adminLogout,
    currentUser, logoutCustomer,
    notifications,
  } = useAppStore();
  const location = useLocation();
  const isActive = (p) => location.pathname === p;
  const unreadNotifs = notifications.filter((n) => !n.seen).length;

  return (
    <nav className="navbar" data-theme={theme}>
      <Link to="/" className="navbar-logo">
        <span className="logo-icon">⚔️</span>
        <span className="logo-text">DEGOD</span>
        <span className="logo-sub">STORE</span>
      </Link>

      <ul className="navbar-links">
        <li><Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}><Home size={15} />หน้าแรก</Link></li>
        <li><Link to="/shop" className={`nav-link ${isActive('/shop') ? 'active' : ''}`}><ShoppingBag size={15} />ร้านค้า</Link></li>
        <li><Link to="/queue" className={`nav-link ${isActive('/queue') ? 'active' : ''}`}><ListOrdered size={15} />คิวงาน</Link></li>
        <li><Link to="/portfolio" className={`nav-link ${isActive('/portfolio') ? 'active' : ''}`}><Image size={15} />ผลงาน</Link></li>
        <li><Link to="/giveaway" className={`nav-link giveaway-link ${isActive('/giveaway') ? 'active' : ''}`}><Gift size={15} />กิจกรรม</Link></li>
        {adminLoggedIn && (
          <li><Link to="/admin" className={`nav-link admin-link ${isActive('/admin') ? 'active' : ''}`}><ShieldCheck size={15} />Admin</Link></li>
        )}
      </ul>

      <div className="navbar-right">
        <div className="theme-switcher">
          {THEMES.map((t) => (
            <button key={t.key} className={`theme-btn ${theme === t.key ? 'active' : ''}`}
              onClick={() => setTheme(t.key)} title={t.label}>
              {t.icon}
            </button>
          ))}
        </div>

        {adminLoggedIn ? (
          <div className="notif-wrap">
            {unreadNotifs > 0 && <span className="notif-dot">{unreadNotifs}</span>}
            <button className="btn-nav-action danger" onClick={adminLogout} title="Admin Logout">
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <Link to="/admin-login" className="btn-nav-action" title="Admin Login">
            <ShieldCheck size={16} />
          </Link>
        )}

        {currentUser ? (
          <div className="user-menu">
            <span className="user-avatar"><User size={13} />{currentUser.username}</span>
            <button className="btn-nav-action" onClick={logoutCustomer} title="ออกจากระบบ"><LogOut size={16} /></button>
          </div>
        ) : (
          <Link to="/auth" className="btn btn-primary btn-sm">เข้าสู่ระบบ</Link>
        )}
      </div>
    </nav>
  );
}
