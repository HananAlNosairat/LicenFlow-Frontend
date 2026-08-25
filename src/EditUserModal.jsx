import { useState } from 'react';

export default function EditUserModal({ user, onClose, onSuccess }) {
  const [userName, setUserName] = useState(user.userName || '');
  const [password, setPassword] = useState('');
  const [isActive, setIsActive] = useState(user.isActive ?? true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const API_BASE_URL = 'http://localhost:5290/api';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    const userId = user.userID || user.userId;
    const personId = user.personID || user.personId;

    const updatePayload = {
      userID: userId,
      personID: personId,
      userName: userName.trim(),
      password: password || undefined,
      isActive: isActive
    };

    try {
      const res = await fetch(`${API_BASE_URL}/Users/Update/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatePayload)
      });

      if (res.ok) {
        onSuccess();
      } else {
        const errText = await res.text();
        setErrorMsg(errText || 'فشل تحديث بيانات المستخدم.');
      }
    } catch (err) {
      setErrorMsg('حدث خطأ أثناء الاتصال بالسيرفر.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
          <h3 style={{ margin: 0 }}>تعديل المستخدم (ID: #{user.userID || user.userId})</h3>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '18px' }}>✕</button>
        </div>

        {errorMsg && <div style={{ color: '#ef4444', backgroundColor: '#fef2f2', padding: '8px', borderRadius: '6px', fontSize: '13px', marginBottom: '10px' }}>{errorMsg}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <label style={labelStyle}>اسم المستخدم:</label>
            <input type="text" required value={userName} onChange={(e) => setUserName(e.target.value)} style={inputStyle} />
          </div>

          <div>
            <label style={labelStyle}>كلمة السر الجديدة (اتركيها فارغة للتجاهل):</label>
            <input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} style={inputStyle} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input type="checkbox" id="editIsActive" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
            <label htmlFor="editIsActive" style={{ fontSize: '14px', cursor: 'pointer' }}>حساب مفعل</label>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            <button type="submit" disabled={loading} style={submitBtnStyle}>{loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}</button>
            <button type="button" onClick={onClose} style={cancelBtnStyle}>إلغاء</button>
          </div>
        </form>
      </div>
    </div>
  );
}

const overlayStyle = { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 };
const modalStyle = { backgroundColor: '#fff', borderRadius: '12px', padding: '20px', width: '400px', maxWidth: '90%', direction: 'rtl' };
const labelStyle = { display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '4px' };
const inputStyle = { width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', boxSizing: 'border-box' };
const submitBtnStyle = { flex: 1, padding: '8px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' };
const cancelBtnStyle = { padding: '8px 16px', backgroundColor: '#e2e8f0', color: '#334155', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' };