import { useState, useEffect } from 'react';

export default function ApplicationDetailsModal({ isOpen, onClose, applicationId }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const API_BASE_URL = 'http://localhost:5290/api';

  useEffect(() => {
    if (isOpen && applicationId) {
      fetchDetails();
    }
  }, [isOpen, applicationId]);

  const fetchDetails = async () => {
    setLoading(true);
    setErrorMsg('');
    setDetails(null);

    try {
      // المسار الدقيق المطابق للـ C# Controller: [HttpGet("Find/{id}")]
      const res = await fetch(`${API_BASE_URL}/LocalApplications/Find/${applicationId}`);

      if (res.ok) {
        const data = await res.json();
        console.log("Application Details Loaded:", data);
        setDetails(data);
      } else if (res.status === 404) {
        setErrorMsg(`لم يتم العثور على طلب بالرقم (#${applicationId}).`);
      } else {
        const errText = await res.text();
        setErrorMsg(`خطأ من السيرفر (${res.status}): ${errText || 'فشل جلب التفاصيل'}`);
      }
    } catch (err) {
      console.error("Fetch Error:", err);
      setErrorMsg('تعذر الاتصال بالسيرفر، تأكدي من عمل الـ Backend.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  // استخراج عدد الاختبارات المجتازة من خصائص الـ DTO
  const passedTests = details?.passedTestCount ?? details?.PassedTestCount ?? details?.passedTests ?? 0;

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        
        {/* الترويسة */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
          <h2 style={{ margin: 0, fontSize: '18px', color: '#0f172a' }}>📄 تفاصيل طلب الرخصة (# {applicationId})</h2>
          <button type="button" onClick={onClose} style={closeBtnStyle}>✕</button>
        </div>

        {loading ? (
          <div style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>جاري تحميل التفاصيل...</div>
        ) : errorMsg ? (
          <div style={errorBannerStyle}>{errorMsg}</div>
        ) : details ? (
          <div>
            {/* بطاقة معلومات الطلب */}
            <div style={infoCardStyle}>
              <h4 style={cardTitleStyle}>📌 معلومات الطلب</h4>
              <div style={gridStyle}>
                <div><strong>رقم الطلب المحلي:</strong> #{details.localDrivingLicenseApplicationID || details.localDrivingLicenseApplicationId || applicationId}</div>
                <div><strong>الفئة المطلوبة:</strong> {details.className || details.licenseClass || 'غير محدد'}</div>
                <div><strong>تاريخ الطلب:</strong> {details.applicationDate ? new Date(details.applicationDate).toLocaleDateString('ar-EG') : '-'}</div>
                <div><strong>الحالة:</strong> {details.status || details.statusText || 'جديد'}</div>
                <div><strong>الرسوم المدفوعة:</strong> ${details.paidFees || details.fees || 0}</div>
                <div><strong>أنشئ بواسطة:</strong> {details.createdByName || details.createdByUserID || 'User #1'}</div>
              </div>
            </div>

            {/* بطاقة معلومات مقدم الطلب */}
            <div style={{ ...infoCardStyle, backgroundColor: '#f8fafc', borderColor: '#e2e8f0' }}>
              <h4 style={cardTitleStyle}>👤 معلومات صاحب الطلب</h4>
              <div style={gridStyle}>
                <div><strong>الاسم الكامل:</strong> {details.fullName || details.applicantFullName || '-'}</div>
                <div><strong>الرقم الوطني:</strong> {details.nationalNo || details.nationalNumber || '-'}</div>
                <div><strong>الجنس:</strong> {details.genderText || (details.gender === 0 ? 'ذكر' : 'أنثى')}</div>
                <div><strong>الهاتف:</strong> {details.phone || details.phoneNumber || '-'}</div>
              </div>
            </div>

            {/* مسار تقدم الاختبارات */}
            <div style={infoCardStyle}>
              <h4 style={cardTitleStyle}>📊 حالة الاختبارات المكتملة ({passedTests} / 3)</h4>
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <div style={testBadgeStyle(passedTests >= 1)}>
                  {passedTests >= 1 ? '✅' : '⏳'} 1. اختبار النظر
                </div>
                <div style={testBadgeStyle(passedTests >= 2)}>
                  {passedTests >= 2 ? '✅' : '⏳'} 2. الاختبار النظري
                </div>
                <div style={testBadgeStyle(passedTests >= 3)}>
                  {passedTests >= 3 ? '✅' : '⏳'} 3. اختبار القيادة
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* زر الإغلاق */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '15px' }}>
          <button type="button" onClick={onClose} style={cancelBtnStyle}>إغلاق</button>
        </div>

      </div>
    </div>
  );
}

const overlayStyle = { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.55)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, direction: 'rtl' };
const modalStyle = { backgroundColor: '#fff', width: '100%', maxWidth: '540px', borderRadius: '12px', padding: '20px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' };
const closeBtnStyle = { border: 'none', background: 'transparent', fontSize: '18px', cursor: 'pointer', color: '#64748b' };
const infoCardStyle = { padding: '12px 14px', backgroundColor: '#f0f9ff', borderRadius: '8px', border: '1px solid #bae6fd', marginBottom: '12px' };
const cardTitleStyle = { margin: '0 0 8px 0', fontSize: '14px', color: '#0369a1' };
const gridStyle = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '13px', color: '#334155' };
const cancelBtnStyle = { padding: '8px 16px', backgroundColor: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' };
const errorBannerStyle = { backgroundColor: '#fef2f2', color: '#ef4444', padding: '10px', borderRadius: '8px', fontSize: '13px', border: '1px solid #fecaca' };

const testBadgeStyle = (isPassed) => ({
  flex: 1,
  padding: '8px',
  borderRadius: '6px',
  textAlign: 'center',
  fontSize: '12px',
  fontWeight: '600',
  backgroundColor: isPassed ? '#dcfce7' : '#f1f5f9',
  color: isPassed ? '#15803d' : '#64748b',
  border: `1px solid ${isPassed ? '#bbf7d0' : '#e2e8f0'}`
});