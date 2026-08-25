import { useEffect, useState } from 'react';
import api from './api';
import AddPersonModal from './AddPersonModal';

export default function PeopleList() {
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  
  // حالات للتحكم بالنوافذ المنبثقة
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState(null);

  useEffect(() => {
    fetchPeople();
  }, []);

  const fetchPeople = async () => {
    try {
      setLoading(true);
      const response = await api.get('/People/GetAll');
      setPeople(response.data);
    } catch (err) {
      setError('تعذر جلب قائمة الأشخاص من الـ API. تأكد من تشغيل السيرفر.');
    } finally {
      setLoading(false);
    }
  };

  // دالة الحذف المباشرة
  const handleDelete = async (id) => {
    if (!window.confirm(`هل أنت متأكد من حذف الشخص رقم #${id}؟`)) return;

    try {
      await api.delete(`/People/Delete/${id}`);
      alert('تم حذف الشخص بنجاح!');
      fetchPeople();
    } catch (err) {
      console.error('Delete Error:', err.response?.data);
      alert(err.response?.data?.message || 'حدث خطأ أثناء الحذف.');
    }
  };

  // دالة فتح نافذة التعديل
  const handleEditClick = (person) => {
    setSelectedPerson(person);
    setIsEditModalOpen(true);
  };

  // فلترة الأشخاص حسب البحث
  const filteredPeople = people.filter((p) => {
    const fullName = `${p.firstName || ''} ${p.secondName || ''} ${p.thirdName || ''} ${p.lastName || ''}`.toLowerCase();
    const nationalNo = (p.nationalNo || '').toLowerCase();
    const personID = String(p.personID || p.id || '');
    const query = search.toLowerCase();

    return fullName.includes(query) || nationalNo.includes(query) || personID.includes(query);
  });

  if (loading) return <div style={{ padding: '20px', color: '#64748b' }}>جاري تحميل البيانات من الـ API...</div>;
  if (error) return <div style={{ padding: '20px', color: '#ef4444' }}>{error}</div>;

  return (
    <div>
      {/* الترويسة وأزرار التحكم */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700' }}>إدارة الأشخاص (People)</h2>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748b' }}>عرض جميع الأشخاص المسجلين في النظام</p>
        </div>
        <button onClick={() => setIsAddModalOpen(true)} style={primaryBtnStyle}>
          + إضافة شخص جديد
        </button>
      </div>

      {/* شريط البحث والفلترة */}
      <div style={{ marginBottom: '20px', display: 'flex', gap: '15px' }}>
        <input
          type="text"
          placeholder="ابحث بالاسم، الرقم الوطني، أو الـ ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={searchInputStyle}
        />
        <button onClick={fetchPeople} style={secondaryBtnStyle}>🔄 تحديث البيانات</button>
      </div>

      {/* جدول البيانات */}
      <div style={tableCardStyle}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right', fontSize: '14px' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc', color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>
              <th style={thStyle}>Person ID</th>
              <th style={thStyle}>الرقم الوطني</th>
              <th style={thStyle}>الاسم الكامل</th>
              <th style={thStyle}>الجنس</th>
              <th style={thStyle}>تاريخ الميلاد</th>
              <th style={thStyle}>الهاتف</th>
              <th style={thStyle}>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {filteredPeople.length > 0 ? (
              filteredPeople.map((person) => {
                const currentId = person.personID || person.id;
                return (
                  <tr key={currentId} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ ...tdStyle, fontWeight: '600', color: '#0284c7' }}>#{currentId}</td>
                    <td style={{ ...tdStyle, fontWeight: '500' }}>{person.nationalNo}</td>
                    <td style={tdStyle}>{`${person.firstName} ${person.secondName || ''} ${person.thirdName || ''} ${person.lastName}`}</td>
                    <td style={tdStyle}>
                      {Number(person.gendre ?? person.gendor ?? person.gender) === 0 ? 'ذكر' : 'أنثى'}
                    </td>
                    <td style={{ ...tdStyle, color: '#64748b' }}>{person.dateOfBirth?.split('T')[0]}</td>
                    <td style={tdStyle}>{person.phone}</td>
                    <td style={tdStyle}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => handleEditClick(person)} style={actionBtnStyle('#0284c7')}>
                          تعديل
                        </button>
                        <button onClick={() => handleDelete(currentId)} style={actionBtnStyle('#ef4444')}>
                          حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>
                  لا توجد نتائج مطابقة للبحث.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* نافذة إضافة شخص جديد */}
      <AddPersonModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onPersonAdded={fetchPeople}
      />

      {/* نافذة تعديل بيانات شخص */}
      {isEditModalOpen && (
        <EditPersonModal
          isOpen={isEditModalOpen}
          person={selectedPerson}
          onClose={() => setIsEditModalOpen(false)}
          onPersonUpdated={fetchPeople}
        />
      )}
    </div>
  );
}

// مكون منفصل لمودال التعديل (أو يمكنكِ وضعه في ملف مستقل باسم EditPersonModal.jsx)
function EditPersonModal({ isOpen, person, onClose, onPersonUpdated }) {
  const [formData, setFormData] = useState({
    nationalNo: '',
    firstName: '',
    secondName: '',
    thirdName: '',
    lastName: '',
    dateOfBirth: '',
    gendre: 0,
    address: '',
    phone: '',
    email: '',
    nationalityCountryID: 1
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (person) {
      setFormData({
        nationalNo: person.nationalNo || '',
        firstName: person.firstName || '',
        secondName: person.secondName || '',
        thirdName: person.thirdName || '',
        lastName: person.lastName || '',
        dateOfBirth: person.dateOfBirth ? person.dateOfBirth.split('T')[0] : '',
        gendre: Number(person.gendre ?? person.gendor ?? person.gender) || 0,
        address: person.address || '',
        phone: person.phone || '',
        email: person.email || '',
        nationalityCountryID: person.nationalityCountryID || 1
      });
    }
  }, [person]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'gendre' ? Number(value) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const personId = person.personID || person.id;
    try {
      await api.put(`/People/Update/${personId}`, {
        personID: personId,
        ...formData,
        gendor: formData.gendre,
        gender: formData.gendre
      });
      alert('تم تعديل البيانات بنجاح!');
      await onPersonUpdated();
      onClose();
    } catch (err) {
      console.error('Update Error:', err.response?.data);
      alert('حدث خطأ أثناء تعديل البيانات.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={modalOverlayStyle}>
      <div style={modalContentStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
          <h3 style={{ margin: 0 }}>تعديل بيانات الشخص #{person?.personID || person?.id}</h3>
          <button onClick={onClose} style={closeBtnStyle}>✕</button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={labelStyle}>الرقم الوطني:</label>
            <input type="text" name="nationalNo" value={formData.nationalNo} onChange={handleChange} required style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>الاسم الأول:</label>
            <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} required style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>اسم الأب:</label>
            <input type="text" name="secondName" value={formData.secondName} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>اسم الجد:</label>
            <input type="text" name="thirdName" value={formData.thirdName} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>الكنية:</label>
            <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} required style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>تاريخ الميلاد:</label>
            <input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleChange} required style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>الجنس:</label>
            <select name="gendre" value={formData.gendre} onChange={handleChange} style={inputStyle}>
              <option value={0}>ذكر</option>
              <option value={1}>أنثى</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>الهاتف:</label>
            <input type="text" name="phone" value={formData.phone} onChange={handleChange} required style={inputStyle} />
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <label style={labelStyle}>البريد الإلكتروني:</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} style={inputStyle} />
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <label style={labelStyle}>العنوان:</label>
            <input type="text" name="address" value={formData.address} onChange={handleChange} required style={inputStyle} />
          </div>
          <div style={{ gridColumn: 'span 2', display: 'flex', gap: '10px', marginTop: '10px' }}>
            <button type="submit" disabled={loading} style={primaryBtnStyle}>
              {loading ? 'جاري الحفظ...' : 'حفظ التعديلات'}
            </button>
            <button type="button" onClick={onClose} style={secondaryBtnStyle}>إلغاء</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// الأنماط (Styles)
const searchInputStyle = { flex: 1, padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none' };
const primaryBtnStyle = { padding: '10px 18px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' };
const secondaryBtnStyle = { padding: '10px 15px', backgroundColor: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' };
const tableCardStyle = { backgroundColor: '#fff', borderRadius: '10px', border: '1px solid #e2e8f0', overflow: 'hidden' };
const thStyle = { padding: '12px 16px', fontWeight: '600' };
const tdStyle = { padding: '12px 16px' };
const actionBtnStyle = (color) => ({ padding: '4px 10px', backgroundColor: `${color}15`, color: color, border: `1px solid ${color}30`, borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' });
const modalOverlayStyle = { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 };
const modalContentStyle = { backgroundColor: '#fff', padding: '25px', borderRadius: '12px', width: '550px', maxHeight: '90vh', overflowY: 'auto', direction: 'rtl' };
const labelStyle = { display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' };
const inputStyle = { width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' };
const closeBtnStyle = { background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748b' };