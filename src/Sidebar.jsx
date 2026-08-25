import { Link, useLocation } from 'react-router-dom';

export default function Sidebar() {
  const location = useLocation();

  const sidebarStyle = {
    width: '250px',
    backgroundColor: '#0f172a',
    color: '#ffffff',
    minHeight: '100vh',
    padding: '20px 15px',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    borderLeft: '1px solid #1e293b'
  };

  const sectionHeaderStyle = {
    color: '#94a3b8',
    fontSize: '13px',
    margin: '18px 0 8px 0',
    paddingRight: '10px',
    fontWeight: 'bold'
  };

  const getLinkStyle = (path) => {
    const isActive = location.pathname === path;
    return {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      color: isActive ? '#ffffff' : '#cbd5e1',
      backgroundColor: isActive ? '#0284c7' : 'transparent',
      textDecoration: 'none',
      padding: '10px 14px',
      borderRadius: '8px',
      fontSize: '15px',
      fontWeight: isActive ? 'bold' : 'normal',
      transition: 'background-color 0.2s'
    };
  };

  return (
    <aside style={sidebarStyle}>
      <div style={{ fontSize: '20px', fontWeight: 'bold', textAlign: 'center', marginBottom: '15px', color: '#f8fafc' }}>
        🚗 LicenFlow
      </div>

      <Link to="/" style={getLinkStyle('/')}>📊 لوحة التحكم</Link>
      <Link to="/applications" style={getLinkStyle('/applications')}>📝 طلبات الرخص</Link>
      <Link to="/people" style={getLinkStyle('/people')}>👥 إدارة الأشخاص</Link>
      <Link to="/users" style={getLinkStyle('/users')}>🔐 إدارة المستخدمين</Link>

      <div style={sectionHeaderStyle}>خدمات الرخص</div>
      <Link to="/licenses/renew" style={getLinkStyle('/licenses/renew')}>🔄 تجديد رخصة قيادة</Link>
      <Link to="/licenses/replacement" style={getLinkStyle('/licenses/replacement')}>📋 بدل (تالف / ضائع)</Link>
      <Link to="/licenses/international/issue" style={getLinkStyle('/licenses/international/issue')}>🌐 أصدار رخصة دولية</Link>
      <Link to="/licenses/international/list" style={getLinkStyle('/licenses/international/list')}>📄 قائمة الرخص الدولية</Link>

      <div style={sectionHeaderStyle}>حجز وفك الحجز</div>
      <Link to="/licenses/detain" style={getLinkStyle('/licenses/detain')}>🔒 حجز رخصة</Link>
      <Link to="/licenses/release" style={getLinkStyle('/licenses/release')}>🔓 فك حجز رخصة</Link>
    </aside>
  );
}