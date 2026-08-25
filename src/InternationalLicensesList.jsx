import { useEffect, useState } from 'react';

export default function InternationalLicensesList() {
  const [licenses, setLicenses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('http://localhost:5290/api/InternationalLicenses/GetAll')
      .then((res) => {
        if (!res.ok) throw new Error(`خطأ في السيرفر: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setLicenses(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Fetch Error:', err);
        setError('فشل في تحميل البيانات. تأكدي من تشغيل السيرفر ورابط الـ API.');
        setLoading(false);
      });
  }, []);

  // تصفية البيانات بأمان
  const filteredLicenses = licenses.filter((item) => {
    const id = (item.internationalLicenseID || item.InternationalLicenseID || '').toString();
    const localId = (item.issuedUsingLocalLicenseID || item.IssuedUsingLocalLicenseID || item.localLicenseID || '').toString();
    const driverId = (item.driverID || item.DriverID || '').toString();

    return id.includes(searchTerm) || localId.includes(searchTerm) || driverId.includes(searchTerm);
  });

  return (
    <div style={{ maxWidth: '1000px', margin: '20px auto', fontFamily: 'sans-serif' }}>
      <h2 style={{ color: '#1e293b', display: 'flex', alignItems: 'center', gap: '10px' }}>
        🌐 قائمة الرخص الدولية الصادرة
      </h2>

      {/* مربع البحث */}
      <div style={{ backgroundColor: '#fff', padding: '15px', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="تصفية حسب رقم الرخصة الدولية / المحلية / السائق..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ width: '100%', padding: '10px 15px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
        />
      </div>

      {/* جدول البيانات */}
      <div style={{ backgroundColor: '#fff', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
        {loading ? (
          <p style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>جاري تحميل البيانات...</p>
        ) : error ? (
          <p style={{ textAlign: 'center', padding: '30px', color: '#ef4444' }}>{error}</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0', color: '#334155' }}>
                <th style={{ padding: '12px 15px' }}>رقم الرخصة الدولية</th>
                <th style={{ padding: '12px 15px' }}>رقم الرخصة المحلية</th>
                <th style={{ padding: '12px 15px' }}>رقم السائق</th>
                <th style={{ padding: '12px 15px' }}>تاريخ الإصدار</th>
                <th style={{ padding: '12px 15px' }}>تاريخ الانتهاء</th>
                <th style={{ padding: '12px 15px' }}>الحالة</th>
              </tr>
            </thead>
            <tbody>
              {filteredLicenses.length > 0 ? (
                filteredLicenses.map((item, index) => {
                  const intId = item.internationalLicenseID ?? item.InternationalLicenseID;
                  const localId = item.issuedUsingLocalLicenseID ?? item.IssuedUsingLocalLicenseID ?? item.localLicenseID;
                  const driverId = item.driverID ?? item.DriverID;
                  const issueDate = item.issueDate ?? item.IssueDate;
                  const expirationDate = item.expirationDate ?? item.ExpirationDate;
                  const isActive = item.isActive ?? item.IsActive ?? true;

                  return (
                    <tr key={index} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '12px 15px', fontWeight: 'bold' }}>#{intId}</td>
                      <td style={{ padding: '12px 15px' }}>{localId}</td>
                      <td style={{ padding: '12px 15px' }}>{driverId}</td>
                      <td style={{ padding: '12px 15px' }}>{issueDate ? new Date(issueDate).toLocaleDateString('ar-EG') : '-'}</td>
                      <td style={{ padding: '12px 15px' }}>{expirationDate ? new Date(expirationDate).toLocaleDateString('ar-EG') : '-'}</td>
                      <td style={{ padding: '12px 15px' }}>
                        <span style={{
                          padding: '4px 8px',
                          borderRadius: '4px',
                          fontSize: '12px',
                          backgroundColor: isActive ? '#dcfce7' : '#fee2e2',
                          color: isActive ? '#15803d' : '#b91c1c'
                        }}>
                          {isActive ? 'فعالة' : 'منتهية'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                    لا توجد بيانات للعرض (أو لم يتم إضافة رخص دولية بعد في قاعدة البيانات)
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}