import React, { useState } from 'react';
import { useAppStore } from '../store/useStore';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './PortfolioPage.css';

const CATS = ['ทั้งหมด', 'character', 'banner', 'logo', 'illustration', 'other'];

export default function PortfolioPage() {
  const { portfolioItems } = useAppStore();
  const [cat, setCat] = useState('ทั้งหมด');
  const [currentIndex, setCurrentIndex] = useState(0);

  const filtered = cat === 'ทั้งหมด' ? portfolioItems : portfolioItems.filter((i) => i.category === cat);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? filtered.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === filtered.length - 1 ? 0 : prev + 1));
  };

  // Reset index when category changes
  const handleCatChange = (c) => {
    setCat(c);
    setCurrentIndex(0);
  };

  return (
    <div className="portfolio-page">
      <div className="portfolio-header">
        <h1 className="page-title">🎨 Portfolio ผลงาน</h1>
        <p className="page-sub">เลื่อนดูผลงานคอมมิชชั่นที่ผ่านมาทั้งหมดของเรา</p>
      </div>

      <div className="portfolio-filter">
        {CATS.map((c) => (
          <button key={c} className={`cat-btn ${cat === c ? 'active' : ''}`} onClick={() => handleCatChange(c)}>
            {c === 'ทั้งหมด' ? '✨ ทั้งหมด' :
             c === 'character' ? '👤 ตัวละคร' :
             c === 'banner' ? '🖼️ แบนเนอร์' :
             c === 'logo' ? '🏷️ โลโก้' :
             c === 'illustration' ? '🎭 ภาพประกอบ' : '📦 อื่นๆ'}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state card">
          <div style={{ fontSize: '3rem' }}>🖼️</div>
          <p>ยังไม่มีผลงานในหมวดนี้</p>
        </div>
      ) : (
        <div className="portfolio-carousel-container">
          <button className="carousel-btn prev-btn" onClick={handlePrev}><ChevronLeft size={32} /></button>
          
          <div className="portfolio-carousel">
            {filtered.map((item, index) => {
              let position = 'next';
              if (index === currentIndex) position = 'active';
              else if (index === currentIndex - 1 || (currentIndex === 0 && index === filtered.length - 1)) position = 'prev';
              else if (index === currentIndex + 1 || (currentIndex === filtered.length - 1 && index === 0)) position = 'next';
              else position = 'hidden';

              return (
                <div key={item.id} className={`carousel-card ${position}`}>
                  <div className="portfolio-img">
                    {item.image.startsWith('http') || item.image.startsWith('data:') ? (
                       <img src={item.image} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                       <span>{item.image}</span>
                    )}
                  </div>
                  <div className="portfolio-info card">
                    <span className="portfolio-cat-chip">{item.category}</span>
                    <h3 className="portfolio-title">{item.title}</h3>
                    <p className="portfolio-desc">{item.description}</p>
                    <span className="portfolio-date">
                      📅 {new Date(item.date).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <button className="carousel-btn next-btn" onClick={handleNext}><ChevronRight size={32} /></button>
        </div>
      )}

      {/* Dots indicator */}
      {filtered.length > 0 && (
        <div className="carousel-dots">
          {filtered.map((_, i) => (
            <button 
              key={i} 
              className={`carousel-dot ${i === currentIndex ? 'active' : ''}`}
              onClick={() => setCurrentIndex(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
