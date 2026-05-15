import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useStore';
import {
  ShieldCheck, Plus, Trash2, Edit3, Save, X, Users,
  ShoppingBag, ListOrdered, Settings, Key, MessageCircle, Image as ImageIcon, Send, RefreshCw, Ban, Gift
} from 'lucide-react';
import './AdminDashboard.css';

const STATUS_OPTIONS = [
  { value: 'not-started', label: 'ยังไม่ทำ' },
  { value: 'waiting',     label: 'รอทำ' },
  { value: 'in-progress', label: 'ทำอยู่' },
  { value: 'completed',   label: 'เสร็จแล้ว' },
  { value: 'rejected',    label: 'ปฏิเสธ' },
];

const EMPTY_QUEUE = { customerName: '', description: '', status: 'not-started', startDate: '', price: '', type: 'commission', paid: false, commissionImage: '' };
const EMPTY_ITEM  = { name: '', description: '', price: '', category: 'weapon', stock: '', image: '⚔️', badge: '' };
const EMPTY_PORTFOLIO = { title: '', description: '', category: 'character', image: '🖼️', date: new Date().toISOString().split('T')[0] };

export default function AdminDashboard() {
  const navigate = useNavigate();
  const {
    adminLoggedIn, adminLogout,
    queueItems, addQueueItem, updateQueueItem, deleteQueueItem, toggleQueuePaid,
    shopItems, addShopItem, updateShopItem, deleteShopItem,
    customers, blacklistedDevices, blacklistDevice, unblacklistDevice,
    commissionRequests, updateCommissionStatus,
    chatRooms, sendChatMessage, markChatRead,
    portfolioItems, addPortfolioItem, deletePortfolioItem,
    adminCodes, generateAdminCode, deleteAdminCode, addAdminCode,
    giveawayPool, addGiveawayItem, deleteGiveawayItem,
    clearNotifications
  } = useAppStore();

  const [activeTab, setActiveTab] = useState('queue');
  
  // Forms
  const [editingQueue, setEditingQueue] = useState(null);
  const [queueForm, setQueueForm]  = useState(EMPTY_QUEUE);
  const [editingItem, setEditingItem] = useState(null);
  const [itemForm, setItemForm]    = useState(EMPTY_ITEM);
  const [editingPort, setEditingPort] = useState(null);
  const [portForm, setPortForm]    = useState(EMPTY_PORTFOLIO);
  const [giveawayForm, setGiveawayForm] = useState({ name: '', emoji: '🎁', rarity: 'common' });
  const [editingGiveaway, setEditingGiveaway] = useState(false);
  
  // Settings
  const [codeMsg, setCodeMsg]      = useState('');
  const [customCode, setCustomCode] = useState('');

  // Chat
  const [selectedChat, setSelectedChat] = useState(null);
  const [chatText, setChatText] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (selectedChat) {
      markChatRead(selectedChat);
      if (chatEndRef.current) chatEndRef.current.scrollIntoView();
    }
  }, [selectedChat, chatRooms]);

  if (!adminLoggedIn) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem' }}>
        <ShieldCheck size={48} style={{ color: 'var(--accent-primary)', marginBottom: '1rem' }} />
        <h2 style={{ color: 'var(--text-primary)' }}>ไม่มีสิทธิ์เข้าถึง</h2>
        <p style={{ color: 'var(--text-secondary)' }}>กรุณาเข้าสู่ระบบ Admin ก่อน</p>
        <button className="btn btn-primary" onClick={() => navigate('/admin-login')}>
          ไปหน้า Admin Login
        </button>
      </div>
    );
  }

  // --- Handlers ---
  const saveQueue = () => {
    if (!queueForm.customerName || !queueForm.description) return;
    if (editingQueue === 'new') addQueueItem(queueForm);
    else updateQueueItem(editingQueue, queueForm);
    setEditingQueue(null);
  };

  const saveItem = () => {
    if (!itemForm.name || !itemForm.price) return;
    const parsed = { ...itemForm, price: Number(itemForm.price), stock: Number(itemForm.stock) };
    if (editingItem === 'new') addShopItem(parsed);
    else updateShopItem(editingItem, parsed);
    setEditingItem(null);
  };

  const savePortfolio = () => {
    if (!portForm.title) return;
    if (editingPort === 'new') addPortfolioItem(portForm);
    setEditingPort(null);
  };

  const handleGenCode = () => {
    generateAdminCode();
    setCodeMsg('✅ สร้างรหัสใหม่สำเร็จ!');
    setTimeout(() => setCodeMsg(''), 3000);
  };

  const handleAddCustomCode = () => {
    if (!customCode.trim()) return;
    if (customCode.length < 4) {
      setCodeMsg('รหัสต้องมีอย่างน้อย 4 ตัวอักษร');
      return;
    }
    if (adminCodes.includes(customCode)) {
      setCodeMsg('มีรหัสนี้อยู่แล้วในระบบ');
      return;
    }
    addAdminCode(customCode.trim());
    setCustomCode('');
    setCodeMsg('✅ เพิ่มโค้ดสำเร็จ!');
    setTimeout(() => setCodeMsg(''), 3000);
  };

  const saveGiveaway = () => {
    if (!giveawayForm.name) return;
    addGiveawayItem(giveawayForm);
    setEditingGiveaway(false);
    setGiveawayForm({ name: '', emoji: '🎁', rarity: 'common' });
  };

  const handleSendChat = () => {
    if (!chatText.trim() || !selectedChat) return;
    sendChatMessage(selectedChat, 'admin', chatText.trim());
    setChatText('');
  };

  const TABS = [
    { key: 'queue', label: 'คิวงาน', icon: <ListOrdered size={16} /> },
    { key: 'commissions', label: 'คำขอวาด', icon: <ImageIcon size={16} /> },
    { key: 'shop',  label: 'ไอเทม',  icon: <ShoppingBag size={16} /> },
    { key: 'giveaway', label: 'กิจกรรม', icon: <Gift size={16} /> },
    { key: 'portfolio', label: 'ผลงาน', icon: <ImageIcon size={16} /> },
    { key: 'chat', label: 'แชท', icon: <MessageCircle size={16} /> },
    { key: 'users', label: 'สมาชิก & แบน', icon: <Users size={16} /> },
    { key: 'settings', label: 'ตั้งค่า', icon: <Settings size={16} /> },
  ];

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <h1 className="page-title"><ShieldCheck size={28} /> Admin Dashboard</h1>
          <p className="page-sub">จัดการคิว ไอเทม แชท และตั้งค่าระบบ</p>
        </div>
        <button className="btn btn-secondary" onClick={() => { adminLogout(); navigate('/'); }}>
          ออกจากระบบ
        </button>
      </div>

      <div className="admin-tabs">
        {TABS.map((t) => {
           let badge = 0;
           if (t.key === 'commissions') badge = commissionRequests.filter(r => r.status === 'pending').length;
           if (t.key === 'chat') {
             Object.values(chatRooms).forEach(msgs => {
               badge += msgs.filter(m => m.from === 'user' && !m.read).length;
             });
           }
           return (
            <button key={t.key} className={`admin-tab ${activeTab === t.key ? 'active' : ''}`}
              onClick={() => setActiveTab(t.key)}>
              {t.icon} {t.label}
              {badge > 0 && <span className="tab-badge">{badge}</span>}
            </button>
          )
        })}
      </div>

      {/* ── QUEUE TAB ── */}
      {activeTab === 'queue' && (
        <div className="tab-content">
          <div className="tab-actions">
            <h2 className="tab-title">จัดการคิวงาน ({queueItems.length})</h2>
            <button className="btn btn-primary" onClick={() => { setQueueForm(EMPTY_QUEUE); setEditingQueue('new'); }}>
              <Plus size={16} /> เพิ่มคิวใหม่
            </button>
          </div>

          {editingQueue && (
            <div className="form-modal card">
              <h3 className="form-title">{editingQueue === 'new' ? '➕ เพิ่มคิวใหม่' : '✏️ แก้ไขคิว'}</h3>
              <div className="form-grid">
                <div className="field-group">
                  <label className="field-label">ชื่อลูกค้า *</label>
                  <input className="input-field" value={queueForm.customerName} onChange={(e) => setQueueForm({...queueForm, customerName: e.target.value})} />
                </div>
                <div className="field-group">
                  <label className="field-label">ประเภท</label>
                  <select className="input-field" value={queueForm.type} onChange={(e) => setQueueForm({...queueForm, type: e.target.value})}>
                    <option value="commission">คอมมิชชั่น</option>
                    <option value="item">ไอเทม</option>
                  </select>
                </div>
                <div className="field-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="field-label">รายละเอียด *</label>
                  <textarea className="input-field" rows={2} value={queueForm.description} onChange={(e) => setQueueForm({...queueForm, description: e.target.value})} />
                </div>
                <div className="field-group">
                  <label className="field-label">สถานะ</label>
                  <select className="input-field" value={queueForm.status} onChange={(e) => setQueueForm({...queueForm, status: e.target.value})}>
                    {STATUS_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
                <div className="field-group">
                  <label className="field-label">ราคา (฿)</label>
                  <input type="number" className="input-field" value={queueForm.price} onChange={(e) => setQueueForm({...queueForm, price: e.target.value})} />
                </div>
                <div className="field-group">
                  <label className="field-label">📅 วันเริ่มงาน</label>
                  <input type="date" className="input-field" value={queueForm.startDate} onChange={(e) => setQueueForm({...queueForm, startDate: e.target.value})} />
                </div>
                 <div className="field-group">
                  <label className="field-label">สถานะการจ่ายเงิน</label>
                  <select className="input-field" value={queueForm.paid ? "true" : "false"} onChange={(e) => setQueueForm({...queueForm, paid: e.target.value === "true"})}>
                    <option value="false">ยังไม่จ่าย</option>
                    <option value="true">จ่ายแล้ว</option>
                  </select>
                </div>
              </div>
              <div className="form-actions">
                <button className="btn btn-primary" onClick={saveQueue}><Save size={16} /> บันทึก</button>
                <button className="btn btn-secondary" onClick={() => setEditingQueue(null)}><X size={16} /> ยกเลิก</button>
              </div>
            </div>
          )}

          <div className="data-table card">
            <table>
              <thead>
                <tr><th>#</th><th>ลูกค้า</th><th>รายละเอียด</th><th>สถานะ</th><th>เงิน</th><th>วันที่</th><th>จัดการ</th></tr>
              </thead>
              <tbody>
                {[...queueItems].sort((a,b) => a.orderNumber - b.orderNumber).map((item) => (
                  <tr key={item.id}>
                    <td><strong>#{item.orderNumber}</strong></td>
                    <td>{item.customerName}</td>
                    <td className="desc-cell">{item.description}</td>
                    <td>
                      <span className={`status-badge status-${item.status}`}>
                        {STATUS_OPTIONS.find(s => s.value === item.status)?.label || item.status}
                      </span>
                    </td>
                    <td>
                      <button className="icon-btn" onClick={() => toggleQueuePaid(item.id)} title="สลับสถานะจ่ายเงิน" style={{ width: 'auto', padding: '0 0.5rem' }}>
                        {item.paid ? <span className="paid-badge">จ่ายแล้ว</span> : <span className="unpaid-badge">ยังไม่จ่าย</span>}
                      </button>
                    </td>
                    <td>{item.startDate ? new Date(item.startDate).toLocaleDateString('th-TH') : '-'}</td>
                    <td>
                      <div className="row-actions">
                        <button className="icon-btn edit" onClick={() => { setQueueForm(item); setEditingQueue(item.id); }}><Edit3 size={14} /></button>
                        <button className="icon-btn delete" onClick={() => deleteQueueItem(item.id)}><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── COMMISSIONS TAB ── */}
      {activeTab === 'commissions' && (
        <div className="tab-content">
          <h2 className="tab-title">คำขอคอมมิชชั่นใหม่</h2>
          <div className="data-table card">
            <table>
              <thead><tr><th>วันที่</th><th>ลูกค้า</th><th>รายละเอียด</th><th>งบประมาณ</th><th>ภาพ</th><th>สถานะ</th><th>จัดการ</th></tr></thead>
              <tbody>
                {commissionRequests.length === 0 ? <tr><td colSpan={7} style={{textAlign:'center'}}>ไม่มีคำขอใหม่</td></tr> : 
                  [...commissionRequests].reverse().map(req => (
                  <tr key={req.id}>
                    <td>{new Date(req.createdAt).toLocaleDateString('th-TH')}</td>
                    <td><strong>{req.customerName}</strong></td>
                    <td className="desc-cell">{req.description}</td>
                    <td>฿{req.budget || '-'}</td>
                    <td style={{fontSize:'1.5rem'}}>{req.commissionImage}</td>
                    <td>
                      <span className={`status-badge ${req.status === 'pending' ? 'status-waiting' : req.status === 'accepted' ? 'status-completed' : 'status-rejected'}`}>
                        {req.status === 'pending' ? 'รอตรวจสอบ' : req.status === 'accepted' ? 'รับงานแล้ว' : 'ปฏิเสธ'}
                      </span>
                    </td>
                    <td>
                      {req.status === 'pending' && (
                        <div className="row-actions">
                          <button className="btn btn-sm btn-primary" onClick={() => {
                            updateCommissionStatus(req.id, 'accepted');
                            addQueueItem({
                              customerName: req.customerName, description: req.description,
                              price: req.budget, type: 'commission', status: 'waiting', paid: false, commissionImage: req.commissionImage
                            });
                          }}>รับงาน & นำเข้าคิว</button>
                          <button className="btn btn-sm btn-danger" onClick={() => updateCommissionStatus(req.id, 'rejected')}>ปฏิเสธ</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── CHAT TAB ── */}
      {activeTab === 'chat' && (
        <div className="tab-content">
          <h2 className="tab-title">แชทกับลูกค้า</h2>
          <div className="chat-dashboard card">
            <div className="chat-user-list">
              {Object.keys(chatRooms).length === 0 ? <p className="p-3 text-secondary">ไม่มีแชท</p> : 
                Object.entries(chatRooms).map(([user, msgs]) => {
                  const unread = msgs.filter(m => m.from === 'user' && !m.read).length;
                  const last = msgs[msgs.length - 1];
                  return (
                    <div key={user} className={`chat-user-item ${selectedChat === user ? 'active' : ''}`} onClick={() => setSelectedChat(user)}>
                      <div className="chat-user-name">{user} {unread > 0 && <span className="tab-badge">{unread}</span>}</div>
                      <div className="chat-user-last">{last ? (last.text || '📷 รูปภาพ') : ''}</div>
                    </div>
                  )
                })
              }
            </div>
            <div className="chat-area">
              {selectedChat ? (
                <>
                  <div className="chat-header">สนทนากับ <strong>{selectedChat}</strong></div>
                  <div className="chat-messages admin-chat-msgs">
                    {(chatRooms[selectedChat] || []).map(m => (
                      <div key={m.id} className={`msg-row ${m.from === 'admin' ? 'mine' : 'theirs'}`}>
                         <div className="msg-bubble">
                          {m.text && <span>{m.text}</span>}
                          {m.image && <img src={m.image} alt="img" className="msg-img" />}
                          <span className="msg-time">{new Date(m.ts).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                    ))}
                    <div ref={chatEndRef} />
                  </div>
                  <div className="chat-input-row" style={{borderTop:'1px solid var(--border-color)', padding:'1rem'}}>
                    <input className="input-field" value={chatText} onChange={e => setChatText(e.target.value)} 
                      onKeyDown={e => e.key === 'Enter' && handleSendChat()} placeholder="พิมพ์ข้อความตอบกลับ..." />
                    <button className="btn btn-primary" onClick={handleSendChat}><Send size={16} /></button>
                  </div>
                </>
              ) : (
                <div className="chat-empty">เลือกแชทเพื่อเริ่มสนทนา</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── PORTFOLIO TAB ── */}
      {activeTab === 'portfolio' && (
        <div className="tab-content">
          <div className="tab-actions">
            <h2 className="tab-title">จัดการผลงาน ({portfolioItems.length})</h2>
            <button className="btn btn-primary" onClick={() => { setPortForm(EMPTY_PORTFOLIO); setEditingPort('new'); }}>
              <Plus size={16} /> เพิ่มผลงาน
            </button>
          </div>
          {editingPort && (
            <div className="form-modal card">
              <h3 className="form-title">➕ เพิ่มผลงานใหม่</h3>
              <div className="form-grid">
                <div className="field-group">
                  <label className="field-label">ชื่องาน *</label>
                  <input className="input-field" value={portForm.title} onChange={e => setPortForm({...portForm, title: e.target.value})} />
                </div>
                <div className="field-group">
                  <label className="field-label">หมวดหมู่</label>
                  <select className="input-field" value={portForm.category} onChange={e => setPortForm({...portForm, category: e.target.value})}>
                    {['character', 'banner', 'logo', 'illustration', 'other'].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="field-group">
                  <label className="field-label">ภาพ (Emoji / URL)</label>
                  <input className="input-field" value={portForm.image} onChange={e => setPortForm({...portForm, image: e.target.value})} />
                </div>
                <div className="field-group">
                  <label className="field-label">วันที่วาด</label>
                  <input type="date" className="input-field" value={portForm.date} onChange={e => setPortForm({...portForm, date: e.target.value})} />
                </div>
                <div className="field-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="field-label">รายละเอียด</label>
                  <textarea className="input-field" rows={2} value={portForm.description} onChange={e => setPortForm({...portForm, description: e.target.value})} />
                </div>
              </div>
              <div className="form-actions">
                <button className="btn btn-primary" onClick={savePortfolio}><Save size={16} /> บันทึก</button>
                <button className="btn btn-secondary" onClick={() => setEditingPort(null)}><X size={16} /> ยกเลิก</button>
              </div>
            </div>
          )}
          <div className="data-table card">
            <table>
              <thead><tr><th>ภาพ</th><th>ชื่องาน</th><th>หมวด</th><th>วันที่</th><th>จัดการ</th></tr></thead>
              <tbody>
                {portfolioItems.map(item => (
                  <tr key={item.id}>
                    <td style={{fontSize:'1.5rem'}}>{item.image}</td>
                    <td><strong>{item.title}</strong></td>
                    <td><span className="cat-chip">{item.category}</span></td>
                    <td>{new Date(item.date).toLocaleDateString('th-TH')}</td>
                    <td>
                      <button className="icon-btn delete" onClick={() => deletePortfolioItem(item.id)}><Trash2 size={14} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── SHOP TAB ── */}
      {activeTab === 'shop' && (
        <div className="tab-content">
          <div className="tab-actions">
            <h2 className="tab-title">จัดการไอเทม ({shopItems.length})</h2>
            <button className="btn btn-primary" onClick={() => { setItemForm(EMPTY_ITEM); setEditingItem('new'); }}><Plus size={16} /> เพิ่มไอเทม</button>
          </div>
           {editingItem && (
            <div className="form-modal card">
              <h3 className="form-title">{editingItem === 'new' ? '➕ เพิ่มไอเทม' : '✏️ แก้ไขไอเทม'}</h3>
              <div className="form-grid">
                <div className="field-group">
                  <label className="field-label">ชื่อไอเทม *</label>
                  <input className="input-field" value={itemForm.name}
                    onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })} placeholder="ชื่อ" />
                </div>
                <div className="field-group">
                  <label className="field-label">Icon (Emoji หรือ URL)</label>
                  <input className="input-field" value={itemForm.image}
                    onChange={(e) => setItemForm({ ...itemForm, image: e.target.value })} placeholder="⚔️" />
                </div>
                <div className="field-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="field-label">คำอธิบาย</label>
                  <textarea className="input-field" rows={2} value={itemForm.description}
                    onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })} />
                </div>
                <div className="field-group">
                  <label className="field-label">ราคา (฿) *</label>
                  <input type="number" className="input-field" value={itemForm.price}
                    onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })} placeholder="0" />
                </div>
                <div className="field-group">
                  <label className="field-label">จำนวนสต็อก</label>
                  <input type="number" className="input-field" value={itemForm.stock}
                    onChange={(e) => setItemForm({ ...itemForm, stock: e.target.value })} placeholder="0" />
                </div>
                <div className="field-group">
                  <label className="field-label">หมวดหมู่</label>
                  <select className="input-field" value={itemForm.category}
                    onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })}>
                    {['currency','weapon','armor','accessory','consumable'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="field-group">
                  <label className="field-label">Badge (ไม่บังคับ)</label>
                  <input className="input-field" value={itemForm.badge}
                    onChange={(e) => setItemForm({ ...itemForm, badge: e.target.value })} placeholder="ขายดี, หายาก..." />
                </div>
              </div>
              <div className="form-actions">
                <button className="btn btn-primary" onClick={saveItem}><Save size={16} /> บันทึก</button>
                <button className="btn btn-secondary" onClick={() => setEditingItem(null)}><X size={16} /> ยกเลิก</button>
              </div>
            </div>
          )}

          <div className="data-table card">
            <table>
              <thead>
                <tr><th>Icon</th><th>ชื่อ</th><th>หมวด</th><th>ราคา</th><th>สต็อก</th><th>Badge</th><th>จัดการ</th></tr>
              </thead>
              <tbody>
                {shopItems.map((item) => (
                  <tr key={item.id}>
                    <td style={{ fontSize: '1.5rem' }}>
                      {item.image.startsWith('http') || item.image.startsWith('data:') ? <img src={item.image} alt={item.name} style={{height:'30px'}}/> : item.image}
                    </td>
                    <td><strong>{item.name}</strong></td>
                    <td><span className="cat-chip">{item.category}</span></td>
                    <td>฿{Number(item.price).toLocaleString()}</td>
                    <td>{item.stock}</td>
                    <td>{item.badge || '-'}</td>
                    <td>
                      <div className="row-actions">
                        <button className="icon-btn edit" onClick={() => { setItemForm(item); setEditingItem(item.id); }}><Edit3 size={14} /></button>
                        <button className="icon-btn delete" onClick={() => deleteShopItem(item.id)}><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── GIVEAWAY TAB ── */}
      {activeTab === 'giveaway' && (
        <div className="tab-content">
          <div className="tab-actions">
            <h2 className="tab-title">จัดการของรางวัลกิจกรรม ({giveawayPool.length})</h2>
            <button className="btn btn-primary" onClick={() => setEditingGiveaway(true)}>
              <Plus size={16} /> เพิ่มของรางวัล
            </button>
          </div>

          {editingGiveaway && (
            <div className="form-modal card">
              <h3 className="form-title">➕ เพิ่มของรางวัลในบ่อสุ่ม</h3>
              <div className="form-grid">
                <div className="field-group">
                  <label className="field-label">ชื่อของรางวัล *</label>
                  <input className="input-field" value={giveawayForm.name} onChange={e => setGiveawayForm({...giveawayForm, name: e.target.value})} />
                </div>
                <div className="field-group">
                  <label className="field-label">Emoji *</label>
                  <input className="input-field" value={giveawayForm.emoji} onChange={e => setGiveawayForm({...giveawayForm, emoji: e.target.value})} />
                </div>
                <div className="field-group">
                  <label className="field-label">ระดับความหายาก</label>
                  <select className="input-field" value={giveawayForm.rarity} onChange={e => setGiveawayForm({...giveawayForm, rarity: e.target.value})}>
                    <option value="common">ปกติ (Common)</option>
                    <option value="rare">หายาก (Rare)</option>
                    <option value="legendary">ตำนาน (Legendary)</option>
                    <option value="miss">เสียใจด้วย (เกลือ)</option>
                  </select>
                </div>
              </div>
              <div className="form-actions">
                <button className="btn btn-primary" onClick={saveGiveaway}><Save size={16} /> บันทึก</button>
                <button className="btn btn-secondary" onClick={() => setEditingGiveaway(false)}><X size={16} /> ยกเลิก</button>
              </div>
            </div>
          )}

          <div className="data-table card">
            <table>
              <thead><tr><th>Emoji</th><th>ชื่อของรางวัล</th><th>ระดับ</th><th>จัดการ</th></tr></thead>
              <tbody>
                {giveawayPool.map(item => (
                  <tr key={item.id}>
                    <td style={{fontSize:'1.5rem'}}>{item.emoji}</td>
                    <td><strong>{item.name}</strong></td>
                    <td>
                      <span className="cat-chip" style={{
                        borderColor: item.rarity === 'legendary' ? '#ffd700' : item.rarity === 'rare' ? '#38bdf8' : 'var(--border-color)',
                        color: item.rarity === 'legendary' ? '#ffd700' : item.rarity === 'rare' ? '#38bdf8' : 'var(--text-secondary)'
                      }}>
                        {item.rarity}
                      </span>
                    </td>
                    <td>
                      <button className="icon-btn delete" onClick={() => deleteGiveawayItem(item.id)}><Trash2 size={14} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── USERS & BANS TAB ── */}
      {activeTab === 'users' && (
        <div className="tab-content">
          <h2 className="tab-title">สมาชิกทั้งหมด ({customers.length})</h2>
          <div className="data-table card">
            <table>
              <thead><tr><th>#</th><th>ชื่อผู้ใช้</th><th>Device ID</th><th>วันที่สมัคร</th><th>สถานะ</th><th>จัดการแบน</th></tr></thead>
              <tbody>
                {customers.length === 0 ? <tr><td colSpan={6} style={{textAlign:'center'}}>ยังไม่มีสมาชิก</td></tr> : 
                  customers.map((u, i) => {
                    const isBanned = blacklistedDevices.includes(u.deviceId);
                    return (
                    <tr key={u.id} style={{ opacity: isBanned ? 0.6 : 1 }}>
                      <td>{i + 1}</td>
                      <td><strong>{u.username}</strong></td>
                      <td><code className="code-chip">{u.deviceId}</code></td>
                      <td>{new Date(u.createdAt).toLocaleDateString('th-TH')}</td>
                      <td>
                        {isBanned ? <span className="status-badge status-rejected">แบนแล้ว</span> : <span className="status-badge status-completed">ปกติ</span>}
                      </td>
                      <td>
                        {isBanned ? (
                           <button className="btn btn-sm btn-primary" onClick={() => unblacklistDevice(u.deviceId)}>ปลดแบน</button>
                        ) : (
                           <button className="btn btn-sm btn-danger" onClick={() => {
                             if(window.confirm(`แบนอุปกรณ์ของ ${u.username} แน่ใจหรือไม่?`)) blacklistDevice(u.deviceId);
                           }}><Ban size={14} /> แบนเครื่อง</button>
                        )}
                      </td>
                    </tr>
                  )})}
              </tbody>
            </table>
          </div>
          
           <h2 className="tab-title" style={{marginTop:'1rem'}}>อุปกรณ์ที่ถูกแบน ({blacklistedDevices.length})</h2>
           <div className="card">
             {blacklistedDevices.length === 0 ? <p className="text-secondary">ไม่มีอุปกรณ์ที่ถูกแบน</p> : 
              <div style={{display:'flex', gap:'0.5rem', flexWrap:'wrap'}}>
                {blacklistedDevices.map(id => (
                  <div key={id} className="code-chip" style={{display:'flex', alignItems:'center', gap:'0.5rem'}}>
                    {id}
                    <button className="icon-btn" style={{width:'20px', height:'20px'}} onClick={() => unblacklistDevice(id)}><X size={12}/></button>
                  </div>
                ))}
              </div>
             }
           </div>
        </div>
      )}

      {/* ── SETTINGS TAB ── */}
      {activeTab === 'settings' && (
        <div className="tab-content">
          <h2 className="tab-title">ตั้งค่าระบบ</h2>
          
          <div className="settings-card card" style={{marginBottom:'1rem'}}>
            <div className="settings-icon"><Key size={24} /></div>
            <h3>จัดการโค้ด Admin</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>โค้ดด้านล่างนี้สามารถใช้เพื่อเข้าสู่ระบบ Admin ได้ทั้งหมด (ส่งโค้ดให้เพื่อนเพื่อทำงานร่วมกัน)</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
              {adminCodes.map((c, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-secondary)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <code style={{ fontSize: '1.1rem', color: 'var(--accent-secondary)', fontWeight: 'bold' }}>{c}</code>
                  {adminCodes.length > 1 && (
                    <button className="btn btn-sm btn-danger" onClick={() => { if(window.confirm('ลบโค้ดนี้?')) deleteAdminCode(c); }}>ลบ</button>
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
              <input type="text" className="input-field" placeholder="พิมพ์โค้ดของคุณเอง..." value={customCode} onChange={e => setCustomCode(e.target.value)} style={{ flex: 1, minWidth: '200px' }} />
              <button className="btn btn-primary" onClick={handleAddCustomCode}>
                <Plus size={16} /> เพิ่มโค้ด
              </button>
              <button className="btn btn-secondary" onClick={handleGenCode}>
                <RefreshCw size={16} /> สุ่มโค้ด
              </button>
            </div>
            {codeMsg && <div className={codeMsg.includes('✅') ? 'auth-success' : 'auth-error'} style={{ marginTop: '0.5rem' }}>{codeMsg}</div>}
          </div>

          <div className="settings-card card">
            <div className="settings-icon" style={{background:'#dc143c'}}><Trash2 size={24} /></div>
            <h3>ระบบแจ้งเตือน</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>ล้างประวัติการแจ้งเตือนทั้งหมดในระบบ (ที่แสดงในไอคอนกระดิ่ง)</p>
            <button className="btn btn-danger" style={{width:'fit-content'}} onClick={() => {
              if(window.confirm('ล้างการแจ้งเตือนทั้งหมด?')) clearNotifications();
            }}>ล้างการแจ้งเตือน</button>
          </div>
        </div>
      )}
    </div>
  );
}
