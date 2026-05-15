import React, { useState } from 'react';
import { useAppStore } from '../store/useStore';
import './QueuePage.css';

const STATUS_MAP = {
  'not-started': { label: 'ยังไม่ทำ', cls: 'status-not-started', icon: '⏸️' },
  'waiting':     { label: 'รอทำ',     cls: 'status-waiting',     icon: '⏳' },
  'in-progress': { label: 'ทำอยู่',   cls: 'status-in-progress', icon: '🔨' },
  'completed':   { label: 'เสร็จแล้ว',cls: 'status-completed',   icon: '✅' },
  'rejected':    { label: 'ปฏิเสธ',   cls: 'status-rejected',    icon: '❌' },
};

function isStartDateReached(startDate) {
  if (!startDate) return false;
  const today = new Date(); today.setHours(0,0,0,0);
  const start = new Date(startDate); start.setHours(0,0,0,0);
  return today >= start;
}

export default function QueuePage() {
  const { queueItems, currentUser } = useAppStore();
  const [filterType, setFilterType] = useState('all');

  const sorted = [...queueItems]
    .filter((q) => filterType === 'all' || q.type === filterType)
    .sort((a, b) => a.orderNumber - b.orderNumber);

  return (
    <div className="queue-page">
      <div className="queue-header">
        <h1 className="page-title">📋 สถานะคิวงาน</h1>
        <p className="page-sub">ติดตามสถานะงานคอมมิชชั่นและออเดอร์ของคุณแบบ Real-time</p>
      </div>

      {/* Legend */}
      <div className="legend-bar card">
        <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>สถานะ:</span>
        {Object.entries(STATUS_MAP).map(([key, val]) => (
          <span key={key} className={`status-badge ${val.cls}`}>{val.icon} {val.label}</span>
        ))}
        <span style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span className="paid-badge">💰 จ่ายแล้ว</span>
          <span className="unpaid-badge">⏰ ยังไม่จ่าย</span>
        </span>
      </div>

      {/* Filter */}
      <div className="queue-filter">
        {['all','commission','item'].map((t) => (
          <button key={t} className={`cat-btn ${filterType === t ? 'active' : ''}`}
            onClick={() => setFilterType(t)}>
            {t === 'all' ? 'ทั้งหมด' : t === 'commission' ? '🎨 คอมมิชชั่น' : '🛒 ไอเทม'}
          </button>
        ))}
      </div>

      {/* Queue List */}
      <div className="queue-list">
        {sorted.length === 0 ? (
          <div className="empty-state card"><div style={{ fontSize: '3rem' }}>📭</div><p>ไม่มีรายการในคิว</p></div>
        ) : sorted.map((item) => {
          const s = STATUS_MAP[item.status] || STATUS_MAP['not-started'];
          const started = isStartDateReached(item.startDate);
          const typeIcon = item.type === 'commission' ? '🎨' : '🛒';
          return (
            <div key={item.id} className={`queue-card card ${item.status}`}>
              {/* Order # */}
              <div className="queue-number">
                <span className="order-num">#{item.orderNumber}</span>
                <span className="type-badge">{typeIcon}</span>
              </div>

              {/* Info */}
              <div className="queue-info">
                <div className="queue-title-row">
                  <h3 className="queue-customer">{item.customerName}</h3>
                  {/* Alternating white/black blinking dots when start date reached */}
                  {started && item.status !== 'completed' && item.status !== 'rejected' && (
                    <div className="start-dots" title="ถึงวันเริ่มงานแล้ว!">
                      <span className="start-dot white" />
                      <span className="start-dot black" />
                      <span className="start-dot white" />
                      <span className="start-dot black" />
                      <span className="start-dot white" />
                      <span className="start-label">ถึงกำหนดแล้ว!</span>
                    </div>
                  )}
                </div>
                <p className="queue-desc">{item.description}</p>
                {item.commissionImage && (
                  <div className="queue-img-preview">
                    <span>ภาพอ้างอิง: </span>
                    <span style={{ fontSize: '1.5rem' }}>{item.commissionImage}</span>
                  </div>
                )}
                <div className="queue-meta">
                  <span className="meta-tag">💰 ฿{item.price}</span>
                  <span className={item.paid ? 'paid-badge' : 'unpaid-badge'}>
                    {item.paid ? '✅ จ่ายแล้ว' : '⏰ ยังไม่จ่าย'}
                  </span>
                  <span className="meta-tag">
                    📅 {item.startDate ? new Date(item.startDate).toLocaleDateString('th-TH') : 'ไม่ระบุ'}
                  </span>
                </div>
              </div>

              {/* Status */}
              <div className="queue-status-col">
                <span className={`status-badge ${s.cls} big-badge`}>{s.icon} {s.label}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Commission Request Form for logged-in users */}
      {currentUser && <CommissionRequestForm />}
    </div>
  );
}

function CommissionRequestForm() {
  const { currentUser, submitCommissionRequest } = useAppStore();
  const [open, setOpen] = useState(false);
  const [desc, setDesc] = useState('');
  const [budget, setBudget] = useState('');
  const [img, setImg] = useState('');
  const [sent, setSent] = useState(false);

  const EMOJIS = ['🎨','👑','🐉','⚔️','🌊','✨','🌸','🦋','💎','🔮','🌙','⭐'];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!desc.trim()) return;
    submitCommissionRequest({ customerName: currentUser.username, description: desc, budget, commissionImage: img });
    setSent(true);
    setTimeout(() => { setSent(false); setOpen(false); setDesc(''); setBudget(''); setImg(''); }, 2500);
  };

  if (!open) return (
    <div style={{ textAlign: 'center', marginTop: '1rem' }}>
      <button className="btn btn-primary" onClick={() => setOpen(true)}>🎨 ส่งคำขอคอมมิชชั่นใหม่</button>
    </div>
  );

  return (
    <div className="commission-form card">
      <h3 style={{ color: 'var(--text-primary)', marginBottom: '1rem' }}>🎨 ส่งคำขอคอมมิชชั่น</h3>
      {sent ? (
        <div className="auth-success">✅ ส่งคำขอสำเร็จ! แอดมินจะติดต่อกลับเร็วๆ นี้</div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label className="field-label">รายละเอียดงาน *</label>
            <textarea className="input-field" rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="อธิบายงานที่ต้องการ..." required />
          </div>
          <div>
            <label className="field-label">งบประมาณ (฿)</label>
            <input className="input-field" type="number" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="0" />
          </div>
          <div>
            <label className="field-label">ภาพอ้างอิง (ใส่ URL, อัปโหลดรูป, หรือเลือก Emoji)</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="วาง URL รูปภาพที่นี่..." 
              value={img.startsWith('data:') ? '' : img} 
              onChange={(e) => setImg(e.target.value)} 
              style={{ marginBottom: '0.5rem' }}
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <input 
                type="file" 
                accept="image/*" 
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (ev) => setImg(ev.target.result);
                    reader.readAsDataURL(file);
                  }
                }}
                className="input-field"
                style={{ padding: '0.4rem', fontSize: '0.8rem' }}
              />
            </div>
            {img && (img.startsWith('http') || img.startsWith('data:')) && (
              <img src={img} alt="preview" style={{ maxHeight: '100px', borderRadius: '8px', marginBottom: '0.5rem' }} />
            )}
            <div className="emoji-ref-grid">
              {EMOJIS.map((e) => (
                <button key={e} type="button" className={`emoji-ref-btn ${img === e ? 'selected' : ''}`}
                  onClick={() => setImg(img === e ? '' : e)}>{e}</button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="submit" className="btn btn-primary">ส่งคำขอ</button>
            <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>ยกเลิก</button>
          </div>
        </form>
      )}
    </div>
  );
}
