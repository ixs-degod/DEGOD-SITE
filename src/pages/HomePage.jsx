import React from 'react';
import { Link } from 'react-router-dom';
import { useAppStore } from '../store/useStore';
import { ShoppingBag, ListOrdered, Star, Zap, Shield, Sword } from 'lucide-react';
import './HomePage.css';

export default function HomePage() {
  const { theme, queueItems, shopItems } = useAppStore();

  const activeQueue = queueItems.filter(
    (q) => q.status === 'in-progress' || q.status === 'waiting'
  ).length;

  const themeData = {
    'god-demon': {
      hero: 'ดินแดนแห่งเทพและปิศาจ',
      sub: 'ร้านขายไอเทมและรับคอมมิชชั่นสุดพิเศษ',
      emoji: '⚔️🔥',
      particles: ['✦', '✧', '★', '☆', '✵'],
    },
    'black-white': {
      hero: 'DEGOD STORE',
      sub: 'Premium Game Items & Commission Service',
      emoji: '◆◇',
      particles: ['◆', '◇', '■', '□', '▲'],
    },
    sea: {
      hero: 'ใต้ท้องทะเลลึก',
      sub: 'ร้านค้าแห่งท้องทะเลและท้องฟ้า',
      emoji: '🌊🐉',
      particles: ['🫧', '✦', '🐠', '✧', '🌊'],
    },
  };

  const td = themeData[theme] || themeData['god-demon'];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-particles">
          {[...Array(20)].map((_, i) => (
            <span
              key={i}
              className="particle"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 4}s`,
                animationDuration: `${3 + Math.random() * 4}s`,
              }}
            >
              {td.particles[i % td.particles.length]}
            </span>
          ))}
        </div>

        <div className="hero-content">
          <div className="hero-badge">
            <span className="badge-dot" />
            ยินดีต้อนรับ
          </div>
          <h1 className="hero-title">
            <span className="gradient-text">{td.emoji}</span>
            <br />
            {td.hero}
          </h1>
          <p className="hero-sub">{td.sub}</p>
          <div className="hero-cta">
            <Link to="/shop" className="btn btn-primary hero-btn">
              <ShoppingBag size={18} /> เลือกชมสินค้า
            </Link>
            <Link to="/queue" className="btn btn-secondary hero-btn">
              <ListOrdered size={18} /> ดูสถานะคิว
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="stats-bar">
        <div className="stat-item">
          <span className="stat-icon">🛒</span>
          <div>
            <div className="stat-number">{shopItems.length}</div>
            <div className="stat-label">ไอเทมในร้าน</div>
          </div>
        </div>
        <div className="stat-divider" />
        <div className="stat-item">
          <span className="stat-icon">⏳</span>
          <div>
            <div className="stat-number">{activeQueue}</div>
            <div className="stat-label">งานในคิว</div>
          </div>
        </div>
        <div className="stat-divider" />
        <div className="stat-item">
          <span className="stat-icon">✅</span>
          <div>
            <div className="stat-number">
              {queueItems.filter((q) => q.status === 'completed').length}
            </div>
            <div className="stat-label">งานสำเร็จแล้ว</div>
          </div>
        </div>
        <div className="stat-divider" />
        <div className="stat-item">
          <span className="stat-icon">⭐</span>
          <div>
            <div className="stat-number">100%</div>
            <div className="stat-label">ความพึงพอใจ</div>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="features-section">
        <h2 className="section-title">บริการของเรา</h2>
        <div className="features-grid">
          <div className="feature-card card">
            <div className="feature-icon">🎨</div>
            <h3>รับคอมมิชชั่น</h3>
            <p>รับวาดภาพ ออกแบบตัวละคร งานกราฟิก และงานศิลปะดิจิทัลทุกประเภท พร้อมระบบติดตามสถานะแบบ Real-time</p>
            <Link to="/queue" className="feature-link">ดูคิวงาน →</Link>
          </div>
          <div className="feature-card card">
            <div className="feature-icon">⚔️</div>
            <h3>ขายไอเทมเกม</h3>
            <p>ของหายาก, สกุลเงินในเกม, อาวุธ, เกราะ และไอเทมพิเศษต่างๆ ราคาถูก ได้ของชัวร์</p>
            <Link to="/shop" className="feature-link">ไปร้านค้า →</Link>
          </div>
          <div className="feature-card card">
            <div className="feature-icon">🛡️</div>
            <h3>ปลอดภัย 100%</h3>
            <p>ระบบสมัครสมาชิกและจำเครื่อง ปลอดภัย เชื่อถือได้ มีระบบติดตามสถานะงานของคุณตลอดเวลา</p>
            <Link to="/auth" className="feature-link">สมัครสมาชิก →</Link>
          </div>
        </div>
      </section>

      {/* Featured Items Preview */}
      <section className="featured-section">
        <div className="section-header">
          <h2 className="section-title">ไอเทมแนะนำ</h2>
          <Link to="/shop" className="see-all-link">ดูทั้งหมด →</Link>
        </div>
        <div className="items-preview-grid">
          {shopItems.slice(0, 3).map((item) => (
            <div key={item.id} className="item-preview-card card">
              <div className="item-emoji">{item.image}</div>
              {item.badge && <span className="item-badge">{item.badge}</span>}
              <h4>{item.name}</h4>
              <p>{item.description.substring(0, 60)}...</p>
              <div className="item-price">฿{item.price.toLocaleString()}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
