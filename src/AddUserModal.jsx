import { useState } from 'react';

export default function AddUserModal({ onClose, onSuccess }) {
  const [nationalNo, setNationalNo] = useState('');
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [isActive, setIsActive] = useState(true);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const API_BASE_URL = 'http://localhost:5290/api';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      // 1. جلب بيانات الشخص
      const personRes = await fetch(`${API_BASE_URL}/People/FindByNationalNo/${nationalNo.trim()}`);
      
      if (!personRes.ok) {
        if (personRes.status === 404) {
          throw new Error('عفواً، لم يتم العثور على شخص بهذا الرقم الوطني!');
        }
        const errText = await personRes.text();
        throw new Error(errText || `خطأ في جلب بيانات الشخص (${personRes.status})`);
      }

      const personData = await personRes.json();
      
      // استخراج الـ PersonID
      const targetPersonId = personData.personID ?? personData.personId;

      if (!targetPersonId) {
        throw new Error('تعذر العثور على ID الشخص في البيانات المرجعة.');
      }

      // 2. تجهيز كائن البيانات المطابق لما يتوقعه الـ Controller
      const userPayload = {
        personID: targetPersonId,
        userName: userName.trim(),
        password: password,
        isActive: isActive
      };

      // 3. إرسال طلب الإضافة
     // استبدلي السطر القديم بهذا السطر المحدث:
const addUserRes = await fetch(`${API_BASE_URL}/Users/Add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userPayload)
  });

      if (addUserRes.ok) {
        onSuccess();
      } else {
        // قراءة تفاصيل الخطأ القادمة من الـ API لعرضها بدقة
        const errorData = await addUserRes.text();
        
        try {
          // في حال كان الخطأ راجع بصيغة JSON من الـ Validation
          const parsedError = JSON.parse(errorData);
          setErrorMsg(parsedError.message || parsedError.title || errorData);
        } catch {
          // في حال كانت الرسالة نص عادي
          setErrorMsg(errorData || 'حدث خطأ أثناء إضافة المستخدم (راجع قيود البيانات).');
        }
      }

    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '700' }}>إضافة مستخدم جديد للنظام</h2>
          <button onClick={onClose} style={{ border: 'none', background: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>
        </div>

        {errorMsg && (
          <div style={{ backgroundColor: '#fef2f2', color: '#ef4444', padding: '10px 12px', borderRadius: '6px', fontSize: '13px', marginBottom: '15px', border: '1px solid #fecaca', wordBreak: 'break-word' }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          
          <div>
            <label style={labelStyle}>الرقم الوطني للشخص:</label>
            <input 
              type="text" 
              required
              placeholder="أدخل الرقم الوطني الخاص بالشخص" 
              value={nationalNo}
              onChange={(e) => setNationalNo(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>اسم المستخدم (UserName):</label>
            <input 
              type="text" 
              required
              placeholder="مثال: hanan_dev" 
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>كلمة السر (Password):</label>
            <input 
              type="password" 
              required
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input 
              type="checkbox" 
              id="isActiveCheck"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              style={{ cursor: 'pointer' }}
            />
            <label htmlFor="isActiveCheck" style={{ fontSize: '14px', cursor: 'pointer', fontWeight: '500' }}>
              مفعل (Is Active)
            </label>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            <button type="submit" disabled={loading} style={submitBtnStyle}>
              {loading ? 'جاري التحقق والإضافة...' : 'إضافة المستخدم'}
            </button>
            <button type="button" onClick={onClose} style={cancelBtnStyle}>
              إلغاء
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

// === الأنماط (Styles) ===
const overlayStyle = { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 };
const modalStyle = { backgroundColor: '#fff', borderRadius: '12px', padding: '25px', width: '450px', maxWidth: '90%', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', direction: 'rtl' };
const labelStyle = { display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px', color: '#1e293b' };
const inputStyle = { width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none', boxSizing: 'border-box' };
const submitBtnStyle = { flex: 1, padding: '10px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' };
const cancelBtnStyle = { padding: '10px 20px', backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' };