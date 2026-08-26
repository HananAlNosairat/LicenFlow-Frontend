import { NavLink } from 'react-router-dom';

export default function Sidebar() {
  const menuSections = [
    {
      title: 'الرئيسية والنظام',
      items: [
        { path: '/', label: 'لوحة التحكم', icon: '📊' },
        { path: '/applications', label: 'طلبات الرخص', icon: '📝' },
        { path: '/people', label: 'إدارة الأشخاص', icon: '👥' },
        { path: '/users', label: 'إدارة المستخدمين', icon: '🔐' },
      ],
    },
    {
      title: 'خدمات الرخص',
      items: [
        { path: '/licenses/renew', label: 'تجديد رخصة قيادة', icon: '🔄' },
        { path: '/licenses/replacement', label: 'بدل (تالف / ضائع)', icon: '📄' },
        { path: '/licenses/international/issue', label: 'إصدار رخصة دولية', icon: '🌐' },
        { path: '/licenses/international/list', label: 'قائمة الرخص الدولية', icon: '📋' },
      ],
    },
    {
      title: 'الحجز وفك الحجز',
      items: [
        { path: '/licenses/detain', label: 'حجز رخصة', icon: '🔒' },
        { path: '/licenses/release', label: 'فك حجز رخصة', icon: '🔓' },
      ],
    },
  ];

  return (
    <aside
      style={{
        width: '260px',
        backgroundColor: '#0f172a',
        color: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
        padding: '20px 14px',
        boxSizing: 'border-box',
        boxShadow: '-2px 0 10px rgba(0, 0, 0, 0.1)',
        minHeight: '100vh',
      }}
    >
      {/* الشعار - Logo */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '10px 12px 24px 12px',
          borderBottom: '1px solid #1e293b',
          marginBottom: '16px',
        }}
      >
        <div
          style={{
            backgroundColor: '#0284c7',
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px',
          }}
        >
          🚘
        </div>
        <div>
          <h1 style={{ fontSize: '20px', fontWeight: 'bold', margin: 0, color: '#ffffff', letterSpacing: '0.5px' }}>
            LicenFlow
          </h1>
          <span style={{ fontSize: '11px', color: '#94a3b8' }}>نظام إدارة الرخص</span>
        </div>
      </div>

      {/* عناصر القائمة */}
      <nav style={{ flex: 1, overflowY: 'auto' }}>
        {menuSections.map((section, idx) => (
          <div key={idx} style={{ marginBottom: '20px' }}>
            <div
              style={{
                fontSize: '11px',
                fontWeight: '700',
                color: '#64748b',
                textTransform: 'uppercase',
                padding: '0 12px 8px 12px',
                letterSpacing: '0.5px',
              }}
            >
              {section.title}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {section.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  style={({ isActive }) => ({
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    textDecoration: 'none',
                    fontSize: '14px',
                    fontWeight: isActive ? '600' : '400',
                    color: isActive ? '#ffffff' : '#cbd5e1',
                    backgroundColor: isActive ? '#0284c7' : 'transparent',
                    transition: 'all 0.15s ease-in-out',
                  })}
                >
                  <span style={{ fontSize: '16px' }}>{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* تذييل القائمة الجانبية */}
      <div
        style={{
          borderTop: '1px solid #1e293b',
          paddingTop: '14px',
          fontSize: '11px',
          color: '#64748b',
          textAlign: 'center',
        }}
      >
        LicenFlow v1.0 • 2026
      </div>
    </aside>
  );
}