import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './Sidebar';

// 1. استدعاء المكونات (تأكدي من وجود هذه الملفات في مجلد src)
import Dashboard from './Dashboard';                   // أو الصفحة الرئيسية لديكِ
import ApplicationsList from './ApplicationsList';
import PeopleList from './PeopleList';
import UsersList from './UsersList';

import RenewLicense from './RenewLicense';             // تجديد رخصة
import ReplacementLicense from './ReplacementLicense'; // بدل تالف / ضائع
import IssueInternationalLicense from './InternationalLicenses'; // إصدار دولية
import InternationalLicensesList from './InternationalLicensesList'; // قائمة الدولية
import DetainLicense from './DetainLicense';
import ReleaseLicense from './ReleaseLicense';

export default function App() {
  return (
    <Router>
      <div dir="rtl" style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f8fafc', fontFamily: 'sans-serif' }}>
        {/* القائمة الجانبية يمين الشاشة */}
        <Sidebar />

        {/* محتوى الصفحة الرئيسي */}
        <main style={{ flex: 1, padding: '25px', overflowY: 'auto' }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/applications" element={<ApplicationsList />} />
            <Route path="/people" element={<PeopleList />} />
            <Route path="/users" element={<UsersList />} />

            {/* خدمات الرخص */}
            <Route path="/licenses/renew" element={<RenewLicense />} />
            <Route path="/licenses/replacement" element={<ReplacementLicense />} />
            <Route path="/licenses/international/issue" element={<IssueInternationalLicense />} />
            <Route path="/licenses/international/list" element={<InternationalLicensesList />} />
            
            {/* الحجز وفك الحجز */}
            <Route path="/licenses/detain" element={<DetainLicense />} />
            <Route path="/licenses/release" element={<ReleaseLicense />} />

            {/* مسار احتياطي للتعامل مع أي رابط غير معروف */}
            <Route path="*" element={<h3 style={{ textAlign: 'center', marginTop: '50px' }}>الصفحة غير موجودة</h3>} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}