import React, { useState, useRef, useEffect } from 'react';
import { useAppStore } from '../store/useStore';
import { MessageCircle, X, Send, Image as ImageIcon, Smile } from 'lucide-react';
import './ChatBubble.css';

const EMOJIS = ['😊','😂','❤️','👍','🔥','🎉','✨','💯','🙏','😍','😎','🤔','😅','💪','🎮','⚔️','🐉','🌊','🌟','💎'];

export default function ChatBubble() {
  const { currentUser, adminLoggedIn, sendChatMessage, chatRooms } = useAppStore();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [imgPreview, setImgPreview] = useState(null);
  const fileRef = useRef();
  const bottomRef = useRef();

  // Only show for logged-in customers (not admin)
  if (!currentUser || adminLoggedIn) return null;

  const userId = currentUser.username;
  const msgs = chatRooms[userId] || [];
  const unread = msgs.filter((m) => m.from === 'admin' && !m.read).length;

  useEffect(() => {
    if (open && bottomRef.current) bottomRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [msgs, open]);

  const handleSend = () => {
    if (!text.trim() && !imgPreview) return;
    sendChatMessage(userId, 'user', text.trim(), imgPreview);
    setText('');
    setImgPreview(null);
  };

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setImgPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } };

  return (
    <>
      {/* Floating Bubble Button */}
      <button className={`chat-fab ${open ? 'open' : ''}`} onClick={() => setOpen((v) => !v)}>
        {open ? <X size={22} /> : <MessageCircle size={22} />}
        {!open && unread > 0 && <span className="chat-unread">{unread}</span>}
      </button>

      {/* Chat Window */}
      {open && (
        <div className="chat-window card">
          <div className="chat-header">
            <div className="chat-header-info">
              <div className="chat-avatar">⚔️</div>
              <div>
                <div className="chat-name">DEGOD Admin</div>
                <div className="chat-status">🟢 Online</div>
              </div>
            </div>
            <button className="chat-close" onClick={() => setOpen(false)}><X size={16} /></button>
          </div>

          <div className="chat-messages">
            {msgs.length === 0 && (
              <div className="chat-empty">ส่งข้อความหาแอดมินได้เลย!</div>
            )}
            {msgs.map((m) => (
              <div key={m.id} className={`msg-row ${m.from === 'user' ? 'mine' : 'theirs'}`}>
                <div className="msg-bubble">
                  {m.text && <span>{m.text}</span>}
                  {m.image && <img src={m.image} alt="img" className="msg-img" />}
                  <span className="msg-time">{new Date(m.ts).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          {imgPreview && (
            <div className="img-preview-bar">
              <img src={imgPreview} alt="preview" />
              <button onClick={() => setImgPreview(null)}><X size={14} /></button>
            </div>
          )}

          {showEmoji && (
            <div className="emoji-picker">
              {EMOJIS.map((e) => (
                <button key={e} className="emoji-btn" onClick={() => { setText((t) => t + e); setShowEmoji(false); }}>{e}</button>
              ))}
            </div>
          )}

          <div className="chat-input-row">
            <button className="chat-tool-btn" onClick={() => setShowEmoji((v) => !v)}><Smile size={18} /></button>
            <button className="chat-tool-btn" onClick={() => fileRef.current?.click()}><ImageIcon size={18} /></button>
            <input type="file" accept="image/*" ref={fileRef} style={{ display: 'none' }} onChange={handleFile} />
            <input
              className="input-field chat-input"
              placeholder="พิมพ์ข้อความ..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKey}
            />
            <button className="btn btn-primary chat-send" onClick={handleSend}><Send size={16} /></button>
          </div>
        </div>
      )}
    </>
  );
}
