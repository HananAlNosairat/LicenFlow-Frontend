import { useState } from 'react';
import Dashboard from './Dashboard';
import ApplicationsList from './ApplicationsList';
import PeopleList from './PeopleList';
import UsersList from './UsersList';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'applications':
        return <ApplicationsList />;
      case 'people':
        return <PeopleList />;
      case 'users':
        return <UsersList />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', direction: 'rtl', fontFamily: 'sans-serif' }}>
      {/* القائمة الجانبية Sidebar */}
      <div style={sidebarStyle}>
      <div style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '30px', color: '#fff', textAlign: 'center' }}>
   🚗 LicenFlow - TEST 2026
</div>
        <div style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '30px', color: '#fff', textAlign: 'center' }}>
          🚗 LicenFlow
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('dashboard')}
          style={activeTab === 'dashboard' ? activeBtnStyle : navBtnStyle}
        >
          📊 لوحة التحكم
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('applications')}
          style={activeTab === 'applications' ? activeBtnStyle : navBtnStyle}
        >
          📑 طلبات الرخص
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('people')}
          style={activeTab === 'people' ? activeBtnStyle : navBtnStyle}
        >
          👥 إدارة الأشخاص
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('users')}
          style={activeTab === 'users' ? activeBtnStyle : navBtnStyle}
        >
          🔐 إدارة المستخدمين
        </button>
      </div>

      {/* منطقة عرض المحتوى الرئيسي */}
      <div style={{ flex: 1, backgroundColor: '#f8fafc', overflowY: 'auto' }}>
        {renderContent()}
      </div>
    </div>
  );
}

const sidebarStyle = {
  width: '240px',
  backgroundColor: '#0f172a',
  padding: '20px 10px',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
};

const navBtnStyle = {
  padding: '12px 16px',
  backgroundColor: 'transparent',
  color: '#94a3b8',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  textAlign: 'right',
  fontSize: '14px',
};

const activeBtnStyle = {
  ...navBtnStyle,
  backgroundColor: '#0284c7',
  color: '#ffffff',
  fontWeight: 'bold',
};