import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const genId = () => Math.random().toString(36).substr(2, 9);

// Generate a device fingerprint stored in localStorage
const getDeviceId = () => {
  let id = localStorage.getItem('degod-device-id');
  if (!id) {
    id = 'dev-' + Math.random().toString(36).substr(2, 16);
    localStorage.setItem('degod-device-id', id);
  }
  return id;
};

export const useAppStore = create(
  persist(
    (set, get) => ({
      // ── Theme ──────────────────────────────────────────
      theme: 'god-demon',
      setTheme: (theme) => set({ theme }),

      // ── Admin Auth ─────────────────────────────────────
      adminLoggedIn: false,
      adminCodes: ['DEGOD2025'], // Array of valid admin codes
      adminLogin: (code) => {
        if (get().adminCodes.includes(code)) { set({ adminLoggedIn: true }); return true; }
        return false;
      },
      adminLogout: () => set({ adminLoggedIn: false }),
      generateAdminCode: () => {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        const code = Array.from({ length: 12 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
        set((s) => ({ adminCodes: [...s.adminCodes, code] }));
        return code;
      },
      deleteAdminCode: (code) => {
        set((s) => ({ adminCodes: s.adminCodes.filter(c => c !== code) }));
      },
      addAdminCode: (code) => {
        if (code && !get().adminCodes.includes(code)) {
          set((s) => ({ adminCodes: [...s.adminCodes, code] }));
        }
      },

      // ── Customer Auth ──────────────────────────────────
      currentUser: null,
      customers: [],
      blacklistedDevices: [], // array of device IDs
      registerCustomer: (username, password) => {
        const deviceId = getDeviceId();
        if (get().blacklistedDevices.includes(deviceId))
          return { success: false, message: 'อุปกรณ์นี้ถูกแบนจากระบบ' };
        if (get().customers.find((c) => c.username === username))
          return { success: false, message: 'ชื่อผู้ใช้นี้มีอยู่แล้ว' };
        const newUser = { id: genId(), username, password, deviceId, createdAt: new Date().toISOString() };
        set({ customers: [...get().customers, newUser], currentUser: newUser });
        return { success: true };
      },
      loginCustomer: (username, password) => {
        const deviceId = getDeviceId();
        if (get().blacklistedDevices.includes(deviceId))
          return { success: false, message: 'อุปกรณ์นี้ถูกแบนจากระบบ' };
        const user = get().customers.find((c) => c.username === username && c.password === password);
        if (user) { set({ currentUser: user }); return { success: true }; }
        return { success: false, message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' };
      },
      logoutCustomer: () => set({ currentUser: null }),
      blacklistDevice: (deviceId) => {
        if (!get().blacklistedDevices.includes(deviceId))
          set({ blacklistedDevices: [...get().blacklistedDevices, deviceId] });
      },
      unblacklistDevice: (deviceId) =>
        set({ blacklistedDevices: get().blacklistedDevices.filter((d) => d !== deviceId) }),

      // ── Customer Notifications ─────────────────────────
      customerNotifications: {}, // { username: [{ id, message, seen, ts }] }
      addCustomerNotification: (username, message) => {
        const notif = { id: genId(), message, seen: false, ts: Date.now() };
        set((s) => ({
          customerNotifications: {
            ...s.customerNotifications,
            [username]: [notif, ...(s.customerNotifications[username] || [])].slice(0, 20)
          }
        }));
      },
      markCustomerNotifSeen: (username) => {
        set((s) => ({
          customerNotifications: {
            ...s.customerNotifications,
            [username]: (s.customerNotifications[username] || []).map(n => ({ ...n, seen: true }))
          }
        }));
      },

      // ── Queue ──────────────────────────────────────────
      queueItems: [
        {
          id: genId(), orderNumber: 1, customerName: 'ลูกค้าตัวอย่าง 1',
          description: 'คอมมิชชั่น Character Art ตัวละครหลัก',
          status: 'in-progress', startDate: new Date().toISOString().split('T')[0],
          createdAt: new Date().toISOString(), price: '500', type: 'commission',
          paid: true, images: [], commissionImage: null,
        },
        {
          id: genId(), orderNumber: 2, customerName: 'ลูกค้าตัวอย่าง 2',
          description: 'สั่งซื้อ Gold Pack x500',
          status: 'waiting', startDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
          createdAt: new Date().toISOString(), price: '299', type: 'item',
          paid: false, images: [], commissionImage: null,
        },
        {
          id: genId(), orderNumber: 3, customerName: 'ลูกค้าตัวอย่าง 3',
          description: 'คอมมิชชั่น Banner Design',
          status: 'completed', startDate: new Date(Date.now() - 86400000 * 3).toISOString().split('T')[0],
          createdAt: new Date().toISOString(), price: '800', type: 'commission',
          paid: true, images: [], commissionImage: null,
        },
      ],
      addQueueItem: (item) =>
        set((state) => {
          const maxOrder = state.queueItems.reduce((m, i) => Math.max(m, i.orderNumber), 0);
          return { queueItems: [...state.queueItems, { ...item, id: genId(), orderNumber: maxOrder + 1, createdAt: new Date().toISOString(), paid: false, images: [] }] };
        }),
      updateQueueItem: (id, updates) => {
        set((state) => {
          const item = state.queueItems.find(i => i.id === id);
          if (item && updates.status === 'completed' && item.status !== 'completed') {
            // Trigger customer notification when work is done
            get().addCustomerNotification(item.customerName, `🎉 งานของคุณ (คิว #${item.orderNumber}) เสร็จเรียบร้อยแล้ว!`);
          }
          return { queueItems: state.queueItems.map((i) => (i.id === id ? { ...i, ...updates } : i)) };
        });
      },
      deleteQueueItem: (id) =>
        set((state) => ({ queueItems: state.queueItems.filter((i) => i.id !== id) })),
      toggleQueuePaid: (id) =>
        set((state) => ({ queueItems: state.queueItems.map((i) => i.id === id ? { ...i, paid: !i.paid } : i) })),

      // ── Shop Items ─────────────────────────────────────
      shopItems: [
        { id: genId(), name: 'Gold Coin Pack', description: 'เหรียญทองสำหรับซื้อไอเทมในเกม จำนวน 500 เหรียญ', price: 299, category: 'currency', stock: 999, image: '🪙', badge: 'ขายดี' },
        { id: genId(), name: 'Dragon Sword', description: 'ดาบมังกรพลังสูง หายากมาก เฉพาะในร้านนี้', price: 1500, category: 'weapon', stock: 5, image: '⚔️', badge: 'หายาก' },
        { id: genId(), name: 'Healing Potion x10', description: 'ยาฟื้นฟูพลังงาน แพ็ค 10 ชิ้น', price: 150, category: 'consumable', stock: 50, image: '🧪', badge: null },
        { id: genId(), name: 'Divine Armor', description: 'เกราะศักดิ์สิทธิ์จากอาณาจักรเทพเจ้า', price: 2200, category: 'armor', stock: 3, image: '🛡️', badge: 'พรีเมียม' },
        { id: genId(), name: 'Shadow Ring', description: 'แหวนเงาปริศนา เพิ่มพลังโจมตีในความมืด', price: 890, category: 'accessory', stock: 12, image: '💍', badge: null },
        { id: genId(), name: 'Phoenix Feather', description: 'ขนนกฟีนิกซ์ ใช้ฟื้นคืนชีพหนึ่งครั้ง', price: 3000, category: 'consumable', stock: 2, image: '🪶', badge: 'หายากมาก' },
      ],
      addShopItem: (item) => set((s) => ({ shopItems: [...s.shopItems, { ...item, id: genId() }] })),
      updateShopItem: (id, updates) => set((s) => ({ shopItems: s.shopItems.map((i) => i.id === id ? { ...i, ...updates } : i) })),
      deleteShopItem: (id) => set((s) => ({ shopItems: s.shopItems.filter((i) => i.id !== id) })),

      // ── Commission Requests ────────────────────────────
      commissionRequests: [],
      submitCommissionRequest: (req) => {
        const newReq = { ...req, id: genId(), createdAt: new Date().toISOString(), status: 'pending' };
        set((s) => ({ commissionRequests: [...s.commissionRequests, newReq] }));
        // Trigger admin notification
        get().addNotification({ type: 'commission', message: `📝 ${req.customerName} ส่งคำขอคอมมิชชั่นใหม่!`, id: genId() });
        return newReq;
      },
      submitOrderRequest: (order) => {
        get().addNotification({ type: 'order', message: `🛒 ${order.customerName} สั่งซื้อ ${order.itemName}!`, id: genId() });
      },
      updateCommissionStatus: (id, status) =>
        set((s) => ({ commissionRequests: s.commissionRequests.map((r) => r.id === id ? { ...r, status } : r) })),

      // ── Chat ───────────────────────────────────────────
      chatRooms: {}, // { userId: [{ id, from:'user'|'admin', text, image, ts }] }
      sendChatMessage: (userId, from, text, image = null) => {
        const msg = { id: genId(), from, text, image, ts: Date.now(), read: from === 'admin' };
        set((s) => ({
          chatRooms: { ...s.chatRooms, [userId]: [...(s.chatRooms[userId] || []), msg] }
        }));
        if (from === 'user') {
          get().addNotification({ type: 'chat', message: `💬 ${userId} ส่งข้อความใหม่`, id: genId(), userId });
        }
      },
      markChatRead: (userId) =>
        set((s) => ({
          chatRooms: {
            ...s.chatRooms,
            [userId]: (s.chatRooms[userId] || []).map((m) => ({ ...m, read: true }))
          }
        })),

      // ── Admin Notifications ────────────────────────────
      notifications: [],
      addNotification: (notif) =>
        set((s) => ({ notifications: [{ ...notif, ts: Date.now(), seen: false }, ...s.notifications].slice(0, 50) })),
      markNotifSeen: () =>
        set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, seen: true })) })),
      clearNotifications: () => set({ notifications: [] }),

      // ── Portfolio ──────────────────────────────────────
      portfolioItems: [
        { id: genId(), title: 'Character Design - Luna', category: 'character', image: '🌙', description: 'ออกแบบตัวละครแฟนตาซี', date: '2025-04-01' },
        { id: genId(), title: 'Banner - Dragon Guild', category: 'banner', image: '🐉', description: 'แบนเนอร์เกิลด์มังกร', date: '2025-03-15' },
        { id: genId(), title: 'Logo - Demon King', category: 'logo', image: '👿', description: 'ออกแบบโลโก้ราชาปีศาจ', date: '2025-03-01' },
      ],
      addPortfolioItem: (item) => set((s) => ({ portfolioItems: [...s.portfolioItems, { ...item, id: genId() }] })),
      deletePortfolioItem: (id) => set((s) => ({ portfolioItems: s.portfolioItems.filter((i) => i.id !== id) })),

      // ── Giveaway ───────────────────────────────────────
      giveawayPool: [
        { id: genId(), name: 'Gold Pack x100', emoji: '🪙', rarity: 'common' },
        { id: genId(), name: 'Dragon Sword Shard', emoji: '⚔️', rarity: 'rare' },
        { id: genId(), name: 'Healing Potion x5', emoji: '🧪', rarity: 'common' },
        { id: genId(), name: 'Phoenix Feather', emoji: '🪶', rarity: 'legendary' },
        { id: genId(), name: 'Shadow Ring', emoji: '💍', rarity: 'rare' },
        { id: genId(), name: 'Better Luck Next Time', emoji: '🎲', rarity: 'miss' },
      ],
      giveawayHistory: [],
      spinGiveaway: (username) => {
        const pool = get().giveawayPool;
        const weights = { common: 50, rare: 30, legendary: 5, miss: 15 };
        const weighted = pool.flatMap((i) => Array(weights[i.rarity] || 10).fill(i));
        const result = weighted[Math.floor(Math.random() * weighted.length)];
        const entry = { id: genId(), username, result, ts: Date.now() };
        set((s) => ({ giveawayHistory: [entry, ...s.giveawayHistory].slice(0, 100) }));
        return result;
      },
      setGiveawayPool: (pool) => set({ giveawayPool: pool }),
      addGiveawayItem: (item) => set((s) => ({ giveawayPool: [...s.giveawayPool, { ...item, id: genId() }] })),
      deleteGiveawayItem: (id) => set((s) => ({ giveawayPool: s.giveawayPool.filter(i => i.id !== id) })),
    }),
    {
      name: 'degod-storage-v2',
      partialize: (s) => ({
        theme: s.theme,
        adminLoggedIn: s.adminLoggedIn,
        adminCodes: s.adminCodes,
        currentUser: s.currentUser,
        customers: s.customers,
        blacklistedDevices: s.blacklistedDevices,
        customerNotifications: s.customerNotifications,
        queueItems: s.queueItems,
        shopItems: s.shopItems,
        commissionRequests: s.commissionRequests,
        chatRooms: s.chatRooms,
        notifications: s.notifications,
        portfolioItems: s.portfolioItems,
        giveawayPool: s.giveawayPool,
        giveawayHistory: s.giveawayHistory,
      }),
    }
  )
);

export { getDeviceId };
