import { Link, useLocation } from 'react-router-dom';

export default function Navbar() {
  const location = useLocation();

  const navStyle = {
    backgroundColor: '#1e293b',
    padding: '12px 20px',
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
    flexWrap: 'wrap',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  };

  const getLinkStyle = (path) => ({
    color: location.pathname === path ? '#38bdf8' : '#ffffff',
    textDecoration: 'none',
    fontWeight: location.pathname === path ? 'bold' : 'normal',
    padding: '6px 10px',
    borderRadius: '6px',
    backgroundColor: location.pathname === path ? '#334155' : 'transparent',
    fontSize: '14px',
    transition: 'all 0.2s'
  });

  return (
    <nav style={navStyle}>
      <span style={{ color: '#f8fafc', fontWeight: 'bold', fontSize: '18px', marginLeft: '15px' }}>
        🚗 LicenFlow
      </span>
      <Link to="/" style={getLinkStyle('/')}>الرئيسية</Link>

      {/* أقسامك الرئيسية القديمة */}
      <Link to="/people" style={getLinkStyle('/people')}>👤 الأشخاص</Link>
      <Link to="/users" style={getLinkStyle('/users')}>👨‍💻 المستخدمين</Link>
      <Link to="/applications" style={getLinkStyle('/applications')}>📋 الطلبات</Link>
      <Link to="/drivers" style={getLinkStyle('/drivers')}>🆔 السائقين</Link>

      {/* خدمات الرخص والمخالفات الجديدة */}
      <Link to="/licenses/international-list" style={getLinkStyle('/licenses/international-list')}>🌐 الرخص الدولية</Link>
      <Link to="/licenses/detain" style={getLinkStyle('/licenses/detain')}>🔒 حجز رخصة</Link>
      <Link to="/licenses/release" style={getLinkStyle('/licenses/release')}>🔓 فك حجز</Link>
    </nav>
  );
}