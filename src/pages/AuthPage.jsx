import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppStore } from '../store/useStore';
import { User, Lock, Eye, EyeOff, UserPlus, LogIn } from 'lucide-react';
import './AuthPages.css';

export default function AuthPage() {
  const [tab, setTab] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginCustomer, registerCustomer } = useAppStore();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    setTimeout(() => {
      if (tab === 'login') {
        const res = loginCustomer(username, password);
        if (res.success) navigate('/');
        else setError(res.message);
      } else {
        if (password.length < 6) {
          setError('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
          setLoading(false);
          return;
        }
        const res = registerCustomer(username, password);
        if (res.success) {
          setSuccess('สมัครสมาชิกสำเร็จ! กำลังเข้าสู่หน้าหลัก...');
          setTimeout(() => navigate('/'), 1200);
        } else {
          setError(res.message);
        }
      }
      setLoading(false);
    }, 600);
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card card">
        <div className="auth-tabs">
          <button
            id="login-tab"
            className={`auth-tab ${tab === 'login' ? 'active' : ''}`}
            onClick={() => { setTab('login'); setError(''); setSuccess(''); }}
          >
            <LogIn size={16} /> เข้าสู่ระบบ
          </button>
          <button
            id="register-tab"
            className={`auth-tab ${tab === 'register' ? 'active' : ''}`}
            onClick={() => { setTab('register'); setError(''); setSuccess(''); }}
          >
            <UserPlus size={16} /> สมัครสมาชิก
          </button>
        </div>

        <h1 className="auth-title">
          {tab === 'login' ? '👋 ยินดีต้อนรับกลับ' : '🎉 สมัครสมาชิก'}
        </h1>
        <p className="auth-sub">
          {tab === 'login'
            ? 'เข้าสู่ระบบเพื่อติดตามออเดอร์ของคุณ'
            : 'สร้างบัญชีเพื่อรับสิทธิพิเศษ'}
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="field-group">
            <label className="field-label">ชื่อผู้ใช้</label>
            <div className="input-icon-wrapper">
              <User size={16} className="field-icon" />
              <input
                id="username-input"
                type="text"
                className="input-field padded-left"
                placeholder="ใส่ชื่อผู้ใช้..."
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoFocus
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">รหัสผ่าน</label>
            <div className="password-wrapper">
              <Lock size={16} className="field-icon-left" />
              <input
                id="password-input"
                type={show ? 'text' : 'password'}
                className="input-field padded-left"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button type="button" className="show-btn" onClick={() => setShow((v) => !v)}>
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && <div className="auth-error">{error}</div>}
          {success && <div className="auth-success">{success}</div>}

          <button
            id="auth-submit-btn"
            type="submit"
            className="btn btn-primary auth-submit"
            disabled={loading}
          >
            {loading ? <span className="spinner" /> : null}
            {loading ? 'กำลังดำเนินการ...' : tab === 'login' ? 'เข้าสู่ระบบ' : 'สมัครสมาชิก'}
          </button>
        </form>

        <div className="auth-hint">
          เข้าใช้งานแล้ว เครื่องนี้จะถูกจำไว้อัตโนมัติ 🔐
        </div>
      </div>
    </div>
  );
}
