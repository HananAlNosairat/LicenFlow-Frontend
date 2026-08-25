import { useState } from 'react';
import api from './api';

export default function AddPersonModal({ isOpen, onClose, onPersonAdded }) {
  const [formData, setFormData] = useState({
    nationalNo: '',
    firstName: '',
    secondName: '',
    thirdName: '',
    lastName: '',
    dateOfBirth: '',
    gendor: 0, // 0: ذكر, 1: أنثى
    address: '',
    phone: '',
    email: '',
    nationalityCountryID: 1
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updatedValue = name === 'gendor' ? Number(value) : value;
    setFormData((prev) => ({ ...prev, [name]: updatedValue }));
  };

  
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const data = new FormData();
    data.append('NationalNo', formData.nationalNo);
    data.append('FirstName', formData.firstName);
    data.append('SecondName', formData.secondName || '');
    data.append('ThirdName', formData.thirdName || '');
    data.append('LastName', formData.lastName);
    data.append('DateOfBirth', formData.dateOfBirth);
    
    // إرسال الحقل بالاسمين لضمان التطابق التام مع DTO في C#
    data.append('Gendor', Number(formData.gendor));
    data.append('Gender', Number(formData.gendor));

    data.append('Address', formData.address);
    data.append('Phone', formData.phone);
    data.append('Email', formData.email || '');
    data.append('NationalityCountryID', Number(formData.nationalityCountryID) || 1);

    const fileName = imageFile ? imageFile.name : 'default.jpg';
    data.append('ImagePath', fileName);

    if (imageFile) {
      data.append('Image', imageFile);
      data.append('image', imageFile);
    }

    try {
      await api.post('/People/Create', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      alert('تمت إضافة الشخص بنجاح!');
      
      if (onPersonAdded) {
        await onPersonAdded();
      }
      onClose();
    } catch (err) {
      console.error('Upload Error Details:', err.response?.data);
      const validationErrors = err.response?.data?.errors;
      if (validationErrors) {
        const messages = Object.entries(validationErrors)
          .map(([field, msgs]) => `${field}: ${msgs.join(', ')}`)
          .join(' | ');
        setError(messages);
      } else {
        const apiMsg = err.response?.data?.title || err.response?.data?.message || 'حدث خطأ أثناء حفظ البيانات.';
        setError(typeof apiMsg === 'string' ? apiMsg : 'خطأ في حفظ البيانات.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={modalOverlayStyle}>
      <div style={modalContentStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
          <h3 style={{ margin: 0 }}>إضافة شخص جديد</h3>
          <button onClick={onClose} style={closeBtnStyle}>✕</button>
        </div>

        {error && (
          <div style={{ color: '#b91c1c', backgroundColor: '#fef2f2', border: '1px solid #fecaca', padding: '10px', borderRadius: '6px', fontSize: '13px', marginBottom: '15px', direction: 'ltr', textAlign: 'left' }}>
            {error}
          </div>
        )}

        {/* إضافة autoComplete على الـ Form و new-password لمنع المتصفح نهائياً */}
        <form onSubmit={handleSubmit} autoComplete="off" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          
          <div>
            <label style={labelStyle}>الرقم الوطني:</label>
            <input type="text" name="nationalNo" autoComplete="new-password" value={formData.nationalNo} onChange={handleChange} required style={inputStyle} />
          </div>

          <div>
            <label style={labelStyle}>الاسم الأول:</label>
            <input type="text" name="firstName" autoComplete="new-password" value={formData.firstName} onChange={handleChange} required style={inputStyle} />
          </div>

          <div>
            <label style={labelStyle}>اسم الأب (الثاني):</label>
            <input type="text" name="secondName" autoComplete="new-password" value={formData.secondName} onChange={handleChange} style={inputStyle} />
          </div>

          <div>
            <label style={labelStyle}>اسم الجد (الثالث):</label>
            <input type="text" name="thirdName" autoComplete="new-password" value={formData.thirdName} onChange={handleChange} style={inputStyle} />
          </div>

          <div>
            <label style={labelStyle}>الكنية (الرابع):</label>
            <input type="text" name="lastName" autoComplete="new-password" value={formData.lastName} onChange={handleChange} required style={inputStyle} />
          </div>

          <div>
            <label style={labelStyle}>تاريخ الميلاد:</label>
            <input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleChange} required style={inputStyle} />
          </div>

          <div>
  <label style={labelStyle}>الجنس:</label>
  <select name="gendor" value={String(formData.gendor)} onChange={handleChange} style={inputStyle}>
    <option value="0">ذكر</option>
    <option value="1">أنثى</option>
  </select>
</div>

          <div>
            <label style={labelStyle}>الهاتف:</label>
            <input type="text" name="phone" autoComplete="new-password" value={formData.phone} onChange={handleChange} required style={inputStyle} />
          </div>

          <div style={{ gridColumn: 'span 2' }}>
            <label style={labelStyle}>البريد الإلكتروني:</label>
            <input type="email" name="email" autoComplete="new-password" value={formData.email} onChange={handleChange} style={inputStyle} />
          </div>

          <div style={{ gridColumn: 'span 2' }}>
            <label style={labelStyle}>العنوان:</label>
            <input type="text" name="address" autoComplete="new-password" value={formData.address} onChange={handleChange} required style={inputStyle} />
          </div>

          <div style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={labelStyle}>الصورة الشخصية:</label>
            <input type="file" accept="image/*" onChange={handleImageChange} style={inputStyle} />
            {imagePreview && (
              <div style={{ marginTop: '8px', textAlign: 'center' }}>
                <img src={imagePreview} alt="Preview" style={{ width: '90px', height: '90px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
              </div>
            )}
          </div>

          <div style={{ gridColumn: 'span 2', display: 'flex', gap: '10px', marginTop: '10px' }}>
            <button type="submit" disabled={loading} style={submitBtnStyle}>
              {loading ? 'جاري الحفظ...' : 'حفظ البيانات'}
            </button>
            <button type="button" onClick={onClose} style={cancelBtnStyle}>إلغاء</button>
          </div>
        </form>
      </div>
    </div>
  );
}

const modalOverlayStyle = { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 };
const modalContentStyle = { backgroundColor: '#fff', padding: '25px', borderRadius: '12px', width: '550px', maxHeight: '90vh', overflowY: 'auto', direction: 'rtl' };
const labelStyle = { display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' };
const inputStyle = { width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' };
const submitBtnStyle = { flex: 1, padding: '10px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' };
const cancelBtnStyle = { flex: 1, padding: '10px', backgroundColor: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer' };
const closeBtnStyle = { background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748b' };