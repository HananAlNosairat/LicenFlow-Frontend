import { useState } from 'react';
import { containerStyle, headerStyle, inputStyle, btnPrimary, cardStyle } from './styles';

export default function DetainLicense() {
  const [licenseId, setLicenseId] = useState('');
  const [fineFees, setFineFees] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleDetain = async () => {
    setError('');
    setSuccessMsg('');

    if (!licenseId || !fineFees) {
      setError('يرجى إدخال رقم الرخصة وقيمة الغرامة');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:5290/api/DetainLicenses/Detain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          licenseID: Number(licenseId),
          fineFees: Number(fineFees),
          createdByUserID: 1
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'فشل حجز الرخصة.');
      }

      const res = await response.json();
      setSuccessMsg(`تم حجز الرخصة بنجاح! رقم الحجز: #${res.detainID}`);
      setLicenseId('');
      setFineFees('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h2>🔒 حجز رخصة قيادة</h2>
      </div>

      <div style={{ ...cardStyle, maxWidth: '100%' }}>
        <div style={{ marginBottom: '14px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>رقم الرخصة:</label>
          <input 
            type="number" 
            placeholder="أدخلي رقم الرخصة المراد حجزها" 
            value={licenseId} 
            onChange={(e) => setLicenseId(e.target.value)} 
            style={{ ...inputStyle, width: '100%' }}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>قيمة الغرامة ($):</label>
          <input 
            type="number" 
            placeholder="أدخلي قيمة الغرامة المالية" 
            value={fineFees} 
            onChange={(e) => setFineFees(e.target.value)} 
            style={{ ...inputStyle, width: '100%' }}
          />
        </div>

        {error && <p style={{ color: '#ef4444', marginBottom: '12px', fontSize: '13px' }}>{error}</p>}
        {successMsg && <p style={{ color: '#16a34a', marginBottom: '12px', fontSize: '13px', fontWeight: 'bold' }}>{successMsg}</p>}

        <button type="button" onClick={handleDetain} style={btnPrimary} disabled={loading}>
          {loading ? 'جاري الحجز...' : 'تأكيد حجز الرخصة'}
        </button>
      </div>
    </div>
  );
}