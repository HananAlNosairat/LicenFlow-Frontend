import { useState } from 'react';

export default function NewLocalApplicationModal({ isOpen, onClose, onRefresh }) {
  const [nationalNo, setNationalNo] = useState('');
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [licenseClassId, setLicenseClassId] = useState('3'); // الافتراضي: رخصة سيارة خاصة
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const API_BASE_URL = 'http://localhost:5290/api';

  if (!isOpen) return null;

  // 1. البحث عن الشخص بالرقم الوطني
 // دالة البحث الذكية المتعددة المسارات
 // دالة البحث المطابقة تماماً لمسار الـ C# Controller
 const handleSearchPerson = async () => {
    const cleanNationalNo = nationalNo.trim();

    if (!cleanNationalNo) {
      setErrorMsg('الرجاء إدخال الرقم الوطني للبحث');
      return;
    }

    setLoadingSearch(true);
    setErrorMsg('');
    setSelectedPerson(null);

    try {
      // استخدام المسار الصحيح FindByNationalNo المطابق للـ C# [HttpGet("FindByNationalNo/{nationalNo}")]
      const res = await fetch(`${API_BASE_URL}/People/FindByNationalNo/${encodeURIComponent(cleanNationalNo)}`);

      if (res.ok) {
        const person = await res.json();
        console.log('تم إيجاد الشخص بنجاح:', person);

        const personId = person?.personID ?? person?.personId ?? person?.PersonID ?? person?.id;
        if (personId) {
          setSelectedPerson(person);
        } else {
          setErrorMsg('تم العثور على السجل لكن بنية البيانات المرجعة غير متطابقة.');
        }
      } else if (res.status === 404) {
        setErrorMsg(`لم يتم العثور على شخص بالرقم الوطني (${cleanNationalNo}).`);
      } else {
        const errText = await res.text();
        setErrorMsg(`خطأ من السيرفر (${res.status}): ${errText || 'فشل البحث'}`);
      }
    } catch (err) {
      console.error('Fetch Error:', err);
      setErrorMsg('تعذر الاتصال بالسيرفر، تأكدي من عمل الـ Backend.');
    } finally {
      setLoadingSearch(false);
    }
  };
  // 2. تقديم طلب جديد واستدعاء Endpoint Create المطابق للـ C#
  const handleSubmit = async (e) => {
    e.preventDefault();

    const personId = selectedPerson?.personID ?? selectedPerson?.personId ?? selectedPerson?.PersonID ?? selectedPerson?.id;

    if (!personId) {
      setErrorMsg('الرجاء اختيار شخص أولاً قبل تقديم الطلب.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    // الـ Payload المطابق تماماً لكائن CreateUpdateLocalApplicationDTO في الـ C#
    const payload = {
      applicantPersonID: Number(personId),
      licenseClassID: parseInt(licenseClassId, 10),
      paidFees: 15, // متطلب السطر 83 في الكنترولر الخاص بك
      createdByUserID: 1
    };

    try {
      // توجيه الطلب إلى /Create بدلاً من /Add ليطابق [HttpPost("Create")]
      const res = await fetch(`${API_BASE_URL}/LocalApplications/Create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        alert('تم إضافة طلب الرخصة بنجاح!');
        if (typeof onRefresh === 'function') onRefresh();
        if (typeof onClose === 'function') onClose();
      } else {
        // طباعة نص الخطأ الصريح القادم من BadRequest في C#
        const errText = await res.text();
        setErrorMsg(errText || 'فشل تقديم الطلب.');
      }
    } catch (err) {
      console.error('Submit Error:', err);
      setErrorMsg('حدث خطأ أثناء إرسال بيانات الطلب إلى السيرفر.');
    } finally {
      setSubmitting(false);
    }
  };

  // استخراج اسم الشخص بأمان
  const getPersonDisplayName = () => {
    if (!selectedPerson) return '';
    if (selectedPerson.fullName || selectedPerson.FullName) {
      return selectedPerson.fullName || selectedPerson.FullName;
    }
    const first = selectedPerson.firstName ?? selectedPerson.FirstName ?? '';
    const second = selectedPerson.secondName ?? selectedPerson.SecondName ?? '';
    const last = selectedPerson.lastName ?? selectedPerson.LastName ?? '';

    return [first, second, last].filter(Boolean).join(' ') || 'مستخدم غير مسمى';
  };

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        
        {/* الترويسة */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
          <h2 style={{ margin: 0, fontSize: '18px', color: '#0f172a' }}>➕ إضافة طلب رخصة جديد</h2>
          <button type="button" onClick={onClose} style={closeBtnStyle}>✕</button>
        </div>

        {/* عرض رسالة الخطأ */}
        {errorMsg && <div style={errorBannerStyle}>{errorMsg}</div>}

        <form onSubmit={handleSubmit}>
          {/* حقل البحث بالرقم الوطني */}
          <div style={{ marginBottom: '15px' }}>
            <label style={labelStyle}>الرقم الوطني للشخص:</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                placeholder="أدخل الرقم الوطني..."
                value={nationalNo}
                onChange={(e) => setNationalNo(e.target.value)}
                style={inputStyle}
              />
              <button 
                type="button" 
                onClick={handleSearchPerson} 
                disabled={loadingSearch}
                style={searchBtnStyle}
              >
                {loadingSearch ? 'جاري البحث...' : 'بحث'}
              </button>
            </div>
          </div>

          {/* بطاقة عرض الشخص المكتشف */}
          {selectedPerson && (
            <div style={personCardStyle}>
              <p style={{ margin: '0 0 4px 0', fontWeight: '700', color: '#0369a1' }}>
                👤 {getPersonDisplayName()}
              </p>
              <p style={{ margin: 0, fontSize: '12px', color: '#475569' }}>
                الرقم الوطني: {selectedPerson?.nationalNo ?? selectedPerson?.NationalNo ?? '-'} | 
                الهاتف: {selectedPerson?.phone ?? selectedPerson?.Phone ?? 'غير مسجل'}
              </p>
            </div>
          )}

          {/* القائمة المنسدلة لفئات الرخصة */}
          <div style={{ marginBottom: '20px' }}>
            <label style={labelStyle}>فئة الرخصة المطلوب التقديم عليها:</label>
            <select
              value={licenseClassId}
              onChange={(e) => setLicenseClassId(e.target.value)}
              style={{ ...inputStyle, backgroundColor: '#fff' }}
            >
              <option value="1">Class 1 - Small Motorcycle (دراجة صغيرة)</option>
              <option value="2">Class 2 - Heavy Motorcycle (دراجة ثقيلة)</option>
              <option value="3">Class 3 - Ordinary driving license (سيارة خاصة)</option>
              <option value="4">Class 4 - Commercial (عمومي)</option>
              <option value="5">Class 5 - Agricultural (آليات زراعية)</option>
              <option value="6">Class 6 - Small and medium bus (حافلة صغيرة)</option>
              <option value="7">Class 7 - Truck and heavy vehicle (شاحنات وثقيل)</option>
            </select>
          </div>

          {/* الأزرار السفليّة */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" onClick={onClose} style={cancelBtnStyle}>إلغاء</button>
            <button 
              type="submit" 
              disabled={submitting || !selectedPerson} 
              style={{
                ...submitBtnStyle,
                backgroundColor: selectedPerson ? '#16a34a' : '#9ca3af',
                cursor: selectedPerson ? 'pointer' : 'not-allowed'
              }}
            >
              {submitting ? 'جاري الحفظ...' : 'تقديم الطلب'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}

// === الأنماط الخاصة بالمكون ===
const overlayStyle = { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.55)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, direction: 'rtl' };
const modalStyle = { backgroundColor: '#fff', width: '100%', maxWidth: '480px', borderRadius: '12px', padding: '20px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' };
const closeBtnStyle = { border: 'none', background: 'transparent', fontSize: '18px', cursor: 'pointer', color: '#64748b' };
const labelStyle = { display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '6px' };
const inputStyle = { width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none', boxSizing: 'border-box' };
const searchBtnStyle = { padding: '9px 16px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' };
const personCardStyle = { padding: '10px 12px', backgroundColor: '#f0f9ff', borderRadius: '8px', border: '1px solid #bae6fd', marginBottom: '15px' };
const submitBtnStyle = { padding: '9px 18px', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '600', fontSize: '14px' };
const cancelBtnStyle = { padding: '9px 16px', backgroundColor: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' };
const errorBannerStyle = { backgroundColor: '#fef2f2', color: '#ef4444', padding: '10px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px', border: '1px solid #fecaca' };