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

export default function ReplacementLicense() {
  const [searchId, setSearchId] = useState('');
  const [license, setLicense] = useState(null);
  const [issueReason, setIssueReason] = useState(3); // 3: Damaged, 4: Lost
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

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

  const handleReplace = async () => {
    if (!license) return;
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const response = await fetch(
        `http://localhost:5290/api/Licenses/Replace/${license.licenseID}?issueReason=${issueReason}&createdByUserID=1`,
        { method: 'POST' }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'فشل إصدار بدل الرخصة.');
      }

      const newLicense = await response.json();
      setSuccessMsg(`تم إصدار الرخصة الجديدة بنجاح! الرقم الجديد: #${newLicense.licenseID}`);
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
        <h2>📋 إصدار بدل (تالف / ضائع)</h2>
      </div>

      <div style={{ ...cardStyle, maxWidth: '100%', marginBottom: '20px' }}>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>رقم الرخصة المفقودة / التالفة:</label>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input 
            type="number" 
            placeholder="أدخلي رقم الرخصة" 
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
          <h3>بيانات الرخصة المستهدفة</h3>
          <p><strong>رقم الرخصة:</strong> #{license.licenseID}</p>
          <p><strong>الاسم الكامل:</strong> {license.fullName || 'غير محدد'}</p>
          <p><strong>الحالة:</strong> <span style={license.isActive ? activeBadgeStyle : inactiveBadgeStyle}>{license.isActive ? 'نشطة' : 'غير نشطة'}</span></p>

          <hr style={{ margin: '16px 0', border: 'none', borderTop: '1px solid #e2e8f0' }} />

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>سبب الإصدار:</label>
            <div style={{ display: 'flex', gap: '20px' }}>
              <label style={{ cursor: 'pointer', fontSize: '14px' }}>
                <input 
                  type="radio" 
                  name="reason" 
                  value={3} 
                  checked={Number(issueReason) === 3} 
                  onChange={() => setIssueReason(3)}
                /> بدل تالف (Damaged)
              </label>
              <label style={{ cursor: 'pointer', fontSize: '14px' }}>
                <input 
                  type="radio" 
                  name="reason" 
                  value={4} 
                  checked={Number(issueReason) === 4} 
                  onChange={() => setIssueReason(4)}
                /> بدل ضائع (Lost)
              </label>
            </div>
          </div>

          <button type="button" onClick={handleReplace} style={btnPrimary} disabled={loading}>
            {loading ? 'جاري الإصدار...' : 'إصدار الرخصة الجديدة'}
          </button>
        </div>
      )}
    </div>
  );
}