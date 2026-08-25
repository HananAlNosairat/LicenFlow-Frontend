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

export default function InternationalLicense() {
  const [searchId, setSearchId] = useState('');
  const [license, setLicense] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // 1. البحث عن الرخصة المحلية للتأكد منها قبل الإصدار
  const handleSearch = async () => {
    setError('');
    setSuccessMsg('');
    setLicense(null);

    const cleanId = searchId.toString().trim();
    if (!cleanId) {
      setError('يرجى إدخال رقم الرخصة المحلية');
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

  // 2. طلب إصدار الرخصة الدولية
  const handleIssueInternational = async () => {
    if (!license) return;
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5290/api/InternationalLicenses/Issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          issuedUsingLocalLicenseID: Number(license.licenseID),
          createdByUserID: 1
        })
      });

      // إذا رجع الـ Backend خطأ (مثل الفئة ليست Class 3 أو لديه رخصة نشطة)
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'تعذر إصدار الرخصة الدولية.');
      }

      const result = await response.json();
      setSuccessMsg(`تم إصدار الرخصة الدولية بنجاح! رقم الرخصة الدولية: #${result.internationalLicenseID}`);
      setLicense(null);
    } catch (err) {
      setError(err.message); // إظهار السبب الحقيقي مباشرة على الشاشة
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h2>🌐 إصدار رخصة قيادة دولية</h2>
      </div>

      <div style={{ ...cardStyle, maxWidth: '100%', marginBottom: '20px' }}>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>رقم الرخصة المحلية:</label>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input 
            type="number" 
            placeholder="أدخلي رقم الرخصة المحلية (مثال: 24)" 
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
          <h3>تفاصيل الرخصة المحلية</h3>
          <p><strong>رقم الرخصة المحلية:</strong> #{license.licenseID}</p>
          <p><strong>الاسم الكامل:</strong> {license.fullName || 'غير محدد'}</p>
          <p><strong>فئة الرخصة:</strong> Class {license.licenseClass}</p>
          <p><strong>تاريخ الانتهاء:</strong> {new Date(license.expirationDate).toLocaleDateString('ar-EG')}</p>
          <p><strong>الحالة:</strong> <span style={license.isActive ? activeBadgeStyle : inactiveBadgeStyle}>{license.isActive ? 'نشطة' : 'غير نشطة'}</span></p>

          <hr style={{ margin: '16px 0', border: 'none', borderTop: '1px solid #e2e8f0' }} />

          <button type="button" onClick={handleIssueInternational} style={btnPrimary} disabled={loading}>
            {loading ? 'جاري الإصدار...' : 'تأكيد وإصدار الرخصة الدولية'}
          </button>
        </div>
      )}
    </div>
  );
}