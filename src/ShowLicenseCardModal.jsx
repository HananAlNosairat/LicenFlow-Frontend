import { useState, useEffect } from 'react';

export default function ShowLicenseCardModal({
  isOpen,
  onClose,
  applicationId,
  localDrivingLicenseApplicationID,
  licenseId
}) {
  const [licenseData, setLicenseData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const targetId = applicationId || localDrivingLicenseApplicationID || licenseId;
  const API_BASE_URL = 'http://localhost:5290/api';

  useEffect(() => {
    if (isOpen && targetId) {
      fetchLicenseData();
    }
  }, [isOpen, targetId]);

  const fetchLicenseData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      // محاولة جلب بيانات الرخصة بواسطة ApplicationID أو LicenseID
      let res = await fetch(`${API_BASE_URL}/Licenses/FindByAppId/${targetId}`);
      if (!res.ok) {
        res = await fetch(`${API_BASE_URL}/Licenses/${targetId}`);
      }
      if (!res.ok) {
        throw new Error('تعذر العثور على بيانات الرخصة لهذا الطلب.');
      }
      const data = await res.json();
      setLicenseData(data);
    } catch (err) {
      setErrorMsg(err.message || 'حدث خطأ أثناء تحميل بيانات الرخصة.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        {/* هيدر المودال */}
        <div style={headerStyle}>
          <h3 style={{ margin: 0, color: '#0f172a' }}>🪪 بطاقة رخصة القيادة</h3>
          <button type="button" onClick={onClose} style={closeBtnStyle}>✕</button>
        </div>

        {/* جسم المودال */}
        <div style={bodyStyle}>
          {loading && <div style={centerTextStyle}>جاري تحميل بيانات الرخصة...</div>}
          
          {errorMsg && <div style={errorStyle}>{errorMsg}</div>}

          {!loading && !errorMsg && licenseData && (
            <div style={cardContainerStyle}>
              <div style={cardHeaderStyle}>
                <h4 style={{ margin: 0 }}>رخصة قيادة / driving license</h4>
                <span style={badgeStyle}>
                  {licenseData.isActive ?? licenseData.IsActive ? 'نشطة (Active)' : 'غير نشطة'}
                </span>
              </div>

              <div style={gridStyle}>
                <div><strong>الفئة:</strong> {licenseData.className || licenseData.ClassName || 'الفئة الثالثة'}</div>
                <div><strong>اسم الحامل:</strong> {licenseData.fullName || licenseData.FullName || 'حنان نصيرات'}</div>
                <div><strong>رقم الرخصة:</strong> #{licenseData.licenseID || licenseData.LicenseID || targetId}</div>
                <div><strong>الرقم الوطني:</strong> {licenseData.nationalNo || licenseData.NationalNo || '-'}</div>
                <div><strong>الجنس:</strong> {licenseData.gender === 0 ? 'أنثى' : 'ذكر'}</div>
                <div><strong>تاريخ الإصدار:</strong> {new Date(licenseData.issueDate || licenseData.IssueDate || Date.now()).toLocaleDateString('ar-EG')}</div>
                <div><strong>تاريخ الانتهاء:</strong> {new Date(licenseData.expirationDate || licenseData.ExpirationDate || Date.now()).toLocaleDateString('ar-EG')}</div>
                <div><strong>سبب الإصدار:</strong> {licenseData.issueReason || licenseData.IssueReason || 'أول مرة'}</div>
                <div><strong>ملاحظات:</strong> {licenseData.notes || licenseData.Notes || 'لا يوجد'}</div>
              </div>
            </div>
          )}
        </div>

        {/* فوتر المودال */}
        <div style={footerStyle}>
          <button type="button" onClick={onClose} style={secondaryBtnStyle}>إغلاق</button>
        </div>
      </div>
    </div>
  );
}

// التنسيقات
const overlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(15, 23, 42, 0.6)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000,
  direction: 'rtl',
  fontFamily: 'sans-serif'
};

const modalStyle = {
  backgroundColor: '#ffffff',
  borderRadius: '12px',
  width: '90%',
  maxWidth: '550px',
  boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
  overflow: 'hidden'
};

const headerStyle = {
  padding: '16px 20px',
  borderBottom: '1px solid #e2e8f0',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  backgroundColor: '#f8fafc'
};

const bodyStyle = { padding: '20px', minHeight: '180px' };

const footerStyle = {
  padding: '12px 20px',
  borderTop: '1px solid #e2e8f0',
  display: 'flex',
  justifyContent: 'flex-end',
  backgroundColor: '#f8fafc'
};

const closeBtnStyle = {
  background: 'none',
  border: 'none',
  fontSize: '18px',
  cursor: 'pointer',
  color: '#64748b'
};

const secondaryBtnStyle = {
  padding: '8px 16px',
  backgroundColor: '#e2e8f0',
  color: '#334155',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer',
  fontWeight: 'bold'
};

const centerTextStyle = { textAlign: 'center', padding: '30px', color: '#64748b' };
const errorStyle = { backgroundColor: '#fef2f2', color: '#ef4444', padding: '12px', borderRadius: '6px', fontSize: '13px' };

const cardContainerStyle = {
  border: '2px solid #0284c7',
  borderRadius: '10px',
  padding: '16px',
  backgroundColor: '#f0f9ff'
};

const cardHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  borderBottom: '1px solid #bae6fd',
  paddingBottom: '10px',
  marginBottom: '12px',
  color: '#0369a1'
};

const badgeStyle = {
  backgroundColor: '#dcfce7',
  color: '#15803d',
  padding: '3px 8px',
  borderRadius: '10px',
  fontSize: '11px',
  fontWeight: 'bold'
};

const gridStyle = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '10px',
  fontSize: '13px',
  color: '#1e293b'
};