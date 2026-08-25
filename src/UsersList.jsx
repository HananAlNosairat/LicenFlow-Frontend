import { useState, useEffect } from 'react';
import AddUserModal from './AddUserModal';
import EditUserModal from './EditUserModal.jsx';
import PersonDetailsModal from './PersonDetailsModal';

export default function UsersList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  
  // التحكم بالنوافذ المنبثقة
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [selectedPersonId, setSelectedPersonId] = useState(null);

  // تصفية وتقسيم الصفحات
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const API_BASE_URL = 'http://localhost:5290/api';

  // 1. التحقق من أمان الجلسة (Auth Guard)
  useEffect(() => {
    const activeUser = localStorage.getItem('currentUser');
    if (!activeUser) {
      console.warn('تنبيه: لم يتم العثور على جلسة دخول مصرحة.');
    }
  }, []);

  // 2. جلب قائمة المستخدمين
  const fetchUsers = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch(`${API_BASE_URL}/Users/GetAll`);
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      } else {
        const errorText = await res.text();
        setErrorMsg(`خطأ (${res.status}): ${errorText || 'فشل جلب المستخدمين'}`);
      }
    } catch (err) {
      setErrorMsg('تعذر الاتصال بالسيرفر، تأكدي من تشغيل الـ Backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // 3. دالة الحذف
  const handleDeleteUser = async (userId) => {
    if (!window.confirm(`هل أنتِ متأكدة من حذف المستخدم رقم (#${userId})؟`)) return;

    try {
      const res = await fetch(`${API_BASE_URL}/Users/Delete/${userId}`, { method: 'DELETE' });
      if (res.ok) {
        fetchUsers();
      } else {
        const errText = await res.text();
        alert(`فشل الحذف: ${errText || 'تعذر إتمام العملية'}`);
      }
    } catch {
      alert('حدث خطأ أثناء الاتصال بالسيرفر للحذف.');
    }
  };

  // 4. معالجة البحث والتصفية
  const filteredUsers = users.filter((u) => {
    const term = searchTerm.toLowerCase().trim();
    const username = (u.userName || '').toLowerCase();
    const personId = String(u.personID || u.personId || '');
    return username.includes(term) || personId.includes(term);
  });

  // 5. حسابات الـ Pagination
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage) || 1;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <div style={{ padding: '20px', direction: 'rtl' }}>
      
      {/* الترويسة وزر الإضافة */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b', margin: 0 }}>
          إدارة المستخدمين (Users)
        </h1>
        
        <button onClick={() => setIsAddModalOpen(true)} style={addBtnStyle}>
          + إضافة مستخدم جديد
        </button>
      </div>

      {/* شريط البحث */}
      <div style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="ابحث باسم المستخدم أو المعرف..."
          value={searchTerm}
          onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
          style={searchInputStyle}
        />
      </div>

      {errorMsg && (
        <div style={{ backgroundColor: '#fef2f2', color: '#ef4444', padding: '12px', borderRadius: '8px', marginBottom: '15px', border: '1px solid #fecaca' }}>
          {errorMsg}
        </div>
      )}

      {/* جدول البيانات */}
      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>جاري تحميل البيانات...</div>
      ) : (
        <>
          <div style={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right', fontSize: '14px' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>
                  <th style={thStyle}>معرف المستخدم</th>
                  <th style={thStyle}>معرف الشخص</th>
                  <th style={thStyle}>اسم المستخدم</th>
                  <th style={thStyle}>الحالة</th>
                  <th style={{ ...thStyle, textAlign: 'center' }}>الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {currentUsers.length > 0 ? (
                  currentUsers.map((u) => {
                    const uid = u.userID || u.userId;
                    const pid = u.personID || u.personId;
                    return (
                      <tr key={uid} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={tdStyle}>#{uid}</td>
                        <td style={tdStyle}>
                          <button 
                            onClick={() => setSelectedPersonId(pid)}
                            style={{ border: 'none', background: 'none', color: '#0284c7', cursor: 'pointer', textDecoration: 'underline', fontWeight: '600' }}
                          >
                            #{pid}
                          </button>
                        </td>
                        <td style={{ ...tdStyle, fontWeight: '600', color: '#0f172a' }}>{u.userName}</td>
                        <td style={tdStyle}>
                          <span style={{
                            padding: '4px 10px',
                            borderRadius: '12px',
                            fontSize: '12px',
                            fontWeight: '600',
                            backgroundColor: u.isActive ? '#dcfce7' : '#fee2e2',
                            color: u.isActive ? '#15803d' : '#b91c1c'
                          }}>
                            {u.isActive ? 'مفعل' : 'غير مفعل'}
                          </span>
                        </td>
                        <td style={{ ...tdStyle, textAlign: 'center' }}>
                          <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                            <button onClick={() => setEditingUser(u)} style={editBtnStyle}>تعديل</button>
                            <button onClick={() => handleDeleteUser(uid)} style={deleteBtnStyle}>حذف</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>لا توجد نتائج للعرض.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* عناصر التنقل بين الصفحات (Pagination) */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '15px' }}>
            <span style={{ fontSize: '13px', color: '#64748b' }}>
              عرض الصفحة {currentPage} من أصل {totalPages}
            </span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
                style={pageBtnStyle}
              >
                السابق
              </button>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
                style={pageBtnStyle}
              >
                التالي
              </button>
            </div>
          </div>
        </>
      )}

      {/* المودالات المنبثقة */}
      {isAddModalOpen && <AddUserModal onClose={() => setIsAddModalOpen(false)} onSuccess={() => { setIsAddModalOpen(false); fetchUsers(); }} />}
      {editingUser && <EditUserModal user={editingUser} onClose={() => setEditingUser(null)} onSuccess={() => { setEditingUser(null); fetchUsers(); }} />}
      {selectedPersonId && <PersonDetailsModal personId={selectedPersonId} onClose={() => setSelectedPersonId(null)} />}

    </div>
  );
}

// === الأنماط ===
const addBtnStyle = { backgroundColor: '#0284c7', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' };
const searchInputStyle = { width: '100%', maxWidth: '400px', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none' };
const thStyle = { padding: '14px 16px', fontWeight: '600' };
const tdStyle = { padding: '14px 16px' };
const editBtnStyle = { backgroundColor: '#f59e0b', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' };
const deleteBtnStyle = { backgroundColor: '#ef4444', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' };
const pageBtnStyle = { padding: '6px 14px', border: '1px solid #cbd5e1', backgroundColor: '#fff', borderRadius: '6px', cursor: 'pointer', fontSize: '13px' };