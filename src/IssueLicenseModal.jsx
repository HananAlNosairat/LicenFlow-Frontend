import { useState, useEffect } from 'react';

export default function IssueLicenseModal({ isOpen, onClose, applicationId, onRefresh }) {
  const [appDetails, setAppDetails] = useState(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingDetails, setFetchingDetails] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const API_BASE_URL = 'http://localhost:5290/api';

  useEffect(() => {
    if (isOpen && applicationId) {
      loadApplicationData();
    }
  }, [isOpen, applicationId]);

  const loadApplicationData = async () => {
    setFetchingDetails(true);
    setErrorMsg('');
    try {
      const res = await fetch(`${API_BASE_URL}/LocalApplications/Find/${applicationId}`);
      if (!res.ok) throw new Error('تعذر جلب تفاصيل الطلب.');
      const data = await res.json();
      setAppDetails(data);
    } catch (err) {
      setErrorMsg(err.message || 'حدث خطأ في جلب البيانات.');
    } finally {
      setFetchingDetails(false);
    }
  };

  const handleIssueLicense = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    const payload = {
      localDrivingLicenseApplicationID: parseInt(applicationId),
      notes: notes || 'First time issued license',
      createdByUserID: 1
    };

    try {
      const res = await fetch(`${API_BASE_URL}/Licenses/IssueFirstTime`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok) {
        alert(`🎉 ${data.message || 'تم إصدار الرخصة بنجاح!'} \nرقم الرخصة: #${data.licenseID || data.LicenseID}`);
        if (onRefresh) onRefresh();
        onClose();
      } else {
        setErrorMsg(data.message || 'فشل إصدار الرخصة.');
      }
    } catch (err) {
      setErrorMsg('تعذر الاتصال بالسيرفر لإصدار الرخصة.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        
        {/* الترويسة */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
          <h3 style={{ margin: 0, fontSize: '16px', color: '#0f172a' }}>
            🪪 إصدار رخصة قيادة لأول مرة (# {applicationId})
          </h3>
          <button type="button" onClick={onClose} style={closeBtnStyle}>✕</button>
        </div>

        {errorMsg && <div style={errorBannerStyle}>{errorMsg}</div>}

        {fetchingDetails ? (
          <div style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>جاري تحميل تفاصيل الطلب...</div>
        ) : appDetails ? (
          <form onSubmit={handleIssueLicense}>
            
            {/* بطاقة معلومات الطلب */}
            <div style={infoBoxStyle}>
              <div><strong>صاحب الطلب:</strong> {appDetails.fullName || appDetails.applicantFullName}</div>
              <div><strong>الرقم الوطني:</strong> {appDetails.nationalNo || appDetails.nationalNumber}</div>
              <div><strong>الفئة المطلوبة:</strong> {appDetails.licenseClassTitle || appDetails.ClassName || 'Class 3'}</div>
              <div><strong>الاختبارات المجتازة:</strong> 3 / 3 ✅</div>
            </div>

            <div style={formGroupStyle}>
              <label style={labelStyle}>ملاحظات الإصدار:</label>
              <textarea 
                value={notes} 
                onChange={(e) => setNotes(e.target.value)}
                placeholder="أدخل أي ملاحظات إضافية على الرخصة..."
                rows="3"
                style={{ ...inputStyle, resize: 'none' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button type="button" onClick={onClose} style={cancelBtnStyle}>إلغاء</button>
              <button type="submit" disabled={loading} style={saveBtnStyle}>
                {loading ? 'جاري الإصدار...' : 'إصدار الرخصة الآن'}
              </button>
            </div>

          </form>
        ) : null}

      </div>
    </div>
  );
}

const overlayStyle = { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.55)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, direction: 'rtl' };
const modalStyle = { backgroundColor: '#fff', width: '100%', maxWidth: '460px', borderRadius: '12px', padding: '20px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' };
const closeBtnStyle = { border: 'none', background: 'transparent', fontSize: '18px', cursor: 'pointer', color: '#64748b' };
const infoBoxStyle = { padding: '12px', backgroundColor: '#f0fdf4', borderRadius: '8px', border: '1px solid #bbf7d0', marginBottom: '15px', display: 'grid', gridTemplateColumns: '1fr', gap: '6px', fontSize: '13px', color: '#166534' };
const formGroupStyle = { marginBottom: '12px', display: 'flex', flexDirection: 'column', gap: '4px' };
const labelStyle = { fontSize: '13px', fontWeight: '600', color: '#475569' };
const inputStyle = { padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none' };
const cancelBtnStyle = { padding: '8px 14px', backgroundColor: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' };
const saveBtnStyle = { padding: '8px 16px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' };
const errorBannerStyle = { backgroundColor: '#fef2f2', color: '#ef4444', padding: '10px', borderRadius: '6px', fontSize: '13px', marginBottom: '12px', border: '1px solid #fecaca' };
