import React, { useState } from 'react';
import { useAppStore } from '../store/useStore';
import './GiveawayPage.css';

const RARITY_COLOR = { common: '#aaa', rare: '#38bdf8', legendary: '#ffd700', miss: '#666' };
const RARITY_LABEL = { common: 'ปกติ', rare: 'หายาก', legendary: '⭐ ตำนาน', miss: 'เสียใจด้วย' };

export default function GiveawayPage() {
  const { currentUser, spinGiveaway, giveawayHistory, giveawayPool } = useAppStore();
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const [spinCount, setSpinCount] = useState(0);

  const MAX_SPINS_PER_SESSION = 3;

  const handleSpin = () => {
    if (!currentUser) return alert('กรุณาเข้าสู่ระบบก่อน');
    if (spinCount >= MAX_SPINS_PER_SESSION) return;
    setSpinning(true);
    setResult(null);
    setTimeout(() => {
      const r = spinGiveaway(currentUser.username);
      setResult(r);
      setSpinCount((c) => c + 1);
      setSpinning(false);
    }, 2000);
  };

  const myHistory = giveawayHistory.filter((h) => h.username === currentUser?.username).slice(0, 5);

  return (
    <div className="giveaway-page">
      <div className="giveaway-header">
        <h1 className="page-title">🎁 กิจกรรมลุ้นรางวัล</h1>
        <p className="page-sub">หมุนสุ่มของรางวัลฟรี! สูงสุด {MAX_SPINS_PER_SESSION} ครั้งต่อ Session</p>
      </div>

      <div className="giveaway-layout">
        {/* Spin Area */}
        <div className="spin-area card">
          <div className={`spin-wheel ${spinning ? 'spinning' : ''} ${result ? 'done' : ''}`}>
            {spinning ? (
              <div className="spin-loading">
                {giveawayPool.map((item, i) => (
                  <div key={i} className="spin-item-fly" style={{ animationDelay: `${i * 0.1}s` }}>
                    {item.emoji}
                  </div>
                ))}
              </div>
            ) : result ? (
              <div className="spin-result" style={{ '--rarity-color': RARITY_COLOR[result.rarity] }}>
                <div className="result-emoji">{result.emoji}</div>
                <div className="result-rarity" style={{ color: RARITY_COLOR[result.rarity] }}>
                  {RARITY_LABEL[result.rarity]}
                </div>
                <div className="result-name">{result.name}</div>
              </div>
            ) : (
              <div className="spin-idle">
                <div className="idle-emoji">🎁</div>
                <p>กด Spin เพื่อลุ้นรางวัล!</p>
              </div>
            )}
          </div>

          <div className="spin-actions">
            {!currentUser ? (
              <p className="spin-warn">⚠️ กรุณาเข้าสู่ระบบเพื่อเล่น</p>
            ) : spinCount >= MAX_SPINS_PER_SESSION ? (
              <p className="spin-warn">✅ ใช้สิทธิ์ครบแล้ว! รอพรุ่งนี้นะ~</p>
            ) : (
              <button
                className={`btn btn-primary spin-btn ${spinning ? 'spinning-btn' : ''}`}
                onClick={handleSpin}
                disabled={spinning}
              >
                {spinning ? '🎲 กำลังสุ่ม...' : `🎰 SPIN! (เหลือ ${MAX_SPINS_PER_SESSION - spinCount} ครั้ง)`}
              </button>
            )}
          </div>

          {/* Prize Pool Preview */}
          <div className="prize-pool">
            <h4>รางวัลที่อาจได้รับ:</h4>
            <div className="prize-list">
              {giveawayPool.map((item) => (
                <div key={item.id} className="prize-item" style={{ borderColor: RARITY_COLOR[item.rarity] }}>
                  <span className="prize-emoji">{item.emoji}</span>
                  <span className="prize-name">{item.name}</span>
                  <span className="prize-rarity" style={{ color: RARITY_COLOR[item.rarity] }}>{RARITY_LABEL[item.rarity]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* History */}
        <div className="giveaway-sidebar">
          <div className="card">
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '1rem' }}>📜 ประวัติของฉัน</h3>
            {myHistory.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>ยังไม่มีประวัติการสุ่ม</p>
            ) : myHistory.map((h) => (
              <div key={h.id} className="history-item">
                <span className="history-emoji">{h.result.emoji}</span>
                <div>
                  <div className="history-name">{h.result.name}</div>
                  <div className="history-time">{new Date(h.ts).toLocaleString('th-TH')}</div>
                </div>
                <span style={{ color: RARITY_COLOR[h.result.rarity], fontSize: '0.75rem', fontWeight: 700 }}>
                  {RARITY_LABEL[h.result.rarity]}
                </span>
              </div>
            ))}
          </div>

          <div className="card">
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '1rem' }}>🏆 Recent Winners</h3>
            {giveawayHistory.filter((h) => h.result.rarity !== 'miss').slice(0, 8).map((h) => (
              <div key={h.id} className="history-item">
                <span className="history-emoji">{h.result.emoji}</span>
                <div>
                  <div className="history-name" style={{ fontWeight: 600 }}>{h.username}</div>
                  <div className="history-time">ได้รับ {h.result.name}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
