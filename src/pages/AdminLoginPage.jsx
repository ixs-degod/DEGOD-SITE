import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useStore';
import { ShieldCheck, Eye, EyeOff } from 'lucide-react';
import './AuthPages.css';

export default function AdminLoginPage() {
  const [code, setCode] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { adminLogin } = useAppStore();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setTimeout(() => {
      const ok = adminLogin(code);
      if (ok) {
        navigate('/admin');
      } else {
        setError('รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่');
      }
      setLoading(false);
    }, 600);
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card card">
        <div className="auth-icon admin-icon">
          <ShieldCheck size={32} />
        </div>
        <h1 className="auth-title">Admin Access</h1>
        <p className="auth-sub">กรอกรหัสผ่านเพื่อเข้าสู่ระบบหลังบ้าน</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="field-group">
            <label className="field-label">Admin Passcode</label>
            <div className="password-wrapper">
              <input
                id="admin-code-input"
                type={show ? 'text' : 'password'}
                className="input-field"
                placeholder="••••••••"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                autoFocus
                required
              />
              <button
                type="button"
                className="show-btn"
                onClick={() => setShow((v) => !v)}
              >
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <button
            id="admin-login-btn"
            type="submit"
            className="btn btn-primary auth-submit"
            disabled={loading}
          >
            {loading ? <span className="spinner" /> : <ShieldCheck size={16} />}
            {loading ? 'กำลังตรวจสอบ...' : 'เข้าสู่ระบบ Admin'}
          </button>
        </form>

        <div className="auth-hint">
          <span>กรุณาใช้โค้ดที่ได้รับจากแอดมินหลัก</span>
        </div>
      </div>
    </div>
  );
}
