import { useState, useEffect } from 'react';

export default function ScheduleTestModal({ isOpen, onClose, applicationId, onRefresh }) {
  const [appDetails, setAppDetails] = useState(null);
  const [appointmentDate, setAppointmentDate] = useState('');
  const [activeAppointmentId, setActiveAppointmentId] = useState(null);
  const [hasActiveAppointment, setHasActiveAppointment] = useState(false);
  
  // 'SCHEDULE' = حجز موعد جديد، 'TAKE_TEST' = إدخال نتيجة موعد قائم
  const [mode, setMode] = useState('SCHEDULE'); 
  const [testResult, setTestResult] = useState(true); // true = ناجح (Pass), false = راسب (Fail)
  const [notes, setNotes] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [fetchingDetails, setFetchingDetails] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const API_BASE_URL = 'http://localhost:5290/api';

  useEffect(() => {
    if (isOpen && applicationId) {
      loadData();
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setAppointmentDate(tomorrow.toISOString().split('T')[0]);
    }
  }, [isOpen, applicationId]);

  const loadData = async () => {
    setFetchingDetails(true);
    setErrorMsg('');
    setActiveAppointmentId(null);
    setHasActiveAppointment(false);

    try {
      // 1. جلب تفاصيل الطلب لمعرفة عدد الاختبارات المجتازة
      const appRes = await fetch(`${API_BASE_URL}/LocalApplications/Find/${applicationId}`);
      if (!appRes.ok) throw new Error('تعذر جلب تفاصيل الطلب.');
      
      const appData = await appRes.json();
      setAppDetails(appData);

      const passCount = appData.passedTestCount ?? appData.PassedTestCount ?? appData.passedTests ?? 0;
      const currentTestTypeId = passCount + 1; // 1: النظر, 2: الكتابي, 3: القيادة

      if (currentTestTypeId <= 3) {
        // 2. جلب مواعيد هذا الاختبار تحديداً
        const apptsRes = await fetch(`${API_BASE_URL}/TestAppointments/GetApplicationAppointments/${applicationId}/TestType/${currentTestTypeId}`);
        
        if (apptsRes.ok) {
          const apptsList = await apptsRes.json();
          // البحث عن أول موعد غير مقفول (IsLocked == false)
          const openAppt = apptsList.find(a => a.isLocked === false || a.IsLocked === false);

          if (openAppt) {
            const foundId = openAppt.testAppointmentID ?? openAppt.testAppointmentId;
            setActiveAppointmentId(foundId);
            setHasActiveAppointment(true);
            setMode('TAKE_TEST'); // تحويل التبويب تلقائياً لتسجيل النتيجة إذا كان هناك موعد قائم
          } else {
            setMode('SCHEDULE');
          }
        } else {
          setMode('SCHEDULE');
        }
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || 'خطأ في الاتصال بالسيرفر.');
    } finally {
      setFetchingDetails(false);
    }
  };

  const passedTests = appDetails?.passedTestCount ?? appDetails?.PassedTestCount ?? appDetails?.passedTests ?? 0;

  const getTestInfo = (passCount = 0) => {
    switch (passCount) {
      case 0: return { id: 1, name: '1. اختبار النظر (Vision Test)', fee: 10 };
      case 1: return { id: 2, name: '2. الاختبار الكتابي (Written Test)', fee: 20 };
      case 2: return { id: 3, name: '3. اختبار القيادة (Street Test)', fee: 30 };
      default: return { id: 0, name: '🎉 مكتمل جميع الاختبارات', fee: 0 };
    }
  };

  const currentTest = getTestInfo(passedTests);

  // 1. حجز موعد جديد
  const handleScheduleAppointment = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    const payload = {
      localDrivingLicenseApplicationID: parseInt(applicationId),
      testTypeID: parseInt(currentTest.id),
      appointmentDate: new Date(appointmentDate).toISOString(),
      paidFees: parseFloat(currentTest.fee),
      createdByUserID: 1,
      isLocked: false
    };

    try {
      const res = await fetch(`${API_BASE_URL}/TestAppointments/Create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        alert('تم حجز الموعد بنجاح!');
        loadData();
        if (onRefresh) onRefresh();
      } else {
        const errText = await res.text();
        setErrorMsg(errText || 'فشل حجز الموعد.');
      }
    } catch (err) {
      setErrorMsg('تعذر الاتصال بالسيرفر لحجز الموعد.');
    } finally {
      setLoading(false);
    }
  };

  // 2. تسجيل نتيجة الاختبار (Take Test)
  const handleSaveTestResult = async (e) => {
    e.preventDefault();
    if (!activeAppointmentId) {
      setErrorMsg('لا يوجد موعد محجوز نشط لتسجيل النتيجة له.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    const payload = {
      testAppointmentID: parseInt(activeAppointmentId),
      testResult: testResult,
      notes: notes || (testResult ? 'Passed successfully' : 'Failed test'),
      createdByUserID: 1
    };

    try {
      const res = await fetch(`${API_BASE_URL}/Tests/TakeTest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        alert(testResult ? '🎉 تم تسجيل النجاح بنجاح!' : '⚠️ تم تسجيل الرسوب.');
        if (onRefresh) onRefresh();
        onClose();
      } else {
        const errText = await res.text();
        setErrorMsg(`فشل تسجيل النتيجة (${res.status}): ${errText}`);
      }
    } catch (err) {
      setErrorMsg('حدث خطأ أثناء الاتصال بالسيرفر لتسجيل النتيجة.');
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
            {mode === 'TAKE_TEST' ? '📝 تسجيل نتيجة الاختبار الحالية' : `📅 إدارة موعد الاختبار (# ${applicationId})`}
          </h3>
          <button type="button" onClick={onClose} style={closeBtnStyle}>✕</button>
        </div>

        {errorMsg && <div style={errorBannerStyle}>{errorMsg}</div>}

        {fetchingDetails ? (
          <div style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>جاري تحميل البيانات...</div>
        ) : appDetails ? (
          <div>
            
            {/* بطاقة تفاصيل الطلب */}
            <div style={personCardStyle}>
              <div><strong>صاحب الطلب:</strong> {appDetails.fullName || appDetails.applicantFullName}</div>
              <div><strong>الرقم الوطني:</strong> {appDetails.nationalNo || appDetails.nationalNumber}</div>
              <div><strong>الاختبارات المجتازة:</strong> {passedTests} من 3</div>
              <div><strong>الاختبار المستحق:</strong> {currentTest.name}</div>
            </div>

            {/* التنقل بين التبويبات */}
            {passedTests < 3 && (
              <div style={{ display: 'flex', gap: '8px', marginBottom: '15px' }}>
                <button 
                  type="button" 
                  onClick={() => { setMode('SCHEDULE'); setErrorMsg(''); }}
                  style={{ ...tabBtnStyle, backgroundColor: mode === 'SCHEDULE' ? '#0284c7' : '#f1f5f9', color: mode === 'SCHEDULE' ? '#fff' : '#475569' }}
                >
                  📅 حجز موعد جديد
                </button>
                <button 
                  type="button" 
                  onClick={() => { setMode('TAKE_TEST'); setErrorMsg(''); }}
                  disabled={!hasActiveAppointment}
                  style={{ 
                    ...tabBtnStyle, 
                    backgroundColor: mode === 'TAKE_TEST' ? '#8b5cf6' : '#f1f5f9', 
                    color: mode === 'TAKE_TEST' ? '#fff' : '#475569',
                    opacity: hasActiveAppointment ? 1 : 0.5,
                    cursor: hasActiveAppointment ? 'pointer' : 'not-allowed'
                  }}
                >
                  📝 تسجيل النتيجة {activeAppointmentId ? `(#${activeAppointmentId})` : ''}
                </button>
              </div>
            )}

            {/* نموذج تسجيل النتيجة */}
            {mode === 'TAKE_TEST' && (
              <form onSubmit={handleSaveTestResult}>
                {activeAppointmentId && (
                  <div style={{ fontSize: '12px', color: '#16a34a', fontWeight: '600', marginBottom: '10px' }}>
                    تم ربطه بالموعد النشط رقم: #{activeAppointmentId}
                  </div>
                )}

                <div style={formGroupStyle}>
                  <label style={labelStyle}>نتيجة الاختبار الحالية:</label>
                  <div style={{ display: 'flex', gap: '20px', marginTop: '6px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', color: '#16a34a', fontWeight: '700' }}>
                      <input 
                        type="radio" 
                        name="result" 
                        checked={testResult === true} 
                        onChange={() => setTestResult(true)} 
                      />
                      ✅ ناجح (Pass)
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', color: '#dc2626', fontWeight: '700' }}>
                      <input 
                        type="radio" 
                        name="result" 
                        checked={testResult === false} 
                        onChange={() => setTestResult(false)} 
                      />
                      ❌ راسب (Fail)
                    </label>
                  </div>
                </div>

                <div style={formGroupStyle}>
                  <label style={labelStyle}>ملاحظات النتيجة:</label>
                  <textarea 
                    value={notes} 
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="أدخل ملاحظات الاختبار..."
                    rows="3"
                    style={{ ...inputStyle, resize: 'none' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '15px' }}>
                  <button type="button" onClick={onClose} style={cancelBtnStyle}>إلغاء</button>
                  <button type="submit" disabled={loading} style={{ ...saveBtnStyle, backgroundColor: '#8b5cf6' }}>
                    {loading ? 'جاري الحفظ...' : 'حفظ نتيجة الاختبار'}
                  </button>
                </div>
              </form>
            )}

            {/* نموذج حجز الموعد */}
            {mode === 'SCHEDULE' && passedTests < 3 && (
              <form onSubmit={handleScheduleAppointment}>
                <div style={formGroupStyle}>
                  <label style={labelStyle}>تاريخ الموعد:</label>
                  <input 
                    type="date" 
                    value={appointmentDate} 
                    onChange={(e) => setAppointmentDate(e.target.value)} 
                    required 
                    style={inputStyle} 
                  />
                </div>

                <div style={formGroupStyle}>
                  <label style={labelStyle}>رسوم الاختبار المفروضة:</label>
                  <input type="text" value={`$${currentTest.fee}`} disabled style={disabledInputStyle} />
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
                  <button type="button" onClick={onClose} style={cancelBtnStyle}>إلغاء</button>
                  <button type="submit" disabled={loading} style={saveBtnStyle}>
                    {loading ? 'جاري الحجز...' : 'تأكيد حجز الموعد'}
                  </button>
                </div>
              </form>
            )}

            {passedTests >= 3 && (
              <div style={{ padding: '20px', textAlign: 'center', color: '#16a34a', fontWeight: '700' }}>
                🎉 اجتاز هذا الطالب جميع الاختبارات بنجاح!
              </div>
            )}

          </div>
        ) : null}

      </div>
    </div>
  );
}

const overlayStyle = { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.55)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, direction: 'rtl' };
const modalStyle = { backgroundColor: '#fff', width: '100%', maxWidth: '480px', borderRadius: '12px', padding: '20px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' };
const closeBtnStyle = { border: 'none', background: 'transparent', fontSize: '18px', cursor: 'pointer', color: '#64748b' };
const personCardStyle = { padding: '10px 12px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '12px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontSize: '13px', color: '#334155' };
const tabBtnStyle = { flex: 1, padding: '8px', border: 'none', borderRadius: '6px', fontWeight: '600', fontSize: '12px', cursor: 'pointer', transition: 'all 0.2s' };
const formGroupStyle = { marginBottom: '12px', display: 'flex', flexDirection: 'column', gap: '4px' };
const labelStyle = { fontSize: '13px', fontWeight: '600', color: '#475569' };
const inputStyle = { padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none' };
const disabledInputStyle = { ...inputStyle, backgroundColor: '#f1f5f9', color: '#64748b' };
const cancelBtnStyle = { padding: '8px 14px', backgroundColor: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' };
const saveBtnStyle = { padding: '8px 16px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' };
const errorBannerStyle = { backgroundColor: '#fef2f2', color: '#ef4444', padding: '10px', borderRadius: '6px', fontSize: '13px', marginBottom: '12px', border: '1px solid #fecaca' };