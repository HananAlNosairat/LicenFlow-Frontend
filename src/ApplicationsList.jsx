import { useState, useEffect, useMemo } from 'react';
import ApplicationDetailsModal from './ApplicationDetailsModal';
import ShowLicenseCardModal from './ShowLicenseCardModal';
import ScheduleTestModal from './ScheduleTestModal';
import IssueLicenseModal from './IssueLicenseModal';
import NewLocalApplicationModal from './NewLocalApplicationModal';
import PersonDetailsModal from './PersonDetailsModal'; // مودال عرض تفاصيل الشخص

export default function ApplicationsList() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // حالات البحث والتفلترة والصفحات
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const [activeMenuId, setActiveMenuId] = useState(null);

  // حالات فتح المودالات
  const [activeModal, setActiveModal] = useState(null); // 'details' | 'license' | 'schedule' | 'issue' | 'newApp' | 'person'
  const [selectedAppId, setSelectedAppId] = useState(null);
  const [selectedPersonId, setSelectedPersonId] = useState(null);
  const [testTypeToSchedule, setTestTypeToSchedule] = useState(1); // 1: Vision, 2: Written, 3: Practical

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

  // إلغاء الطلب
  const handleCancelApplication = async (appId) => {
    if (!window.confirm(`هل أنت تأكد من رغبتك في إلغاء الطلب رقم #${appId}؟`)) return;

    try {
      const res = await fetch(`${API_BASE_URL}/LocalApplications/Cancel/${appId}`, { method: 'PUT' });
      if (!res.ok) throw new Error('فشل إلغاء الطلب.');

      alert('تم إلغاء الطلب بنجاح.');
      setActiveMenuId(null);
      loadApplications();
    } catch (err) {
      alert(err.message || 'حدث خطأ أثناء إلغاء الطلب.');
    }
  };

  // حساب الإحصائيات السريعة
  const stats = useMemo(() => {
    const total = applications.length;
    const completed = applications.filter(a => (a.status || a.Status) === 'Completed').length;
    const cancelled = applications.filter(a => (a.status || a.Status) === 'Cancelled').length;
    const newApps = total - completed - cancelled;
    return { total, completed, cancelled, newApps };
  }, [applications]);

  // التفلترة والبحث
  const filteredApps = useMemo(() => {
    return applications.filter(app => {
      const appId = String(app.localDrivingLicenseApplicationID || app.LocalDrivingLicenseApplicationID || '');
      const natNo = (app.nationalNo || app.NationalNo || '').toLowerCase();
      const fullName = (app.fullName || app.FullName || '').toLowerCase();
      const status = app.status || app.Status || 'New';

      const matchesSearch = 
        appId.includes(searchTerm) || 
        natNo.includes(searchTerm.toLowerCase()) || 
        fullName.includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === 'All' || status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [applications, searchTerm, statusFilter]);

  // منطق تقسيم الصفحات
  const totalPages = Math.ceil(filteredApps.length / itemsPerPage) || 1;
  const paginatedApps = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredApps.slice(start, start + itemsPerPage);
  }, [filteredApps, currentPage]);

  const toggleMenu = (id) => setActiveMenuId(prev => (prev === id ? null : id));

  const openModal = (type, appId = null, extraData = null) => {
    setSelectedAppId(appId);
    if (type === 'person') setSelectedPersonId(extraData);
    if (type === 'schedule') setTestTypeToSchedule(extraData || 1);
    setActiveModal(type);
    setActiveMenuId(null);
  };

  const closeModal = () => {
    setActiveModal(null);
    setSelectedAppId(null);
    setSelectedPersonId(null);
  };

  return (
    <div style={containerStyle}>
      {/* هيدر الصفحة */}
      <div style={headerContainerStyle}>
        <div>
          <h2 style={{ color: '#0f172a', margin: 0 }}>متابعة وإدارة طلبات رخص القيادة المحلية</h2>
          <p style={{ color: '#64748b', margin: '4px 0 0 0', fontSize: '13px' }}>إدارة الفحوصات وإصدار الرخص وإلغاء الطلبات</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button type="button" onClick={() => openModal('newApp')} style={addBtnStyle}>➕ إضافة طلب جديد</button>
          <button type="button" onClick={loadApplications} style={refreshBtnStyle}>🔄 تحديث</button>
        </div>
      </div>

      {/* كروت الإحصائيات السريعة */}
      <div style={statsGridStyle}>
        <div style={statCardStyle}><span>إجمالي الطلبات</span><strong>{stats.total}</strong></div>
        <div style={{ ...statCardStyle, borderColor: '#3b82f6' }}><span style={{ color: '#1d4ed8' }}>قيد الإجراء</span><strong>{stats.newApps}</strong></div>
        <div style={{ ...statCardStyle, borderColor: '#22c55e' }}><span style={{ color: '#15803d' }}>المكتملة</span><strong>{stats.completed}</strong></div>
        <div style={{ ...statCardStyle, borderColor: '#ef4444' }}><span style={{ color: '#b91c1c' }}>الملغاة</span><strong>{stats.cancelled}</strong></div>
      </div>

      {/* أدوات البحث والتفلترة */}
      <div style={filterBarContainer}>
        <input 
          type="text" 
          placeholder="🔍 ابحث برقم الطلب، الاسم، أو الرقم الوطني..." 
          value={searchTerm}
          onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
          style={searchInputStyle}
        />
        <select 
          value={statusFilter} 
          onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
          style={selectFilterStyle}
        >
          <option value="All">جميع الحالات</option>
          <option value="New">جديد / قيد الإجراء (New)</option>
          <option value="Completed">مكتمل (Completed)</option>
          <option value="Cancelled">ملغى (Cancelled)</option>
        </select>
      </div>

      {errorMsg && <div style={errorBannerStyle}>{errorMsg}</div>}

      {/* الجدول */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>جاري تحميل البيانات...</div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={tableStyle}>
            <thead>
              <tr style={thTrStyle}>
                <th style={thStyle}>رقم الطلب</th>
                <th style={thStyle}>الفئة</th>
                <th style={thStyle}>الرقم الوطني</th>
                <th style={thStyle}>الاسم الكامل</th>
                <th style={thStyle}>التاريخ</th>
                <th style={thStyle}>الاختبارات المجتازة</th>
                <th style={thStyle}>الحالة</th>
                <th style={{ ...thStyle, textAlign: 'center' }}>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {paginatedApps.map((app) => {
                const appId = app.localDrivingLicenseApplicationID || app.LocalDrivingLicenseApplicationID;
                const personId = app.applicantPersonID || app.ApplicantPersonID;
                const passedCount = app.passedTests ?? app.PassedTests ?? app.passedTestCount ?? app.PassedTestCount ?? 0;
                const status = app.status || app.Status || 'New';

                const isCompleted = status === 'Completed';
                const isCancelled = status === 'Cancelled';

                return (
                  <tr key={appId} style={trStyle}>
                    <td style={tdStyle}>#{appId}</td>
                    <td style={tdStyle}>{app.className || app.ClassName}</td>
                    <td style={tdStyle}>{app.nationalNo || app.NationalNo}</td>
                    <td style={tdStyle}>{app.fullName || app.FullName}</td>
                    <td style={tdStyle}>{new Date(app.applicationDate || app.ApplicationDate).toLocaleDateString('ar-EG')}</td>
                    <td style={tdStyle}><span style={badgePassedStyle}>{passedCount} من 3</span></td>
                    <td style={tdStyle}><span style={getStatusBadgeStyle(status)}>{status}</span></td>
                    <td style={{ ...tdStyle, textAlign: 'center', position: 'relative' }}>
                      <button type="button" onClick={() => toggleMenu(appId)} style={actionDropdownBtnStyle}>
                        ⚙️ الإجراءات ▾
                      </button>

                      {activeMenuId === appId && (
                        <div style={menuDropdownStyle}>
                          <button type="button" onClick={() => openModal('details', appId)} style={menuItemStyle}>👁️ تفاصيل الطلب</button>
                          {personId && (
                            <button type="button" onClick={() => openModal('person', appId, personId)} style={menuItemStyle}>👤 تفاصيل المتقدم</button>
                          )}

                          {isCompleted && (
                            <button type="button" onClick={() => openModal('license', appId)} style={menuItemStyle}>🪪 عرض بطاقة الرخصة</button>
                          )}

                          {!isCompleted && !isCancelled && (
                            <>
                              {passedCount < 3 && (
                                <button 
                                  type="button" 
                                  onClick={() => openModal('schedule', appId, passedCount + 1)} 
                                  style={{ ...menuItemStyle, color: '#0284c7', fontWeight: 'bold' }}
                                >
                                  📅 تحديد موعد اختبار ({passedCount === 0 ? 'نظري' : passedCount === 1 ? 'كتابي' : 'عملي'})
                                </button>
                              )}

                              {passedCount === 3 && (
                                <button type="button" onClick={() => openModal('issue', appId)} style={{ ...menuItemStyle, color: '#16a34a', fontWeight: 'bold' }}>🎓 إصدار الرخصة</button>
                              )}

                              <button type="button" onClick={() => handleCancelApplication(appId)} style={{ ...menuItemStyle, color: '#dc2626' }}>🚫 إلغاء الطلب</button>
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

          {/* التصفح بين الصفحات */}
          <div style={paginationContainer}>
            <button disabled={currentPage === 1} onClick={() => setCurrentPage(prev => prev - 1)} style={pageBtnStyle}>السابق</button>
            <span style={{ fontSize: '13px', color: '#475569' }}>صفحة {currentPage} من {totalPages}</span>
            <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(prev => prev + 1)} style={pageBtnStyle}>التالي</button>
          </div>
        </div>
      )}

      {/* المودالات */}
      {activeModal === 'newApp' && <NewLocalApplicationModal isOpen={true} onClose={closeModal} onRefresh={loadApplications} />}
      {activeModal === 'details' && <ApplicationDetailsModal isOpen={true} onClose={closeModal} applicationId={selectedAppId} localDrivingLicenseApplicationID={selectedAppId} />}
      {activeModal === 'license' && <ShowLicenseCardModal isOpen={true} onClose={closeModal} applicationId={selectedAppId} localDrivingLicenseApplicationID={selectedAppId} />}
      {activeModal === 'schedule' && <ScheduleTestModal isOpen={true} onClose={() => { closeModal(); loadApplications(); }} applicationId={selectedAppId} localDrivingLicenseApplicationID={selectedAppId} testTypeID={testTypeToSchedule} />}
      {activeModal === 'issue' && <IssueLicenseModal isOpen={true} onClose={() => { closeModal(); loadApplications(); }} applicationId={selectedAppId} localDrivingLicenseApplicationID={selectedAppId} />}
      {activeModal === 'person' && <PersonDetailsModal isOpen={true} onClose={closeModal} personId={selectedPersonId} />}
    </div>
  );
}

// التنسيقات
const containerStyle = { padding: '24px', direction: 'rtl', fontFamily: 'sans-serif' };
const headerContainerStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' };
const addBtnStyle = { padding: '8px 16px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' };
const refreshBtnStyle = { padding: '8px 16px', backgroundColor: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' };
const statsGridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '15px', marginBottom: '20px' };
const statCardStyle = { padding: '16px', backgroundColor: '#fff', borderRight: '4px solid #64748b', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', gap: '4px' };
const filterBarContainer = { display: 'flex', gap: '12px', marginBottom: '16px' };
const searchInputStyle = { flex: 1, padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px' };
const selectFilterStyle = { padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px', backgroundColor: '#fff' };
const tableStyle = { width: '100%', borderCollapse: 'collapse', backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' };
const thTrStyle = { backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' };
const thStyle = { padding: '12px', textAlign: 'right', color: '#334155', fontSize: '13px', fontWeight: 'bold' };
const trStyle = { borderBottom: '1px solid #e2e8f0' };
const tdStyle = { padding: '12px', fontSize: '13px', color: '#0f172a' };
const badgePassedStyle = { backgroundColor: '#dcfce7', color: '#15803d', padding: '4px 10px', borderRadius: '12px', fontWeight: 'bold', fontSize: '12px' };
const errorBannerStyle = { backgroundColor: '#fef2f2', color: '#ef4444', padding: '12px', borderRadius: '6px', marginBottom: '15px' };
const actionDropdownBtnStyle = { padding: '6px 12px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' };
const menuDropdownStyle = { position: 'absolute', left: '10px', top: '40px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '6px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', zIndex: 100, width: '190px', display: 'flex', flexDirection: 'column' };
const menuItemStyle = { padding: '10px 12px', backgroundColor: 'transparent', border: 'none', borderBottom: '1px solid #f1f5f9', textAlign: 'right', cursor: 'pointer', fontSize: '12px', color: '#334155' };
const paginationContainer = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', padding: '0 8px' };
const pageBtnStyle = { padding: '6px 14px', backgroundColor: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' };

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