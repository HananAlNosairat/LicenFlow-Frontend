import { useState, useEffect } from 'react';



import { 
    containerStyle, 
    headerStyle, 
    tableStyle, 
    thStyle, 
    tdStyle, 
    btnPrimary, 
    btnDanger, 
    activeBadgeStyle 
  } from './styles';


export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('add'); // 'add' | 'edit' | 'changePassword'

  const [formData, setFormData] = useState({
    userID: null,
    personID: '',
    username: '',
    password: '',
    confirmPassword: '',
    isActive: true,
  });

  const API_URL = 'http://localhost:5290/api/Users';

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/GetAll`);
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      alert('خطأ في تحميل المستخدمين');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (type, user = null) => {
    setModalType(type);
    if (user) {
      setFormData({
        userID: user.userID || user.UserID,
        personID: user.personID || user.PersonID,
        username: user.userName || user.UserName,
        password: '',
        confirmPassword: '',
        isActive: user.isActive ?? true,
      });
    } else {
      setFormData({ userID: null, personID: '', username: '', password: '', confirmPassword: '', isActive: true });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (modalType === 'changePassword' && formData.password !== formData.confirmPassword) {
      alert('كلمات السر غير متطابقة!');
      return;
    }

    const endpoint = modalType === 'add' ? `${API_URL}/Add` : modalType === 'edit' ? `${API_URL}/Update` : `${API_URL}/ChangePassword`;
    const method = modalType === 'add' ? 'POST' : 'PUT';

    try {
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error('فشلت العملية');
      alert('تمت العملية بنجاح');
      setShowModal(false);
      loadUsers();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h2>🔑 إدارة المستخدمين والنظام</h2>
        <button style={btnPrimary} onClick={() => handleOpenModal('add')}>➕ إضافة مستخدم جديد</button>
      </div>

      <input
        type="text"
        placeholder="🔍 ابحث باسم المستخدم أو الرقم..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={inputStyle}
      />

      <table style={tableStyle}>
        <thead>
          <tr style={{ backgroundColor: '#f8fafc' }}>
            <th style={thStyle}>رقم المستخدم</th>
            <th style={thStyle}>اسم المستخدم</th>
            <th style={thStyle}>رقم الشخص</th>
            <th style={thStyle}>الحالة</th>
            <th style={thStyle}>الإجراءات</th>
          </tr>
        </thead>
        <tbody>
          {users.filter(u => (u.userName || u.UserName || '').toLowerCase().includes(searchTerm.toLowerCase())).map((u) => (
            <tr key={u.userID || u.UserID} style={{ borderBottom: '1px solid #e2e8f0' }}>
              <td style={tdStyle}>#{u.userID || u.UserID}</td>
              <td style={tdStyle}>{u.userName || u.UserName}</td>
              <td style={tdStyle}>{u.personID || u.PersonID}</td>
              <td style={tdStyle}>
                <span style={{ color: u.isActive ? '#16a34a' : '#dc2626', fontWeight: 'bold' }}>
                  {u.isActive ? 'نشط' : 'غير نشط'}
                </span>
              </td>
              <td style={tdStyle}>
                <button style={btnSmall} onClick={() => handleOpenModal('edit', u)}>✏️ تعديل</button>
                <button style={{ ...btnSmall, backgroundColor: '#0284c7' }} onClick={() => handleOpenModal('changePassword', u)}>🔑 كلمة السر</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <div style={modalBackdrop}>
          <div style={modalCard}>
            <h3>{modalType === 'add' ? 'إضافة مستخدم' : modalType === 'edit' ? 'تعديل مستخدم' : 'تغيير كلمة السر'}</h3>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {modalType !== 'changePassword' && (
                <>
                  <input type="number" placeholder="رقم الشخص (Person ID)" value={formData.personID} onChange={e => setFormData({ ...formData, personID: e.target.value })} required style={inputStyle} />
                  <input type="text" placeholder="اسم المستخدم" value={formData.username} onChange={e => setFormData({ ...formData, username: e.target.value })} required style={inputStyle} />
                </>
              )}
              {modalType !== 'edit' && (
                <>
                  <input type="password" placeholder="كلمة السر" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} required style={inputStyle} />
                  <input type="password" placeholder="تأكيد كلمة السر" value={formData.confirmPassword} onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })} required style={inputStyle} />
                </>
              )}
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button type="submit" style={btnPrimary}>حفظ</button>
                <button type="button" style={{ ...btnPrimary, backgroundColor: '#64748b' }} onClick={() => setShowModal(false)}>إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}