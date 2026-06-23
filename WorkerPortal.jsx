import React, { useState, useEffect } from 'react';

// Setup translation templates matching en.json/ar.json keys
const dict = {
  "en-AE": {
    "nav_home": "Home",
    "nav_salary": "My Salary",
    "nav_documents": "Documents",
    "nav_grievance": "File Grievance",
    "nav_info": "Know Rights",
    "button_login": "Log In",
    "button_submit": "Submit",
    "button_back": "Back",
    "basic_salary": "Basic Salary",
    "allowances": "Allowances",
    "net_pay": "Net Pay",
    "wps_ref": "WPS Confirmation",
    "passport_withheld": "Passport withheld by employer (Illegal)",
    "physical_abuse": "Verbal or physical abuse"
  },
  "ar-AE": {
    "nav_home": "الرئيسية",
    "nav_salary": "راتبي",
    "nav_documents": "مستنداتي",
    "nav_grievance": "تقديم شكوى",
    "nav_info": "اعرف حقوقك",
    "button_login": "تسجيل الدخول",
    "button_submit": "إرسال",
    "button_back": "رجوع",
    "basic_salary": "الراتب الأساسي",
    "allowances": "البدلات",
    "net_pay": "صافي الراتب",
    "wps_ref": "تأكيد حماية الأجور (WPS)",
    "passport_withheld": "حجز جواز السفر من قبل صاحب العمل (غير قانوني)",
    "physical_abuse": "الإساءة اللفظية أو الجسدية"
  }
};

export default function WorkerPortal() {
  const [locale, setLocale] = useState("en-AE");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [emiratesId, setEmiratesId] = useState("");
  const [pin, setPin] = useState("");
  const [activeTab, setActiveTab] = useState("home");
  
  // States
  const [profile, setProfile] = useState(null);
  const [slips, setSlips] = useState([]);
  const [grievances, setGrievances] = useState([]);
  const [category, setCategory] = useState("Salary not paid on time");
  const [description, setDescription] = useState("");
  const [contactMethod, setContactMethod] = useState("phone");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [grievanceRef, setGrievanceRef] = useState(null);

  const t = (key) => dict[locale][key] || dict["en-AE"][key] || key;
  const isRtl = locale === "ar-AE";

  const handleLogin = async () => {
    try {
      const res = await fetch(`/api/v1/worker/auth/login?emirates_id=${emiratesId}&pin=${pin}`, { method: 'POST' });
      const json = await res.json();
      if (res.ok) {
        setIsAuthenticated(true);
        setLocale(json.locale);
        // Load data
        // For simplicity, we use mock worker ID "worker-1"
        fetchProfile("worker-1");
        fetchSlips("worker-1");
        fetchGrievances("worker-1");
      } else {
        alert(json.detail || "Authentication Failed");
      }
    } catch (err) {
      alert("Error reaching login gateway.");
    }
  };

  const fetchProfile = async (id) => {
    const res = await fetch(`/api/v1/worker/profile?worker_id=${id}`);
    const json = await res.json();
    setProfile(json);
  };

  const fetchSlips = async (id) => {
    const res = await fetch(`/api/v1/worker/salary-slips?worker_id=${id}`);
    const json = await res.json();
    setSlips(json);
  };

  const fetchGrievances = async (id) => {
    const res = await fetch(`/api/v1/worker/grievances?worker_id=${id}`);
    const json = await res.json();
    setGrievances(json);
  };

  const handleSubmitGrievance = async () => {
    try {
      const res = await fetch(`/api/v1/worker/grievances?worker_id=worker-1&category=${category}&description=${description}&preferred_contact=${contactMethod}&is_anonymous=${isAnonymous}`, { method: 'POST' });
      const json = await res.json();
      if (res.ok) {
        setGrievanceRef(json.reference_number);
        fetchGrievances("worker-1");
        setDescription("");
      } else {
        alert(json.detail);
      }
    } catch (err) {
      alert("Error submitting complaint.");
    }
  };

  return (
    <div dir={isRtl ? "rtl" : "ltr"} style={{ background: '#090D16', color: '#FFF', minHeight: '100vh', fontFamily: 'sans-serif', padding: 16, maxWidth: 450, margin: '0 auto', border: '1px solid #1F2937' }}>
      
      {/* Language Selector */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
        <span style={{ fontSize: 12, fontWeight: 'bold', color: '#10B981', fontFamily: 'monospace' }}>AETHERLYNX WORKER GATEWAY</span>
        <select 
          value={locale} 
          onChange={(e) => setLocale(e.target.value)}
          style={{ background: '#1F2937', color: '#FFF', border: 'none', borderRadius: 4, padding: '2px 8px', fontSize: 11 }}
        >
          <option value="en-AE">🇺🇦 English (UAE)</option>
          <option value="ar-AE">🇦🇪 العربية (RTL)</option>
        </select>
      </div>

      {!isAuthenticated ? (
        // Login PIN Panel
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '40px 10px' }}>
          <h2 style={{ fontSize: 18, textAlign: 'center', margin: 0 }}>Log In / تسجيل الدخول</h2>
          <span style={{ fontSize: 12, color: '#9CA3AF', textAlign: 'center' }}>Enter Emirates ID & 4-Digit PIN code</span>
          
          <div>
            <label style={{ fontSize: 11, color: '#9CA3AF', display: 'block', marginBottom: 6 }}>Emirates ID (رقم الهوية الوطنية)</label>
            <input 
              type="text" 
              placeholder="784-YYYY-XXXXXXX-X"
              value={emiratesId}
              onChange={(e) => setEmiratesId(e.target.value)}
              style={{ width: '100%', height: 48, background: '#1F2937', border: '1px solid #374151', borderRadius: 4, color: '#FFF', padding: '0 12px', boxSizing: 'border-box' }}
            />
          </div>

          <div>
            <label style={{ fontSize: 11, color: '#9CA3AF', display: 'block', marginBottom: 6 }}>PIN Code (رمز المرور)</label>
            <input 
              type="password" 
              maxLength={4}
              placeholder="••••"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              style={{ width: '100%', height: 48, background: '#1F2937', border: '1px solid #374151', borderRadius: 4, color: '#FFF', padding: '0 12px', letterSpacing: 8, textAlign: 'center', boxSizing: 'border-box' }}
            />
          </div>

          <button 
            onClick={handleLogin}
            style={{ width: '100%', height: 48, background: '#10B981', color: '#000', border: 'none', borderRadius: 4, fontWeight: 'bold', fontSize: 14, cursor: 'pointer', marginTop: 12 }}
          >
            {t("button_login")}
          </button>
        </div>
      ) : (
        // Main Portal Content
        <div>
          {/* Worker Profile Card */}
          <div style={{ background: '#111827', border: '1px solid #1F2937', borderRadius: 8, padding: 16, marginBottom: 20 }}>
            <div style={{ fontSize: 14, fontWeight: 'bold' }}>{isRtl ? profile?.name_ar : profile?.name_en}</div>
            <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 4 }}>ID: {profile?.emirates_id} · {profile?.employer_name}</div>
          </div>

          {/* Navigation Tabs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 20 }}>
            <button 
              onClick={() => setActiveTab("home")}
              style={{ height: 44, background: activeTab === 'home' ? '#10B981' : '#1F2937', color: activeTab === 'home' ? '#000' : '#FFF', border: 'none', borderRadius: 4, fontSize: 11, fontWeight: 'bold', cursor: 'pointer' }}
            >
              {t("nav_home")}
            </button>
            <button 
              onClick={() => setActiveTab("salary")}
              style={{ height: 44, background: activeTab === 'salary' ? '#10B981' : '#1F2937', color: activeTab === 'salary' ? '#000' : '#FFF', border: 'none', borderRadius: 4, fontSize: 11, fontWeight: 'bold', cursor: 'pointer' }}
            >
              {t("nav_salary")}
            </button>
            <button 
              onClick={() => setActiveTab("grievance")}
              style={{ height: 44, background: activeTab === 'grievance' ? '#10B981' : '#1F2937', color: activeTab === 'grievance' ? '#000' : '#FFF', border: 'none', borderRadius: 4, fontSize: 11, fontWeight: 'bold', cursor: 'pointer' }}
            >
              {t("nav_grievance")}
            </button>
          </div>

          {/* Screen Content Panels */}
          {activeTab === 'home' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ background: '#111827', border: '1px solid #1F2937', borderRadius: 8, padding: 16 }}>
                <h3 style={{ margin: '0 0 12px 0', fontSize: 13, color: '#10B981' }}>WPS SALARY STATUS</h3>
                <div style={{ fontSize: 16, fontWeight: 'bold', color: '#10B981' }}>PAID / تم الدفع</div>
                <span style={{ fontSize: 11, color: '#9CA3AF', display: 'block', marginTop: 4 }}>WPS confirm code received from MOHRE.</span>
              </div>

              <div style={{ background: '#111827', border: '1px solid #1F2937', borderRadius: 8, padding: 16 }}>
                <h3 style={{ margin: '0 0 12px 0', fontSize: 13, color: '#10B981' }}>VISA EXPIRY WARNING</h3>
                <div style={{ fontSize: 12, color: '#FFF' }}>Your residency permit is valid and secure. Expires in 180 days.</div>
              </div>
            </div>
          )}

          {activeTab === 'salary' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h3 style={{ margin: 0, fontSize: 14, color: '#10B981' }}>{t("title")}</h3>
              {slips.map((slip, idx) => (
                <div key={idx} style={{ background: '#111827', border: '1px solid #1F2937', borderRadius: 8, padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #374151', paddingBottom: 8, fontWeight: 'bold' }}>
                    <span>{slip.month}</span>
                    <span style={{ color: '#10B981' }}>AED {slip.net_pay_aed}</span>
                  </div>
                  <div style={{ fontSize: 11, display: 'flex', justifyContent: 'space-between', color: '#9CA3AF' }}>
                    <span>{t("basic_salary")}</span>
                    <span>AED {slip.basic_salary_aed}</span>
                  </div>
                  <div style={{ fontSize: 11, display: 'flex', justifyContent: 'space-between', color: '#9CA3AF' }}>
                    <span>{t("allowances")}</span>
                    <span>AED {slip.allowance_aed}</span>
                  </div>
                  <div style={{ fontSize: 10, background: '#1F2937', padding: '6px 8px', borderRadius: 4, display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                    <span>{t("wps_ref")}:</span>
                    <span style={{ fontFamily: 'monospace' }}>{slip.wps_reference}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'grievance' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h3 style={{ margin: 0, fontSize: 14, color: '#10B981' }}>{t("nav_grievance")}</h3>
              
              <div>
                <label style={{ fontSize: 11, color: '#9CA3AF', display: 'block', marginBottom: 6 }}>{t("category_label")}</label>
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  style={{ width: '100%', height: 44, background: '#1F2937', border: '1px solid #374151', color: '#FFF', borderRadius: 4 }}
                >
                  <option value="Salary not paid on time">Salary not paid on time</option>
                  <option value="Passport withheld by employer">{t("passport_withheld")}</option>
                  <option value="Verbal or physical abuse">{t("physical_abuse")}</option>
                  <option value="Accommodation issues">Accommodation issues</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: 11, color: '#9CA3AF', display: 'block', marginBottom: 6 }}>{t("desc_label")}</label>
                <textarea 
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={{ width: '100%', background: '#1F2937', border: '1px solid #374151', color: '#FFF', borderRadius: 4, padding: 8, boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <input 
                  type="checkbox" 
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  style={{ width: 20, height: 20, accentColor: '#10B981' }}
                />
                <label style={{ fontSize: 11, color: '#9CA3AF' }}>{t("anonymous_label")}</label>
              </div>

              <button 
                onClick={handleSubmitGrievance}
                style={{ width: '100%', height: 48, background: '#10B981', color: '#000', border: 'none', borderRadius: 4, fontWeight: 'bold', cursor: 'pointer' }}
              >
                {t("button_submit")}
              </button>

              {grievanceRef && (
                <div style={{ padding: 12, background: 'rgba(16, 185, 129, 0.08)', border: '1px dashed #10B981', borderRadius: 4, fontSize: 11, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div><strong>{t("ref_number")}:</strong> {grievanceRef}</div>
                  <div>{t("response_time")}</div>
                  <div>{t("hotline_text")}</div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
