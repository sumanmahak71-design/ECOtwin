import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  MapPin,
  ShieldCheck,
  Upload,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useEco } from '../context/EcoContext';
import { ActivityCategory, EvidenceType } from '../types/ecotwin';

type FootprintTab = 'calculator' | 'billAnalyzer' | 'submitActivity' | 'verifications';

const PIE_COLORS = ['#15803d', '#0ea5e9', '#d97706', '#64748b'];

export function FootprintSection() {
  const {
    t,
    currentUser,
    users,
    switchDemoUser,
    activities,
    verificationRequests,
    lastBillAnalysis,
    calculateFootprint,
    analyzeElectricityBill,
    submitActivity,
    respondToVerification,
    resubmitActivityInfo,
  } = useEco();

  const [tab, setTab] = useState<FootprintTab>('calculator');

  // Calculator state
  const [electricityKwh, setElectricityKwh] = useState(140);
  const [transportKm, setTransportKm] = useState(280);
  const [lpgCylinders, setLpgCylinders] = useState(1);
  const [wasteKg, setWasteKg] = useState(32);
  const [dietType, setDietType] = useState<'plant_based' | 'balanced' | 'meat_heavy'>('balanced');

  // Bill analyzer state
  const [billFileName, setBillFileName] = useState('');
  const [billMimeType, setBillMimeType] = useState('');
  const [billBase64, setBillBase64] = useState<string | undefined>(undefined);
  const [billUnitsHint, setBillUnitsHint] = useState(240);
  const [analyzingBill, setAnalyzingBill] = useState(false);

  // Activity submission state
  const otherUsers = users.filter((u) => u.uid !== currentUser.uid);
  const [category, setCategory] = useState<ActivityCategory>('tree_plantation');
  const [actTitle, setActTitle] = useState('');
  const [actDesc, setActDesc] = useState('');
  const [quantity, setQuantity] = useState(2);
  const [unit, setUnit] = useState('trees');
  const [evidenceType, setEvidenceType] = useState<EvidenceType>('photo');
  const [evidenceName, setEvidenceName] = useState('');
  const [evidencePreviewUrl, setEvidencePreviewUrl] = useState<string | undefined>(undefined);
  const [location, setLocation] = useState('');
  const [city, setCity] = useState(currentUser.city);
  const [wardNumber, setWardNumber] = useState(currentUser.wardNumber);
  const [verifierId, setVerifierId] = useState(otherUsers[0]?.uid || 'demo_priya');

  // Verifier comments map
  const [reviewComments, setReviewComments] = useState<Record<string, string>>({});
  const [resubmitNotes, setResubmitNotes] = useState<Record<string, string>>({});

  const breakdownChartData = [
    { name: 'Electricity & Gas', value: currentUser.emissionBreakdown.electricity },
    { name: 'Transport', value: currentUser.emissionBreakdown.transport },
    { name: 'Diet', value: currentUser.emissionBreakdown.diet },
    { name: 'Waste', value: currentUser.emissionBreakdown.waste },
  ];

  const handleBillFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBillFileName(file.name);
    setBillMimeType(file.type || 'application/pdf');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBillBase64(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleEvidenceFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEvidenceName(file.name);
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') setEvidencePreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setEvidencePreviewUrl(undefined);
    }
  };

  const handleCategoryChange = (cat: ActivityCategory) => {
    setCategory(cat);
    const defaultUnits: Record<ActivityCategory, string> = {
      tree_plantation: 'trees',
      cycling: 'km',
      recycling: 'kg',
      electricity_conservation: 'kWh saved',
      solar: 'kWh generated',
      public_transit: 'km',
    };
    setUnit(defaultUnits[cat]);
  };

  const handleActivitySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actTitle.trim() || !location.trim() || !city.trim() || !wardNumber.trim()) return;
    await submitActivity({
      category,
      title: actTitle,
      description: actDesc,
      quantity: Math.max(1, quantity),
      unit,
      evidenceType,
      evidenceName: evidenceName || `${category}_proof.${evidenceType === 'photo' ? 'jpg' : evidenceType === 'video' ? 'mp4' : 'pdf'}`,
      evidencePreviewUrl,
      location,
      city,
      wardNumber,
      verifierId: verifierId === currentUser.uid ? otherUsers[0]?.uid || verifierId : verifierId,
    });
    setActTitle('');
    setActDesc('');
    setEvidenceName('');
    setEvidencePreviewUrl(undefined);
    setLocation('');
    setTab('verifications');
  };

  const incomingRequests = verificationRequests.filter((r) => r.verifierId === currentUser.uid);
  const outgoingRequests = verificationRequests.filter((r) => r.requesterId === currentUser.uid);
  const myActivities = activities.filter((a) => a.userId === currentUser.uid);

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {t.footprint.title}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t.footprint.subtitle}</p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400 font-mono-num">
          <span>Score: {currentUser.carbonScore}/100</span>
          <span>·</span>
          <span>{currentUser.monthlyEmissionsKg} kg CO₂e/mo</span>
        </div>
      </div>

      {/* Segmented Tab Controls */}
      <div className="flex flex-wrap gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-fit">
        {(
          [
            ['calculator', t.footprint.tabs.calculator],
            ['billAnalyzer', t.footprint.tabs.billAnalyzer],
            ['submitActivity', t.footprint.tabs.submitActivity],
            ['verifications', t.footprint.tabs.verifications],
          ] as [FootprintTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap eco-transition ${
              tab === id
                ? 'bg-white dark:bg-slate-800 text-emerald-800 dark:text-emerald-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {label}
            {id === 'verifications' &&
              incomingRequests.filter((r) => r.status === 'pending' || r.status === 'info_requested').length > 0 && (
                <span className="ml-1.5 font-mono-num text-amber-700 dark:text-amber-400">
                  ({incomingRequests.filter((r) => r.status === 'pending' || r.status === 'info_requested').length})
                </span>
              )}
          </button>
        ))}
      </div>

      {/* TAB 1: Carbon Calculator */}
      {tab === 'calculator' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              calculateFootprint({
                electricityKwh,
                transportKm,
                lpgCylinders,
                wasteKg,
                dietType,
              });
            }}
            className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5"
          >
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {t.footprint.calcTitle}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.footprint.electricityLabel}
                </label>
                <input
                  type="number"
                  min={0}
                  max={5000}
                  value={electricityKwh}
                  onChange={(e) => setElectricityKwh(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono-num"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.footprint.transportLabel}
                </label>
                <input
                  type="number"
                  min={0}
                  max={10000}
                  value={transportKm}
                  onChange={(e) => setTransportKm(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono-num"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.footprint.lpgLabel}
                </label>
                <input
                  type="number"
                  min={0}
                  max={10}
                  step={0.5}
                  value={lpgCylinders}
                  onChange={(e) => setLpgCylinders(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono-num"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.footprint.wasteLabel}
                </label>
                <input
                  type="number"
                  min={0}
                  max={500}
                  value={wasteKg}
                  onChange={(e) => setWasteKg(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono-num"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {t.footprint.dietLabel}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ['plant_based', 'Plant-Rich'],
                    ['balanced', 'Balanced'],
                    ['meat_heavy', 'High Meat'],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setDietType(val)}
                    className={`py-2 px-3 rounded-lg border text-xs font-medium eco-transition ${
                      dietType === val
                        ? 'bg-emerald-700 border-emerald-700 text-white'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold eco-transition"
            >
              {t.footprint.calculateBtn}
            </button>
          </form>

          {/* Breakdown Chart */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              {t.footprint.categoryBreakdown}
            </h3>
            <div className="h-56 w-full mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={breakdownChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={78}
                    paddingAngle={3}
                  >
                    {breakdownChartData.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 mt-2">
              {breakdownChartData.map((item, idx) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                    <span
                      className="w-2.5 h-2.5 rounded-sm inline-block"
                      style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                    />
                    {item.name}
                  </span>
                  <span className="font-mono-num font-semibold text-slate-900 dark:text-slate-100">
                    {item.value} kg CO₂e
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Electricity Bill Analyzer */}
      {tab === 'billAnalyzer' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {t.footprint.billTitle}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">{t.footprint.billDesc}</p>

            <label className="block border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-6 text-center cursor-pointer hover:border-emerald-500 eco-transition">
              <Upload className="w-7 h-7 mx-auto text-emerald-600 mb-2" />
              <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                {billFileName || t.footprint.uploadBillBtn}
              </div>
              <div className="text-xs text-slate-500 mt-1">PDF, PNG, JPG up to 5 MB</div>
              <input
                type="file"
                accept=".pdf,image/png,image/jpeg,image/webp"
                onChange={handleBillFileChange}
                className="hidden"
              />
            </label>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Units on Bill (optional fallback hint in kWh)
              </label>
              <input
                type="number"
                min={10}
                max={4000}
                value={billUnitsHint}
                onChange={(e) => setBillUnitsHint(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono-num"
              />
            </div>

            <button
              disabled={analyzingBill}
              onClick={async () => {
                setAnalyzingBill(true);
                await analyzeElectricityBill({
                  fileName: billFileName || 'monthly_electricity_bill.pdf',
                  mimeType: billMimeType || 'application/pdf',
                  base64Data: billBase64,
                  monthlyUnitsHint: billUnitsHint,
                });
                setAnalyzingBill(false);
              }}
              className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-sm font-semibold eco-transition"
            >
              {analyzingBill ? 'Analyzing...' : t.footprint.analyzeBillBtn}
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Bill Impact Report
              </h3>
              {lastBillAnalysis && (
                <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  {lastBillAnalysis.mode === 'gemini' ? 'Gemini Multimodal' : 'Simulated Bill Parser'}
                </span>
              )}
            </div>

            {lastBillAnalysis ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div className="text-xs text-slate-500">Extracted Usage</div>
                    <div className="font-mono-num text-xl font-bold mt-1">{lastBillAnalysis.kwh} kWh</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div className="text-xs text-slate-500">Grid Emissions</div>
                    <div className="font-mono-num text-xl font-bold mt-1 text-amber-600 dark:text-amber-400">
                      {lastBillAnalysis.co2Kg} kg CO₂e
                    </div>
                  </div>
                </div>
                <div className="text-xs text-slate-500">
                  {lastBillAnalysis.providerName} · {lastBillAnalysis.billingMonth}
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300">{lastBillAnalysis.summary}</p>
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 list-disc pl-4">
                  {lastBillAnalysis.recommendations.map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
                <button
                  onClick={() => {
                    setElectricityKwh(lastBillAnalysis.kwh);
                    setTab('calculator');
                  }}
                  className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800"
                >
                  Apply {lastBillAnalysis.kwh} kWh to Calculator
                </button>
              </div>
            ) : (
              <div className="py-12 text-center text-sm text-slate-500">
                Upload a bill or run the analyzer with your kWh reading to inspect monthly electricity emissions.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Submit Eco Activity */}
      {tab === 'submitActivity' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleActivitySubmit}
            className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4"
          >
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {t.footprint.submitTitle}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">{t.footprint.activityCategory}</label>
                <select
                  value={category}
                  onChange={(e) => handleCategoryChange(e.target.value as ActivityCategory)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  <option value="tree_plantation">Tree Plantation</option>
                  <option value="cycling">Cycling Commute</option>
                  <option value="recycling">Waste Recycling</option>
                  <option value="electricity_conservation">Electricity Conservation</option>
                  <option value="solar">Rooftop Solar Generation</option>
                  <option value="public_transit">Public Transit Shift</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  {t.footprint.quantityLabel} ({unit})
                </label>
                <input
                  type="number"
                  min={1}
                  max={10000}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono-num"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">{t.footprint.activityTitle}</label>
              <input
                type="text"
                required
                value={actTitle}
                onChange={(e) => setActTitle(e.target.value)}
                placeholder="e.g., Planted 3 banyan saplings near Ward 14 school"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">{t.footprint.activityDesc}</label>
              <textarea
                rows={2}
                value={actDesc}
                onChange={(e) => setActDesc(e.target.value)}
                placeholder="Describe methodology, date, or conservation details..."
                className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">{t.footprint.locationLabel}</label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="12th Main Road"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{t.common.city}</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{t.common.ward}</label>
                <input
                  type="text"
                  required
                  value={wardNumber}
                  onChange={(e) => setWardNumber(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">{t.footprint.evidenceType}</label>
                <select
                  value={evidenceType}
                  onChange={(e) => setEvidenceType(e.target.value as EvidenceType)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  <option value="photo">Photo Proof</option>
                  <option value="video">Video Proof</option>
                  <option value="document">Document / Utility PDF</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{t.footprint.assignVerifier}</label>
                <select
                  value={verifierId}
                  onChange={(e) => setVerifierId(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  {otherUsers.map((u) => (
                    <option key={u.uid} value={u.uid}>
                      {u.name} ({u.city} · {u.wardNumber})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">{t.footprint.evidenceFile}</label>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <label className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 w-fit">
                  <span>{evidenceName ? `Attached: ${evidenceName}` : 'Upload Photo / Video / Document'}</span>
                  <input
                    type="file"
                    accept="image/*,video/*,.pdf,.doc,.docx"
                    onChange={handleEvidenceFileChange}
                    className="hidden"
                  />
                </label>
                {evidencePreviewUrl && (
                  <img
                    src={evidencePreviewUrl}
                    alt="Uploaded evidence preview"
                    className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                  />
                )}
              </div>
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold eco-transition"
            >
              {t.footprint.submitForVerification}
            </button>
          </form>

          {/* Submission History */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              {t.footprint.historyTitle}
            </h3>
            <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
              {myActivities.map((a) => (
                <div
                  key={a.id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {a.title}
                    </div>
                    <span className="text-[11px] font-mono-num text-emerald-700 dark:text-emerald-400 shrink-0">
                      +{a.creditsPending} cr
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Verifier: {a.verifierName} · {a.wardNumber}
                  </div>
                  <div className="text-xs font-medium">
                    {a.status === 'approved' && (
                      <span className="text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {t.common.approved} (Credits Awarded)
                      </span>
                    )}
                    {a.status === 'pending_verification' && (
                      <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> {t.common.pending}
                      </span>
                    )}
                    {a.status === 'rejected' && (
                      <span className="text-red-600 dark:text-red-400 flex items-center gap-1">
                        <XCircle className="w-3.5 h-3.5" /> {t.common.rejected}
                      </span>
                    )}
                    {a.status === 'needs_info' && (
                      <div className="space-y-2">
                        <span className="text-sky-600 dark:text-sky-400 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" /> {t.common.needsInfo}: {a.verificationNote}
                        </span>
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            placeholder="Add clarifying details..."
                            value={resubmitNotes[a.id] || ''}
                            onChange={(e) =>
                              setResubmitNotes((prev) => ({ ...prev, [a.id]: e.target.value }))
                            }
                            className="flex-1 h-8 px-2 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs"
                          />
                          <button
                            onClick={() =>
                              resubmitActivityInfo(
                                a.id,
                                resubmitNotes[a.id] || `${a.description} (Updated proof provided)`,
                                a.evidenceName,
                              )
                            }
                            className="px-2.5 py-1 rounded bg-emerald-700 text-white text-[11px] font-medium"
                          >
                            {t.common.resubmit}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Two-User Verification Queue */}
      {tab === 'verifications' && (
        <div className="space-y-6">
          {/* Quick Switcher Banner for Hackathon Two-User Testing */}
          <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <UserCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0" />
              <div>
                <div className="text-sm font-semibold text-emerald-950 dark:text-emerald-100">
                  Two-User Peer Verification Sandbox — Acting as {currentUser.name}
                </div>
                <div className="text-xs text-emerald-800 dark:text-emerald-300">
                  {t.footprint.verifierHint}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              {otherUsers.slice(0, 2).map((u) => (
                <button
                  key={u.uid}
                  onClick={() => switchDemoUser(u.uid)}
                  className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 text-xs font-semibold text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/50"
                >
                  Switch to {u.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Incoming Requests */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>{t.footprint.incomingVerifications}</span>
              </h3>

              {incomingRequests.length === 0 ? (
                <p className="text-sm text-slate-500 py-6">No verification requests assigned to {currentUser.name}.</p>
              ) : (
                <div className="space-y-4">
                  {incomingRequests.map((req) => {
                    const isFinalized = req.status === 'approved' || req.status === 'rejected';
                    return (
                      <div
                        key={req.id}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-sm font-semibold text-slate-900 dark:text-white">
                              {req.activityTitle}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              Submitted by {req.requesterName} · {req.city} ({req.wardNumber})
                            </div>
                          </div>
                          <span className="font-mono-num text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                            +{req.creditsPending} cr ({req.pointsPending} pts)
                          </span>
                        </div>

                        <p className="text-xs text-slate-600 dark:text-slate-300">{req.description}</p>

                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" /> {req.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <FileText className="w-3.5 h-3.5" /> {req.evidenceType}: {req.evidenceName}
                          </span>
                        </div>

                        {req.evidencePreviewUrl && (
                          <img
                            src={req.evidencePreviewUrl}
                            alt="Activity evidence"
                            className="w-full h-36 object-cover rounded-lg border border-slate-200 dark:border-slate-700"
                          />
                        )}

                        {!isFinalized ? (
                          <div className="space-y-2.5 pt-1">
                            <input
                              type="text"
                              placeholder="Optional reviewer note or info request..."
                              value={reviewComments[req.id] || ''}
                              onChange={(e) =>
                                setReviewComments((prev) => ({ ...prev, [req.id]: e.target.value }))
                              }
                              className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                            />
                            <div className="flex flex-wrap gap-2">
                              <button
                                onClick={() =>
                                  respondToVerification(
                                    req.id,
                                    'approved',
                                    reviewComments[req.id] || 'Verified evidence and location.',
                                  )
                                }
                                className="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold eco-transition"
                              >
                                {t.common.approve}
                              </button>
                              <button
                                onClick={() =>
                                  respondToVerification(
                                    req.id,
                                    'info_requested',
                                    reviewComments[req.id] || 'Please attach clearer photo/bill proof.',
                                  )
                                }
                                className="px-3 py-2 rounded-lg border border-sky-300 dark:border-sky-700 text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/50 text-xs font-medium"
                              >
                                {t.common.requestInfo}
                              </button>
                              <button
                                onClick={() =>
                                  respondToVerification(
                                    req.id,
                                    'rejected',
                                    reviewComments[req.id] || 'Evidence could not be verified.',
                                  )
                                }
                                className="px-3 py-2 rounded-lg border border-red-300 dark:border-red-800 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-medium"
                              >
                                {t.common.reject}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 pt-1">
                            Decision: {req.status.toUpperCase()} — {req.reviewerComment}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Outgoing Requests */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                {t.footprint.outgoingRequests}
              </h3>

              {outgoingRequests.length === 0 ? (
                <p className="text-sm text-slate-500 py-6">You have no sent verification requests yet.</p>
              ) : (
                <div className="space-y-3">
                  {outgoingRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">
                          {req.activityTitle}
                        </span>
                        <span
                          className={`text-xs font-semibold ${
                            req.status === 'approved'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : req.status === 'rejected'
                              ? 'text-red-600 dark:text-red-400'
                              : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {req.status === 'approved'
                            ? t.common.approved
                            : req.status === 'rejected'
                            ? t.common.rejected
                            : req.status === 'info_requested'
                            ? t.common.needsInfo
                            : t.common.pending}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500">
                        Assigned Verifier: {req.verifierName} · +{req.creditsPending} cr
                      </div>
                      {req.reviewerComment && (
                        <div className="text-xs text-slate-600 dark:text-slate-300 pt-1">
                          Reviewer note: {req.reviewerComment}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
