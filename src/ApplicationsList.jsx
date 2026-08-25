import { useState, useEffect } from 'react';
import ApplicationDetailsModal from './ApplicationDetailsModal';
import ShowLicenseCardModal from './ShowLicenseCardModal';
import ScheduleTestModal from './ScheduleTestModal';
import IssueLicenseModal from './IssueLicenseModal';
import NewLocalApplicationModal from './NewLocalApplicationModal';

export default function ApplicationsList() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [activeMenuId, setActiveMenuId] = useState(null);

  // حالات فتح المودالات
  const [activeModal, setActiveModal] = useState(null); // 'details' | 'license' | 'schedule' | 'issue' | 'newApp'
  const [selectedAppId, setSelectedAppId] = useState(null);

  const API_BASE_URL = 'http://localhost:5290/api';

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch(`${API_BASE_URL}/LocalApplications/GetAll`);
      if (!res.ok) throw new Error('فشل جلب قائمة الطلبات.');
      const data = await res.json();
      setApplications(data);
    } catch (err) {
      setErrorMsg(err.message || 'حدث خطأ أثناء تحميل البيانات.');
    } finally {
      setLoading(false);
    }
  };

  // دالة إلغاء الطلب
  const handleCancelApplication = async (appId) => {
    if (!window.confirm(`هل أنت تأكد من رغبتك في إلغاء الطلب رقم #${appId}؟`)) {
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/LocalApplications/Cancel/${appId}`, {
        method: 'PUT', // أو POST بحسب تصميم الـ EndPoint لديك
      });

      if (!res.ok) {
        throw new Error('فشل إلغاء الطلب.');
      }

      alert('تم إلغاء الطلب بنجاح.');
      setActiveMenuId(null);
      loadApplications(); // إعادة تحميل القائمة لتحديث الحالة إلى Cancelled
    } catch (err) {
      alert(err.message || 'حدث خطأ أثناء إلغاء الطلب.');
    }
  };

  const toggleMenu = (id) => {
    setActiveMenuId((prev) => (prev === id ? null : id));
  };

  const openModal = (type, appId = null) => {
    setSelectedAppId(appId);
    setActiveModal(type);
    setActiveMenuId(null);
  };

  const closeModal = () => {
    setActiveModal(null);
    setSelectedAppId(null);
  };

  return (
    <div style={containerStyle}>
      {/* هيدر الصفحة والتحكم بالطلبات */}
      <div style={headerContainerStyle}>
        <h2 style={{ color: '#0f172a', margin: 0 }}>متابعة وإدارة طلبات رخص القيادة المحلية</h2>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            type="button" 
            onClick={() => openModal('newApp')} 
            style={addBtnStyle}
          >
            ➕ إضافة طلب رخصة جديد
          </button>
          <button type="button" onClick={loadApplications} style={refreshBtnStyle}>
            🔄 تحديث القائمة
          </button>
        </div>
      </div>

      {errorMsg && <div style={errorBannerStyle}>{errorMsg}</div>}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>جاري تحميل الطلبات...</div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={tableStyle}>
            <thead>
              <tr style={thTrStyle}>
                <th style={thStyle}>رقم الطلب</th>
                <th style={thStyle}>الفئة المطالبة</th>
                <th style={thStyle}>الرقم الوطني</th>
                <th style={thStyle}>الاسم الكامل</th>
                <th style={thStyle}>التاريخ</th>
                <th style={thStyle}>الاختبارات المجتازة</th>
                <th style={thStyle}>حالة الطلب</th>
                <th style={{ ...thStyle, textAlign: 'center' }}>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => {
                const appId = app.localDrivingLicenseApplicationID || app.LocalDrivingLicenseApplicationID;
                
                const passedCount = 
                  app.passedTests ?? 
                  app.PassedTests ?? 
                  app.passedTestCount ?? 
                  app.PassedTestCount ?? 
                  app.passedCount ?? 
                  app.PassedCount ?? 
                  0;

                const status = app.status || app.Status || 'New';

                const isCompleted = status === 'Completed';
                const isCancelled = status === 'Cancelled';

                return (
                  <tr key={appId} style={trStyle}>
                    <td style={tdStyle}>#{appId}</td>
                    <td style={tdStyle}>{app.className || app.ClassName}</td>
                    <td style={tdStyle}>{app.nationalNo || app.NationalNo}</td>
                    <td style={tdStyle}>{app.fullName || app.FullName}</td>
                    <td style={tdStyle}>
                      {new Date(app.applicationDate || app.ApplicationDate).toLocaleDateString('ar-EG')}
                    </td>
                    <td style={tdStyle}>
                      <span style={badgePassedStyle}>
                        {passedCount} من 3
                      </span>
                    </td>
                    <td style={tdStyle}>
                      <span style={getStatusBadgeStyle(status)}>
                        {status}
                      </span>
                    </td>
                    <td style={{ ...tdStyle, textAlign: 'center', position: 'relative' }}>
                      <button
                        type="button"
                        onClick={() => toggleMenu(appId)}
                        style={actionDropdownBtnStyle}
                      >
                        ⚙️ الإجراءات ▾
                      </button>

                      {/* منطق الخيارات الشرطية */}
                      {activeMenuId === appId && (
                        <div style={menuDropdownStyle}>
                          {/* 1. الطلبات المكتملة: عرض بطاقة الرخصة فقط */}
                          {isCompleted && (
                            <button
                              type="button"
                              onClick={() => openModal('license', appId)}
                              style={menuItemStyle}
                            >
                              🪪 عرض بطاقة الرخصة
                            </button>
                          )}

                          {/* 2. الطلبات الملغاة: عرض تفاصيل الطلب فقط */}
                          {isCancelled && (
                            <button
                              type="button"
                              onClick={() => openModal('details', appId)}
                              style={menuItemStyle}
                            >
                              👁️ عرض تفاصيل الطلب
                            </button>
                          )}

                          {/* 3. الطلبات الجديدة / قيد الإجراء */}
                          {!isCompleted && !isCancelled && (
                            <>
                              <button
                                type="button"
                                onClick={() => openModal('details', appId)}
                                style={menuItemStyle}
                              >
                                👁️ عرض تفاصيل الطلب
                              </button>

                              {passedCount < 3 && (
                                <button
                                  type="button"
                                  onClick={() => openModal('schedule', appId)}
                                  style={{ ...menuItemStyle, color: '#0284c7', fontWeight: 'bold' }}
                                >
                                  📅 تحديد موعد الاختبار
                                </button>
                              )}

                              {passedCount === 3 && (
                                <button
                                  type="button"
                                  onClick={() => openModal('issue', appId)}
                                  style={{ ...menuItemStyle, color: '#16a34a', fontWeight: 'bold' }}
                                >
                                  🎓 إصدار الرخصة
                                </button>
                              )}

                              {/* خيار إلغاء الطلب */}
                              <button
                                type="button"
                                onClick={() => handleCancelApplication(appId)}
                                style={{ ...menuItemStyle, color: '#dc2626' }}
                              >
                                🚫 إلغاء الطلب
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* مودال إضافة طلب رخصة جديد */}
      {activeModal === 'newApp' && (
        <NewLocalApplicationModal
          isOpen={true}
          onClose={closeModal}
          onRefresh={loadApplications}
        />
      )}

      {/* المودالات المربوطة للأدوار المختلفة */}
      {activeModal === 'details' && (
        <ApplicationDetailsModal
          isOpen={true}
          onClose={closeModal}
          applicationId={selectedAppId}
          localDrivingLicenseApplicationID={selectedAppId}
        />
      )}

      {activeModal === 'license' && (
        <ShowLicenseCardModal
          isOpen={true}
          onClose={closeModal}
          applicationId={selectedAppId}
          localDrivingLicenseApplicationID={selectedAppId}
        />
      )}

      {activeModal === 'schedule' && (
        <ScheduleTestModal
          isOpen={true}
          onClose={() => { closeModal(); loadApplications(); }}
          applicationId={selectedAppId}
          localDrivingLicenseApplicationID={selectedAppId}
        />
      )}

      {activeModal === 'issue' && (
        <IssueLicenseModal
          isOpen={true}
          onClose={() => { closeModal(); loadApplications(); }}
          applicationId={selectedAppId}
          localDrivingLicenseApplicationID={selectedAppId}
        />
      )}
    </div>
  );
}

// التنسيقات
const containerStyle = { padding: '24px', direction: 'rtl', fontFamily: 'sans-serif' };
const headerContainerStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' };
const addBtnStyle = { padding: '8px 16px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' };
const refreshBtnStyle = { padding: '8px 16px', backgroundColor: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' };
const tableStyle = { width: '100%', borderCollapse: 'collapse', backgroundColor: '#fff', borderRadius: '8px', overflow: 'visible', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' };
const thTrStyle = { backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' };
const thStyle = { padding: '12px', textAlign: 'right', color: '#334155', fontSize: '14px', fontWeight: 'bold' };
const trStyle = { borderBottom: '1px solid #e2e8f0' };
const tdStyle = { padding: '12px', fontSize: '13px', color: '#0f172a' };
const badgePassedStyle = { backgroundColor: '#dcfce7', color: '#15803d', padding: '4px 10px', borderRadius: '12px', fontWeight: 'bold', fontSize: '12px' };
const errorBannerStyle = { backgroundColor: '#fef2f2', color: '#ef4444', padding: '12px', borderRadius: '6px', marginBottom: '15px' };

const actionDropdownBtnStyle = { padding: '6px 12px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' };
const menuDropdownStyle = { position: 'absolute', left: '10px', top: '40px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '6px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', zIndex: 100, width: '190px', display: 'flex', flexDirection: 'column' };
const menuItemStyle = { padding: '10px 12px', backgroundColor: 'transparent', border: 'none', borderBottom: '1px solid #f1f5f9', textAlign: 'right', cursor: 'pointer', fontSize: '12px', color: '#334155' };

const getStatusBadgeStyle = (status) => {
  const isCompleted = status === 'Completed';
  const isCancelled = status === 'Cancelled';
  return {
    backgroundColor: isCompleted ? '#e0f2fe' : isCancelled ? '#fee2e2' : '#fef3c7',
    color: isCompleted ? '#0369a1' : isCancelled ? '#b91c1c' : '#b45309',
    padding: '4px 8px',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: 'bold',
  };
};