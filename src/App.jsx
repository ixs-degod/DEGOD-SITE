import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useAppStore } from './store/useStore';
import Navbar from './components/Navbar';
import AdminNotificationToast from './components/AdminNotificationToast';
import CustomerNotificationToast from './components/CustomerNotificationToast';
import ChatBubble from './components/ChatBubble';
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import QueuePage from './pages/QueuePage';
import AuthPage from './pages/AuthPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboard from './pages/AdminDashboard';
import PortfolioPage from './pages/PortfolioPage';
import GiveawayPage from './pages/GiveawayPage';
import './index.css';

export default function App() {
  const { theme } = useAppStore();

  return (
    <div data-theme={theme}>
      <div className="theme-bg-wrapper">
        <BrowserRouter>
          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1rem 1.5rem' }}>
            <Navbar />
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/queue" element={<QueuePage />} />
              <Route path="/portfolio" element={<PortfolioPage />} />
              <Route path="/giveaway" element={<GiveawayPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/admin-login" element={<AdminLoginPage />} />
              <Route path="/admin" element={<AdminDashboard />} />
            </Routes>
          </div>
          {/* Global floating components */}
          <AdminNotificationToast />
          <CustomerNotificationToast />
          <ChatBubble />
        </BrowserRouter>
      </div>
    </div>
  );
}
