import { useState } from 'react';
import { 
  containerStyle, 
  headerStyle, 
  inputStyle, 
  btnPrimary, 
  cardStyle, 
  activeBadgeStyle, 
  inactiveBadgeStyle 
} from './styles';

export default function RenewLicense() {
  const [searchId, setSearchId] = useState('');
  const [license, setLicense] = useState(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // 1. البحث عن الرخصة
  const handleSearch = async () => {
    setError('');
    setSuccessMsg('');
    setLicense(null);

    const cleanId = searchId.toString().trim();
    if (!cleanId) {
      setError('يرجى إدخال رقم الرخصة');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`http://localhost:5290/api/Licenses/Find/${cleanId}`);
      if (!response.ok) {
        throw new Error(`لم يتم العثور على رخصة بالرقم #${cleanId}`);
      }
      const data = await response.json();
      setLicense(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 2. طلب التجديد مع معالجة أخطاء الـ Validation (مثل عدم انتهاء الرخصة)
  const handleRenew = async () => {
    if (!license) return;
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const response = await fetch(
        `http://localhost:5290/api/Licenses/Renew/${license.licenseID}?notes=${encodeURIComponent(notes)}&createdByUserID=1`,
        { method: 'POST' }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'فشل تجديد الرخصة.');
      }

      const newLicense = await response.json();
      setSuccessMsg(`تم تجديد الرخصة بنجاح! رقم الرخصة الجديد هو: #${newLicense.licenseID}`);
      setLicense(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h2>🔄 تجديد رخصة قيادة</h2>
      </div>

      <div style={{ ...cardStyle, maxWidth: '100%', marginBottom: '20px' }}>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>رقم الرخصة:</label>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input 
            type="number" 
            placeholder="أدخلي رقم الرخصة (مثال: 25)" 
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            style={{ ...inputStyle, flex: 1 }}
          />
          <button type="button" onClick={handleSearch} style={btnPrimary} disabled={loading}>
            {loading ? 'جاري البحث...' : 'بحث'}
          </button>
        </div>
        {error && <p style={{ color: '#ef4444', marginTop: '8px', fontSize: '13px' }}>{error}</p>}
        {successMsg && <p style={{ color: '#16a34a', marginTop: '8px', fontSize: '13px', fontWeight: 'bold' }}>{successMsg}</p>}
      </div>

      {license && (
        <div style={{ ...cardStyle, maxWidth: '100%' }}>
          <h3>تفاصيل الرخصة الحالية</h3>
          <p><strong>رقم الرخصة:</strong> #{license.licenseID}</p>
          <p><strong>الاسم الكامل:</strong> {license.fullName || 'غير محدد'}</p>
          <p><strong>الفئة:</strong> {license.className}</p>
          <p><strong>تاريخ الانتهاء:</strong> {new Date(license.expirationDate).toLocaleDateString('ar-EG')}</p>
          <p><strong>الحالة:</strong> <span style={license.isActive ? activeBadgeStyle : inactiveBadgeStyle}>{license.isActive ? 'نشطة' : 'غير نشطة'}</span></p>

          <hr style={{ margin: '16px 0', border: 'none', borderTop: '1px solid #e2e8f0' }} />

          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 'bold' }}>ملاحظات التجديد:</label>
            <input 
              type="text" 
              placeholder="ملاحظات إضافية..." 
              value={notes} 
              onChange={(e) => setNotes(e.target.value)} 
              style={{ ...inputStyle, width: '100%' }}
            />
          </div>

          <button type="button" onClick={handleRenew} style={btnPrimary} disabled={loading}>
            {loading ? 'جاري التجديد...' : 'تأكيد التجديد ودفع الرسوم'}
          </button>
        </div>
      )}
    </div>
  );
}