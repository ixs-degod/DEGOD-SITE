import React, { useState } from 'react';
import { useAppStore } from '../store/useStore';
import { Search, ShoppingCart, Tag } from 'lucide-react';
import './ShopPage.css';

const CATEGORIES = ['ทั้งหมด', 'currency', 'weapon', 'armor', 'accessory', 'consumable'];
const CAT_LABELS = {
  'ทั้งหมด': 'ทั้งหมด', currency: '💰 สกุลเงิน', weapon: '⚔️ อาวุธ',
  armor: '🛡️ เกราะ', accessory: '💍 เครื่องประดับ', consumable: '🧪 ของใช้'
};

export default function ShopPage() {
  const { shopItems } = useAppStore();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ทั้งหมด');
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);

  const filtered = shopItems.filter((item) => {
    const matchCat = category === 'ทั้งหมด' || item.category === category;
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) return prev.map((c) => c.id === item.id ? { ...c, qty: c.qty + 1 } : c);
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const removeFromCart = (id) => setCart((prev) => prev.filter((c) => c.id !== id));
  const totalPrice = cart.reduce((sum, c) => sum + c.price * c.qty, 0);

  return (
    <div className="shop-page">
      <div className="shop-header">
        <h1 className="page-title">🏪 ร้านค้าไอเทม</h1>
        <p className="page-sub">ไอเทมเกมราคาพิเศษ คุณภาพดีเยี่ยม</p>
      </div>

      {/* Search & Filter */}
      <div className="shop-controls card">
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            id="shop-search"
            className="input-field search-input"
            placeholder="ค้นหาไอเทม..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="cat-filters">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              className={`cat-btn ${category === c ? 'active' : ''}`}
              onClick={() => setCategory(c)}
            >
              {CAT_LABELS[c]}
            </button>
          ))}
        </div>
      </div>

      <div className="shop-layout">
        {/* Item Grid */}
        <div className="items-grid">
          {filtered.length === 0 ? (
            <div className="empty-state card">
              <div style={{ fontSize: '3rem' }}>🔍</div>
              <p>ไม่พบไอเทมที่ค้นหา</p>
            </div>
          ) : (
            filtered.map((item) => (
              <div key={item.id} className="shop-item-card card">
                <div className="item-image">{item.image}</div>
                {item.badge && <span className="shop-badge">{item.badge}</span>}
                <div className="item-info">
                  <h3 className="item-name">{item.name}</h3>
                  <p className="item-desc">{item.description}</p>
                  <div className="item-footer">
                    <span className="shop-price">฿{item.price.toLocaleString()}</span>
                    <span className="item-stock">
                      <Tag size={12} /> เหลือ {item.stock}
                    </span>
                  </div>
                  <button
                    className="btn btn-primary add-cart-btn"
                    onClick={() => addToCart(item)}
                    disabled={item.stock === 0}
                  >
                    <ShoppingCart size={14} />
                    {item.stock === 0 ? 'หมด' : 'เพิ่มลงตะกร้า'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Cart Sidebar */}
        <div className={`cart-sidebar card ${cart.length > 0 ? 'visible' : ''}`}>
          <h3 className="cart-title">
            <ShoppingCart size={18} /> ตะกร้า
            <span className="cart-count">{cart.reduce((s, c) => s + c.qty, 0)}</span>
          </h3>
          {cart.length === 0 ? (
            <p className="cart-empty">ยังไม่มีสินค้าในตะกร้า</p>
          ) : (
            <>
              <div className="cart-items">
                {cart.map((c) => (
                  <div key={c.id} className="cart-item">
                    <span className="cart-item-icon">{c.image}</span>
                    <div className="cart-item-info">
                      <div className="cart-item-name">{c.name}</div>
                      <div className="cart-item-price">฿{c.price} × {c.qty}</div>
                    </div>
                    <button className="remove-btn" onClick={() => removeFromCart(c.id)}>✕</button>
                  </div>
                ))}
              </div>
              <div className="cart-total">
                <span>รวม</span>
                <span className="total-price">฿{totalPrice.toLocaleString()}</span>
              </div>
              <button className="btn btn-primary" style={{ width: '100%' }}>
                ติดต่อสั่งซื้อ
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
