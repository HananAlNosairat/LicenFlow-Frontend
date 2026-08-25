import { useState, useEffect } from 'react';

export default function ShowTestsHistoryModal({ isOpen, onClose, applicationId }) {
  const [testsHistory, setTestsHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const API_BASE_URL = 'http://localhost:5290/api';

  useEffect(() => {
    // عدم التنفيذ إذا كان المودال مغلقاً أو لا يوجد ID
    if (!isOpen || !applicationId) return;

    let isMounted = true;

    const fetchHistory = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_BASE_URL}/Tests/GetTestHistoryByAppId/${applicationId}`);
        if (!res.ok) throw new Error('تعذر جلب سجل الاختبارات.');
        
        const data = await res.json();
        if (isMounted) {
          setTestsHistory(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'حدث خطأ أثناء تحميل السجل.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchHistory();

    return () => {
      isMounted = false; // حماية من التكرار والتحديث بعد الإغلاق
    };
  }, [isOpen, applicationId]); // 👈 التبعيات المحمية فقط

  if (!isOpen) return null;

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
          <h3 style={{ margin: 0, color: '#0f172a' }}>سجل الاختبارات للطلب #{applicationId}</h3>
          <button type="button" onClick={onClose} style={closeXStyle}>✕</button>
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', marginBottom: '15px' }} />

        {error && <div style={errorBannerStyle}>{error}</div>}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>جاري تحميل السجل...</div>
        ) : testsHistory.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '20px', color: '#64748b' }}>لا يوجد سجل اختبارات سابق لهذا الطلب.</div>
        ) : (
          <table style={tableStyle}>
            <thead>
              <tr style={thTrStyle}>
                <th style={thStyle}>نوع الاختبار</th>
                <th style={thStyle}>التاريخ</th>
                <th style={thStyle}>النتيجة</th>
                <th style={thStyle}>ملاحظات</th>
              </tr>
            </thead>
            <tbody>
              {testsHistory.map((test, index) => (
                <tr key={test.testID || index} style={trStyle}>
                  <td style={tdStyle}>{test.testTypeTitle || test.TestTypeTitle || 'اختبار'}</td>
                  <td style={tdStyle}>{new Date(test.testDate || test.TestDate).toLocaleDateString('ar-EG')}</td>
                  <td style={tdStyle}>
                    <span style={(test.testResult ?? test.TestResult) ? passBadge : failBadge}>
                      {(test.testResult ?? test.TestResult) ? 'ناجح' : 'راسب'}
                    </span>
                  </td>
                  <td style={tdStyle}>{test.notes || test.Notes || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div style={{ marginTop: '20px', textAlign: 'left' }}>
          <button type="button" onClick={onClose} style={closeBtnStyle}>إغلاق</button>
        </div>
      </div>
    </div>
  );
}

const overlayStyle = { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.65)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 };
const modalStyle = { backgroundColor: '#fff', padding: '24px', borderRadius: '12px', width: '550px', maxWidth: '90%', direction: 'rtl', fontFamily: 'sans-serif', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' };
const closeXStyle = { background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748b' };
const tableStyle = { width: '100%', borderCollapse: 'collapse', marginTop: '10px' };
const thTrStyle = { backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' };
const thStyle = { padding: '10px', textAlign: 'right', fontSize: '13px', color: '#334155' };
const trStyle = { borderBottom: '1px solid #e2e8f0' };
const tdStyle = { padding: '10px', fontSize: '13px', color: '#0f172a' };
const passBadge = { backgroundColor: '#dcfce7', color: '#15803d', padding: '3px 8px', borderRadius: '10px', fontSize: '12px', fontWeight: 'bold' };
const failBadge = { backgroundColor: '#fee2e2', color: '#b91c1c', padding: '3px 8px', borderRadius: '10px', fontSize: '12px', fontWeight: 'bold' };
const closeBtnStyle = { padding: '8px 20px', backgroundColor: '#64748b', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' };
const errorBannerStyle = { backgroundColor: '#fef2f2', color: '#ef4444', padding: '10px', borderRadius: '6px', fontSize: '13px', marginBottom: '10px' };