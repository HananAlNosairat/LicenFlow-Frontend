import { useState } from 'react';
import Dashboard from './Dashboard';
import ApplicationsList from './ApplicationsList';
import PeopleList from './PeopleList';
import UsersList from './UsersList';
import ReplacementLicense from './ReplacementLicense';
import RenewLicense from './RenewLicense';
import InternationalLicenses from './InternationalLicenses';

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
      case 'renew':
        return <RenewLicense />;
      case 'replacement':
        return <ReplacementLicense />;
      case 'international':
        return <InternationalLicenses />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', direction: 'rtl', fontFamily: 'system-ui, sans-serif' }}>
      
      {/* القائمة الجانبية Sidebar */}
      <aside style={sidebarStyle}>
        
        {/* شعار التطبيق */}
        <div style={brandStyle}>
          🚗 LicenFlow
        </div>

        {/* قسم الشاشات الرئيسية */}
        <div style={sectionLabelStyle}>الرئيسية</div>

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

        {/* قسم خدمات الرخص */}
        <div style={{ ...sectionLabelStyle, marginTop: '16px' }}>خدمات الرخص</div>

        <button
          type="button"
          onClick={() => setActiveTab('renew')}
          style={activeTab === 'renew' ? activeBtnStyle : navBtnStyle}
        >
          🔄 تجديد رخصة قيادة
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('replacement')}
          style={activeTab === 'replacement' ? activeBtnStyle : navBtnStyle}
        >
          📋 بدل (تالف / ضائع)
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('international')}
          style={activeTab === 'international' ? activeBtnStyle : navBtnStyle}
        >
          🌐 رخص قيادة دولية
        </button>

      </aside>

      {/* منطقة عرض المحتوى الرئيسي */}
      <main style={{ flex: 1, backgroundColor: '#f8fafc', overflowY: 'auto', padding: '24px' }}>
        {renderContent()}
      </main>

    </div>
  );
}

// 🎨 التنسيقات (Styles)
const sidebarStyle = {
  width: '250px',
  backgroundColor: '#0f172a',
  padding: '24px 12px',
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
  boxShadow: '2px 0 8px rgba(0,0,0,0.1)'
};

const brandStyle = {
  fontSize: '22px',
  fontWeight: 'bold',
  marginBottom: '24px',
  color: '#38bdf8',
  textAlign: 'center',
  letterSpacing: '0.5px'
};

const sectionLabelStyle = {
  color: '#64748b',
  fontSize: '11px',
  fontWeight: 'bold',
  textTransform: 'uppercase',
  padding: '0 12px 8px 12px',
};

const navBtnStyle = {
  padding: '10px 14px',
  backgroundColor: 'transparent',
  color: '#94a3b8',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer',
  textAlign: 'right',
  fontSize: '14px',
  fontWeight: '500',
  transition: 'all 0.2s ease',
  display: 'flex',
  alignItems: 'center',
  gap: '8px'
};

const activeBtnStyle = {
  ...navBtnStyle,
  backgroundColor: '#0284c7',
  color: '#ffffff',
  fontWeight: 'bold',
};