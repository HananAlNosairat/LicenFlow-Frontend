import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Login from './Login';

// 1. استدعاء المكونات
import Dashboard from './Dashboard';
import ApplicationsList from './ApplicationsList';
import PeopleList from './PeopleList';
import UsersList from './UsersList';

import RenewLicense from './RenewLicense';
import ReplacementLicense from './ReplacementLicense';
import IssueInternationalLicense from './InternationalLicenses';
import InternationalLicensesList from './InternationalLicensesList';
import DetainLicense from './DetainLicense';
import ReleaseLicense from './ReleaseLicense';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    // التحقق من وجود جلسة مسجلة سابقاً
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('currentUser');
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    setCurrentUser(null);
  };

  // إذا لم يقم المستخدم بتسجيل الدخول، يظهر نموذج Login
  if (!currentUser) {
    return <Login onLoginSuccess={(user) => setCurrentUser(user)} />;
  }

  return (
    <Router>
      <div 
        dir="rtl" 
        style={{ 
          display: 'flex', 
          minHeight: '100vh', 
          backgroundColor: '#f1f5f9', 
          fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif" 
        }}
      >
        {/* القائمة الجانبية */}
        <Sidebar />

        {/* منطقة المحتوى الرئيسية */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowX: 'hidden' }}>
          
          {/* شريط معلومات المستخدم والتنقل العلوي (Fixed Layout Header) */}
          <header 
            style={{ 
              backgroundColor: '#ffffff', 
              padding: '12px 28px', 
              borderBottom: '1px solid #e2e8f0', 
              display: 'flex', 
              justifyContent: 'space-between',              alignItems: 'center', 
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
              position: 'sticky',
              top: 0,
              zIndex: 10,
              direction: 'rtl'
            }}
          >
            {/* الجهة اليمنى: الصورة الرمزية واسم المستخدم */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div 
                style={{ 
                  width: '42px', 
                  height: '42px', 
                  borderRadius: '10px', 
                  backgroundColor: '#e0f2fe', 
                  color: '#0284c7', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  fontWeight: 'bold', 
                  fontSize: '18px',
                  flexShrink: 0
                }}
              >
                {(currentUser.userName || currentUser.UserName || 'U').charAt(0).toUpperCase()}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'right' }}>
                <span style={{ fontSize: '12px', color: '#64748b', lineHeight: '1.2' }}>مرحباً بك،</span>
                <strong style={{ fontSize: '15px', color: '#1e293b', marginTop: '2px' }}>
                  {currentUser.userName || currentUser.UserName}
                </strong>
              </div>
            </div>

            {/* الجهة اليسرى: زر تسجيل الخروج مع مساحة مستقلة تمنع التداخل */}
            <div>
              <button 
                onClick={handleLogout}
                style={{ 
                  backgroundColor: '#fff', 
                  color: '#ef4444', 
                  border: '1px solid #fca5a5', 
                  padding: '8px 16px', 
                  borderRadius: '8px', 
                  cursor: 'pointer', 
                  fontWeight: '600', 
                  fontSize: '13px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '6px',
                  transition: 'all 0.2s ease',
                  whiteSpace: 'nowrap'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = '#ef4444';
                  e.currentTarget.style.color = '#fff';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = '#fff';
                  e.currentTarget.style.color = '#ef4444';
                }}
              >
                <span>🚪</span>
                <span>تسجيل الخروج</span>
              </button>
            </div>
          </header>

          {/* محتوى الشاشات الرئيسي */}
          <main style={{ flex: 1, padding: '24px', maxWidth: '1400px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/applications" element={<ApplicationsList />} />
              <Route path="/people" element={<PeopleList />} />
              <Route path="/users" element={<UsersList />} />

              {/* خدمات الرخص */}
              <Route path="/licenses/renew" element={<RenewLicense />} />
              <Route path="/licenses/replacement" element={<ReplacementLicense />} />
              <Route path="/licenses/international/issue" element={<IssueInternationalLicense />} />
              <Route path="/licenses/international/list" element={<InternationalLicensesList />} />
              
              {/* الحجز وفك الحجز */}
              <Route path="/licenses/detain" element={<DetainLicense />} />
              <Route path="/licenses/release" element={<ReleaseLicense />} />

              {/* مسار احتياطي للصفحات غير الموجودة */}
              <Route 
                path="*" 
                element={
                  <div style={{ textAlign: 'center', marginTop: '80px', color: '#64748b' }}>
                    <h2 style={{ fontSize: '36px', marginBottom: '10px' }}>404</h2>
                    <p style={{ fontSize: '16px' }}>الصفحة المطلوب زيارتها غير موجودة أو تم نقلها.</p>
                  </div>
                } 
              />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}