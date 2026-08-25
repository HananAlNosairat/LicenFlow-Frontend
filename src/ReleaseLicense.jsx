import { useState } from 'react';
import { containerStyle, headerStyle, inputStyle, btnPrimary, cardStyle } from './styles';

export default function ReleaseLicense() {
  const [licenseId, setLicenseId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleRelease = async () => {
    setError('');
    setSuccessMsg('');

    if (!licenseId) {
      setError('يرجى إدخال رقم الرخصة المحجوزة');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:5290/api/DetainLicenses/Release', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          licenseID: Number(licenseId),
          releasedByUserID: 1
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'فشل فك حجز الرخصة.');
      }

      const res = await response.json();
      setSuccessMsg(res.message || 'تم فك حجز الرخصة ودفع الغرامة بنجاح.');
      setLicenseId('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h2>🔓 فك حجز رخصة قيادة</h2>
      </div>

      <div style={{ ...cardStyle, maxWidth: '100%' }}>
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>رقم الرخصة المحجوزة:</label>
          <input 
            type="number" 
            placeholder="أدخلي رقم الرخصة لفك حجزها" 
            value={licenseId} 
            onChange={(e) => setLicenseId(e.target.value)} 
            style={{ ...inputStyle, width: '100%' }}
          />
        </div>

        {error && <p style={{ color: '#ef4444', marginBottom: '12px', fontSize: '13px' }}>{error}</p>}
        {successMsg && <p style={{ color: '#16a34a', marginBottom: '12px', fontSize: '13px', fontWeight: 'bold' }}>{successMsg}</p>}

        <button type="button" onClick={handleRelease} style={btnPrimary} disabled={loading}>
          {loading ? 'جاري السداد وفك الحجز...' : 'تأكيد الدفع وفك الحجز'}
        </button>
      </div>
    </div>
  );
}