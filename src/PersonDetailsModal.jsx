import { useEffect, useState } from 'react';

export default function PersonDetailsModal({ personId, onClose }) {
  const [person, setPerson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPerson = async () => {
      try {
        const res = await fetch(`http://localhost:5290/api/People/Find/${personId}`);
        if (res.ok) {
          const data = await res.json();
          setPerson(data);
        } else {
          setError('تعذر العثور على بيانات الشخص.');
        }
      } catch {
        setError('خطأ في الاتصال بالـ Backend.');
      } finally {
        setLoading(false);
      }
    };
    fetchPerson();
  }, [personId]);

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
          <h3 style={{ margin: 0 }}>تفاصيل الشخص (Person ID: #{personId})</h3>
          <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '18px' }}>✕</button>
        </div>

        {loading ? (
          <div>جاري التحميل...</div>
        ) : error ? (
          <div style={{ color: '#ef4444' }}>{error}</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px' }}>
            <div><strong>الاسم الكامل:</strong> {person.firstName} {person.secondName} {person.thirdName} {person.lastName}</div>
            <div><strong>الرقم الوطني:</strong> {person.nationalNo || 'غير متوفر'}</div>
            <div><strong>الجنس:</strong> {person.gander === 0 ? 'ذكر' : 'أنثى'}</div>
            <div><strong>البريد الإلكتروني:</strong> {person.email || 'لا يوجد'}</div>
            <div><strong>الهاتف:</strong> {person.phone || 'لا يوجد'}</div>
            <div><strong>العنوان:</strong> {person.address || 'لا يوجد'}</div>
          </div>
        )}
      </div>
    </div>
  );
}

const overlayStyle = { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 };
const modalStyle = { backgroundColor: '#fff', borderRadius: '12px', padding: '20px', width: '420px', maxWidth: '90%', direction: 'rtl' };