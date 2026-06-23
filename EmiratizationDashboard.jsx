import React, { useState, useEffect } from 'react';

export default function EmiratizationDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [whatIfCategory, setWhatIfCategory] = useState("information_technology");
  const [additionalHires, setAdditionalHires] = useState(1);
  const [whatIfResult, setWhatIfResult] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/v1/emiratization/dashboard");
      const json = await res.json();
      setData(json);
      setLoading(false);
    } catch (err) {
      console.error("Failed to load Emiratization dashboard stats:", err);
      setLoading(false);
    }
  };

  const handleWhatIfModel = async (category, count) => {
    try {
      const res = await fetch(`/api/v1/emiratization/what-if?category=${category}&additional_hires=${count}`);
      const json = await res.json();
      setWhatIfResult(json);
    } catch (err) {
      console.error(err);
    }
  };

  const triggerExportReport = async () => {
    window.open("/api/v1/emiratization/report/generate", "_blank");
  };

  if (loading) {
    return <div style={{ color: 'var(--text-disabled)', fontFamily: 'monospace', padding: 24 }}>LOADING EMIRATIZATION COMPLIANCE COCKPIT...</div>;
  }

  const overall = data?.overall_compliance_percentage || 0;
  const isCompliant = overall >= 100;

  return (
    <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 24, background: '#0A0D12', minHeight: '100vh', color: '#FFF', fontFamily: 'sans-serif' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1F2937', paddingBottom: 16 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#10B981', fontFamily: 'monospace' }}>MOHRE EMIRATIZATION COMPLIANCE MANAGER</h1>
          <span style={{ fontSize: 11, color: '#9CA3AF' }}>NAFIS PORTAL SYNC · AED 72,000 ANNUAL FINE MITIGATION COCKPIT</span>
        </div>
        <button 
          onClick={triggerExportReport}
          style={{ background: '#10B981', border: 'none', borderRadius: 4, color: '#000', fontWeight: 'bold', fontSize: 12, padding: '8px 16px', cursor: 'pointer' }}
        >
          Export Official Nafis Sheet
        </button>
      </div>

      {/* Grid: Gauge & Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 24 }}>
        
        {/* Left: Circular Gauge */}
        <div style={{ background: '#111827', border: '1px solid #1F2937', borderRadius: 8, padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#9CA3AF', fontFamily: 'monospace' }}>COMPLIANCE RATE</span>
          
          <div style={{ position: 'relative', width: 150, height: 150, borderRadius: '50%', background: `conic-gradient(#10B981 ${overall}%, #1F2937 0%)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: 120, height: 120, borderRadius: '50%', background: '#111827', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: 28, fontWeight: 800, color: '#FFF' }}>{overall}%</span>
              <span style={{ fontSize: 9, color: isCompliant ? '#10B981' : '#EF4444', fontWeight: 700 }}>{isCompliant ? "COMPLIANT" : "UNDER TARGET"}</span>
            </div>
          </div>

          <div style={{ textAlign: 'center', fontSize: 11, color: '#9CA3AF' }}>
            Current target requires 10% skilled roles & 2% general private workforce Emirati nationals.
          </div>
        </div>

        {/* Right: Metric totals */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          <div style={{ background: '#111827', border: '1px solid #1F2937', borderRadius: 8, padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 10, fontWeight: 700, color: '#EF4444', fontFamily: 'monospace' }}>TOTAL FINE EXPOSURE</span>
            <div style={{ fontSize: 24, fontWeight: 'bold', margin: '12px 0 4px', color: '#EF4444' }}>AED {data?.total_fine_exposure_aed.toLocaleString()}</div>
            <span style={{ fontSize: 9, color: '#6B7280' }}>Based on AED 6,000/month per shortfall</span>
          </div>

          <div style={{ background: '#111827', border: '1px solid #1F2937', borderRadius: 8, padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 10, fontWeight: 700, color: '#10B981', fontFamily: 'monospace' }}>NAFIS SUBSIDIES RECEIVABLE</span>
            <div style={{ fontSize: 24, fontWeight: 'bold', margin: '12px 0 4px', color: '#10B981' }}>AED {data?.total_subsidy_receivable_aed.toLocaleString()}</div>
            <span style={{ fontSize: 9, color: '#6B7280' }}>Government monthly grants</span>
          </div>

          <div style={{ background: '#111827', border: '1px solid #1F2937', borderRadius: 8, padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 10, fontWeight: 700, color: '#F59E0B', fontFamily: 'monospace' }}>NET COMPLIANCE COST</span>
            <div style={{ fontSize: 24, fontWeight: 'bold', margin: '12px 0 4px', color: '#F59E0B' }}>AED {data?.net_cost_aed.toLocaleString()}</div>
            <span style={{ fontSize: 9, color: '#6B7280' }}>Fines offset by active subsidies</span>
          </div>
        </div>
      </div>

      {/* Table: Categories Details */}
      <div style={{ background: '#111827', border: '1px solid #1F2937', borderRadius: 8, padding: 20 }}>
        <h2 style={{ fontSize: 13, fontWeight: 700, color: '#10B981', margin: '0 0 16px 0', fontFamily: 'monospace' }}>JOB CATEGORY BREAKDOWNS</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #374151', color: '#9CA3AF' }}>
              <th style={{ padding: '8px 0' }}>Job Category</th>
              <th>Total Employees</th>
              <th>Emirati Employees</th>
              <th>Required Quota</th>
              <th>Required Headcount</th>
              <th>Shortfall</th>
              <th style={{ textAlign: 'right' }}>Fine Exposure</th>
            </tr>
          </thead>
          <tbody>
            {data?.categories.map((cat, idx) => (
              <tr key={idx} style={{ borderBottom: '1px solid #1F2937' }}>
                <td style={{ padding: '12px 0', textTransform: 'capitalize', fontWeight: 'bold' }}>{cat.job_category.replace('_', ' ')}</td>
                <td>{cat.total_employees_in_category}</td>
                <td>{cat.actual_count}</td>
                <td>{cat.required_percentage}%</td>
                <td>{cat.required_count}</td>
                <td style={{ color: cat.shortfall > 0 ? '#EF4444' : '#10B981', fontWeight: 'bold' }}>{cat.shortfall}</td>
                <td style={{ textAlign: 'right' }}>AED {cat.fine_exposure_aed.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Scenario modeller */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        
        {/* Left: Slider what-if modeller */}
        <div style={{ background: '#111827', border: '1px solid #1F2937', borderRadius: 8, padding: 20 }}>
          <h2 style={{ fontSize: 13, fontWeight: 700, color: '#10B981', margin: '0 0 16px 0', fontFamily: 'monospace' }}>SCENARIO MODELLER</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ fontSize: 11, color: '#9CA3AF', display: 'block', marginBottom: 6 }}>Target Category</label>
              <select 
                value={whatIfCategory}
                onChange={(e) => { setWhatIfCategory(e.target.value); handleWhatIfModel(e.target.value, additionalHires); }}
                style={{ width: '100%', padding: 8, background: '#1F2937', border: '1px solid #374151', color: '#FFF', borderRadius: 4 }}
              >
                <option value="information_technology">IT & Software</option>
                <option value="engineering">Engineering</option>
                <option value="finance_accounting">Finance & Accounting</option>
                <option value="legal">Legal</option>
                <option value="human_resources">HR</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: 11, color: '#9CA3AF', display: 'flex', justifyContent: 'space-between' }}>
                <span>Additional Emirati Hires</span>
                <span>{additionalHires} candidates</span>
              </label>
              <input 
                type="range" 
                min="1" 
                max="10" 
                value={additionalHires}
                onChange={(e) => { setAdditionalHires(Number(e.target.value)); handleWhatIfModel(whatIfCategory, Number(e.target.value)); }}
                style={{ width: '100%', accentColor: '#10B981', marginTop: 8 }}
              />
            </div>

            {whatIfResult && (
              <div style={{ padding: 12, background: 'rgba(16, 185, 129, 0.08)', border: '1px dashed #10B981', borderRadius: 4, fontSize: 12 }}>
                <div><strong>Shortfall reduction:</strong> {whatIfResult.old_shortfall} → {whatIfResult.new_shortfall}</div>
                <div><strong>Estimated fine reduction:</strong> <span style={{ color: '#10B981' }}>AED {whatIfResult.fine_reduction_aed.toLocaleString()}</span></div>
                <div><strong>Remaining Exposure:</strong> AED {whatIfResult.new_fine_exposure_aed.toLocaleString()}</div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Pipeline tracker */}
        <div style={{ background: '#111827', border: '1px solid #1F2937', borderRadius: 8, padding: 20 }}>
          <h2 style={{ fontSize: 13, fontWeight: 700, color: '#10B981', margin: '0 0 16px 0', fontFamily: 'monospace' }}>EMIRATI HIRE PIPELINE</h2>
          <div style={{ display: 'flex', flexSpace: 'column', gap: 12 }}>
            {data?.hire_pipeline.length === 0 ? (
              <div style={{ fontSize: 11, color: '#6B7280', textAlign: 'center', padding: 20 }}>No active candidates currently in interview pipeline.</div>
            ) : (
              data?.hire_pipeline.map((cand, idx) => (
                <div key={idx} style={{ padding: 12, background: '#1F2937', borderRadius: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 'bold' }}>{cand.candidate_name_en}</div>
                    <div style={{ fontSize: 10, color: '#9CA3AF' }}>Stage: {cand.interview_stage} · Starts: {cand.target_start_date}</div>
                  </div>
                  <span style={{ fontSize: 9, padding: '2px 6px', background: '#10B981', color: '#000', borderRadius: 2, fontWeight: 'bold' }}>{cand.target_job_category.toUpperCase()}</span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
