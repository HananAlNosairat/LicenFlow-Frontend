import { useState } from 'react';
import { containerStyle, cardStyle, inputStyle, btnPrimary } from './styles';

export default function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5290/api/Users/Login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userName: username, password: password })
      });

      if (!response.ok) {
        throw new Error('اسم المستخدم أو كلمة المرور غير صحيحة');
      }

      const userData = await response.json();
      
      // حفظ بيانات المستخدم في LocalStorage ليبقى مسجلاً
      localStorage.setItem('currentUser', JSON.stringify(userData));
      onLoginSuccess(userData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ ...containerStyle, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
      <form onSubmit={handleLogin} style={{ ...cardStyle, width: '100%', maxWidth: '400px' }}>
        <h2 style={{ textAlign: 'center', color: '#1e293b', marginBottom: '20px' }}>🔐 تسجيل الدخول - LicenFlow</h2>
        
        {error && <p style={{ color: '#ef4444', marginBottom: '12px', fontSize: '14px', textAlign: 'center' }}>{error}</p>}

        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>اسم المستخدم:</label>
          <input
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={{ ...inputStyle, width: '100%' }}
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>كلمة المرور:</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ ...inputStyle, width: '100%' }}
          />
        </div>

        <button type="submit" style={{ ...btnPrimary, width: '100%' }} disabled={loading}>
          {loading ? 'جاري التحقق...' : 'دخول'}
        </button>
      </form>
    </div>
  );
}