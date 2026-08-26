import { useState, useEffect } from 'react';

export default function Dashboard() {
  const [stats, setStats] = useState({
    applications: 0,
    people: 0,
    users: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // جلب بسيط ومباشر بدون تعقيد
    const loadData = async () => {
      try {
        const resApps = await fetch('http://localhost:5290/api/LocalApplications/GetAll');
        const apps = resApps.ok ? await resApps.json() : [];

        const resPeople = await fetch('http://localhost:5290/api/People/GetAll');
        const people = resPeople.ok ? await resPeople.json() : [];

        const resUsers = await fetch('http://localhost:5290/api/Users/GetAll');
        const users = resUsers.ok ? await resUsers.json() : [];

        setStats({
          applications: Array.isArray(apps) ? apps.length : 0,
          people: Array.isArray(people) ? people.length : 0,
          users: Array.isArray(users) ? users.length : 0,
        });
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  return (
    <div style={{ padding: '30px', direction: 'rtl', fontFamily: 'sans-serif' }}>
      <h1 style={{ color: '#0f172a', marginBottom: '8px' }}>لوحة التحكم - LicenFlow 🚗</h1>
      <p style={{ color: '#64748b', marginBottom: '30px' }}></p>
      <p style={{ color: '#64748b', marginBottom: '30px' }}></p>
      <p style={{ color: '#64748b', marginBottom: '30px' }}></p>
      <p style={{ color: '#64748b', marginBottom: '30px' }}></p>


      {loading ? (
        <div style={{ padding: '20px', color: '#64748b' }}>جاري جلب البيانات...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
          <div style={cardStyle}>
            <h3>📑 طلبات الرخص</h3>
            <p style={numStyle}>{stats.applications}</p>
          </div>

          <div style={cardStyle}>
            <h3>👥 إجمالي الأشخاص</h3>
            <p style={numStyle}>{stats.people}</p>
          </div>

          <div style={cardStyle}>
            <h3>🔐 المستخدمين</h3>
            <p style={numStyle}>{stats.users}</p>
          </div>
        </div>
      )}
    </div>
  );
}

const cardStyle = {
  backgroundColor: '#ffffff',
  padding: '20px',
  borderRadius: '8px',
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  border: '1px solid #e2e8f0',
};

const numStyle = {
  fontSize: '28px',
  fontWeight: 'bold',
  color: '#0284c7',
  margin: '10px 0 0 0',
};