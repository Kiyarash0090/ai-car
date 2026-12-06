import { useState } from 'react';
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Cpu,
  Mic,
  Navigation,
  ShieldCheck,
  Smartphone,
  Thermometer,
  Wind,
  Wrench,
  Zap,
} from 'lucide-react';
import { PRESENTATION_IMAGES } from '../data/presentationSlides';

/* Reusable resilient image frame with fallback container */
export function ResilientSlideImage({
  src,
  alt,
  fallbackTitle,
  className = '',
}: {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0A182B] via-[#0D2338] to-[#081A24] p-6 text-center ${className}`}
      >
        <Zap className="w-10 h-10 text-emerald-400 mb-3" />
        <div className="text-sm font-semibold text-white">{fallbackTitle}</div>
        <div className="text-xs text-slate-400 mt-1">{alt}</div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}

/* SLIDE 2: Infographic connecting Clean Energy (EV) + Intelligence (AI) */
export function EvAiSynergyInfographic() {
  const [focusSide, setFocusSide] = useState<'both' | 'ev' | 'ai'>('both');

  const evNodes = [
    { title: 'پک باتری ولتاژ بالا', detail: 'ذخیره‌سازی انرژی پاک بدون احتراق' },
    { title: 'موتورهای سنکرون برقی', detail: 'پاسخ گشتاور فوری زیر ۱۰ میلی‌ثانیه' },
    { title: 'کنترل تمام‌دیجیتال (Drive-by-Wire)', detail: 'فرمان، شتاب و ترمز بدون تاخیر مکانیکی' },
  ];

  const aiNodes = [
    { title: 'بهره‌وری و پیمایش (+۲۸٪)', detail: 'مدیریت حرارت، آیرودینامیک و ترمز احیاکننده' },
    { title: 'ایمنی فعال و خودران', detail: 'ادراک ۳۶۰ درجه و پیش‌بینی خطر پیش از برخورد' },
    { title: 'تجربه کاربری هوشمند', detail: 'شخصی‌سازی کابین، ناوبری انرژی و دستیار صوتی' },
  ];

  return (
    <div className="rounded-2xl border border-cyan-900/50 bg-[#0A1628] p-4 sm:p-6 flex flex-col justify-between gap-5 h-full">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3.5">
        <div>
          <div className="text-xs text-emerald-400 font-medium">اینفوگرافیک هم‌افزایی ساختاری</div>
          <h3 className="text-base sm:text-lg font-bold text-white mt-0.5">
            اتصال مستقیم انرژی پاک (EV) به هوشمندسازی (AI)
          </h3>
        </div>

        <div className="grid grid-cols-3 sm:flex items-center gap-1 bg-[#060E1A] border border-slate-800 rounded-lg p-1 w-full sm:w-auto">
          {[
            { id: 'both', label: 'هم‌افزایی کامل' },
            { id: 'ev', label: 'زیرساخت EV' },
            { id: 'ai', label: 'لایه هوش مصنوعی' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFocusSide(tab.id as typeof focusSide)}
              className={`px-1.5 sm:px-2.5 py-2 sm:py-1.5 min-h-[44px] sm:min-h-0 rounded-md text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer text-center ${
                focusSide === tab.id
                  ? 'bg-emerald-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Central SVG Connection Diagram */}
      <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
        {/* Clean Energy EV Side */}
        <div
          className={`md:col-span-4 space-y-2.5 transition-opacity duration-200 ${
            focusSide === 'ai' ? 'opacity-45' : 'opacity-100'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 pb-1">
            <Zap className="w-4 h-4" />
            <span>انرژی پاک و بستر الکتریکی (EV)</span>
          </div>
          {evNodes.map((node) => (
            <div
              key={node.title}
              className="rounded-xl bg-[#0F1E33] border border-emerald-500/30 p-3"
            >
              <div className="text-xs sm:text-sm font-semibold text-white">{node.title}</div>
              <div className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">{node.detail}</div>
            </div>
          ))}
        </div>

        {/* Center Bridge SVG */}
        <div className="md:col-span-3 flex flex-col items-center justify-center py-2">
          <svg
            viewBox="0 0 220 190"
            className="w-full max-w-[210px] h-auto"
            aria-label="نمودار اتصال انرژی پاک و هوش مصنوعی"
          >
            <defs>
              <linearGradient id="evAiBridge" x1="100%" y1="0%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#10B981" />
                <stop offset="100%" stopColor="#22D3EE" />
              </linearGradient>
            </defs>
            {/* Connecting lines from EV (right in RTL) to Hub to AI (left) */}
            <path d="M 210 35 C 160 35, 150 95, 110 95" fill="none" stroke="#10B981" strokeWidth="2" strokeOpacity="0.65" />
            <path d="M 210 95 L 110 95" fill="none" stroke="#10B981" strokeWidth="2" strokeOpacity="0.85" />
            <path d="M 210 155 C 160 155, 150 95, 110 95" fill="none" stroke="#10B981" strokeWidth="2" strokeOpacity="0.65" />

            <path d="M 110 95 C 70 95, 60 35, 10 35" fill="none" stroke="#22D3EE" strokeWidth="2" strokeOpacity="0.65" />
            <path d="M 110 95 L 10 95" fill="none" stroke="#22D3EE" strokeWidth="2" strokeOpacity="0.85" />
            <path d="M 110 95 C 70 95, 60 155, 10 155" fill="none" stroke="#22D3EE" strokeWidth="2" strokeOpacity="0.65" />

            {/* Central Digital Core */}
            <circle cx="110" cy="95" r="42" fill="#071322" stroke="url(#evAiBridge)" strokeWidth="2.5" />
            <circle cx="110" cy="95" r="32" fill="#0D2238" stroke="#2DD4BF" strokeWidth="1" strokeDasharray="3 3" />
            <text x="110" y="90" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">
              مغز دیجیتال
            </text>
            <text x="110" y="109" textAnchor="middle" fill="#2DD4BF" fontSize="10" fontWeight="600">
              EV + AI
            </text>
          </svg>
          <div className="text-[11px] text-slate-400 text-center mt-1">
            گذرگاه داده همزمان CAN / Ethernet
          </div>
        </div>

        {/* AI Transformation Side */}
        <div
          className={`md:col-span-4 space-y-2.5 transition-opacity duration-200 ${
            focusSide === 'ev' ? 'opacity-45' : 'opacity-100'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-bold text-cyan-400 pb-1">
            <Cpu className="w-4 h-4" />
            <span>ارزش‌آفرینی هوش مصنوعی (AI)</span>
          </div>
          {aiNodes.map((node) => (
            <div
              key={node.title}
              className="rounded-xl bg-[#0F1E33] border border-cyan-500/30 p-3"
            >
              <div className="text-xs sm:text-sm font-semibold text-white">{node.title}</div>
              <div className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">{node.detail}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-3 border-t border-slate-800/80 text-center">
        <div>
          <div className="text-base sm:text-xl font-bold text-emerald-400 tabular-nums">۹۰٪+</div>
          <div className="text-[10px] sm:text-[11px] text-slate-400 leading-snug">راندمان تبدیل انرژی موتور برقی</div>
        </div>
        <div>
          <div className="text-base sm:text-xl font-bold text-cyan-400 tabular-nums" dir="ltr">&lt; 10 ms</div>
          <div className="text-[10px] sm:text-[11px] text-slate-400 leading-snug">زمان واکنش فرمان دیجیتال</div>
        </div>
        <div>
          <div className="text-base sm:text-xl font-bold text-white tabular-nums">۰ گرم</div>
          <div className="text-[10px] sm:text-[11px] text-slate-400 leading-snug">آلایندگی مستقیم اگزوز</div>
        </div>
      </div>
    </div>
  );
}

/* SLIDE 3: Sensor Suite Schematic + SAE Levels 1-5 */
export function SensorsAndLevelsSchematic({
  onOpenSim3d,
  onOpenRig3d,
}: {
  onOpenSim3d?: () => void;
  onOpenRig3d?: () => void;
}) {
  const [activeSensors, setActiveSensors] = useState({
    camera: true,
    radar: true,
    lidar: true,
  });
  const [selectedLevel, setSelectedLevel] = useState<number>(3);

  const saeLevels = [
    {
      level: 1,
      name: 'سطح ۱: کمک به راننده',
      desc: 'کنترل فرمان یا سرعت به صورت جداگانه (کروز کنترل تطبیقی یا حفظ لاین).',
      driver: 'مسئولیت کامل با راننده',
    },
    {
      level: 2,
      name: 'سطح ۲: خودران جزئی',
      desc: 'کنترل همزمان فرمان و شتاب در بزرگراه و شهر با نظارت مداوم راننده (مانند Tesla FSD Supervised).',
      driver: 'نظارت مستمر دست و چشم راننده',
    },
    {
      level: 3,
      name: 'سطح ۳: خودران مشروط',
      desc: 'خودرو در شرایط مشخص رانندگی می‌کند و در مواقع خاص از راننده درخواست تحویل فرمان دارد (مانند Mercedes Drive Pilot).',
      driver: 'آماده تحویل کنترل هنگام هشدار',
    },
    {
      level: 4,
      name: 'سطح ۴: خودران بالا',
      desc: 'رانندگی کاملاً بدون راننده در محدوده‌های شهری تعریف‌شده (مانند رباتاکسی‌های Waymo).',
      driver: 'بدون نیاز به دخالت سرنشین در محدوده مجاز',
    },
    {
      level: 5,
      name: 'سطح ۵: خودران کامل',
      desc: 'عملکرد کاملاً مستقل در هر جاده، هر شهر و هر شرایط جوی حتی بدون وجود فرمان و پدال.',
      driver: 'همه سرنشینان مسافر هستند',
    },
  ];

  const activeLevelInfo = saeLevels.find((l) => l.level === selectedLevel) ?? saeLevels[2];

  return (
    <div className="rounded-2xl border border-cyan-900/50 bg-[#0A1628] p-4 sm:p-5 flex flex-col justify-between gap-4 h-full">
      {/* Header + Sensor Toggles + Quick 3D Launchers */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
        <div className="grid grid-cols-1 min-[420px]:grid-cols-3 sm:flex sm:flex-wrap items-center gap-1.5 w-full sm:w-auto">
          {[
            { key: 'camera', label: 'دوربین بینایی (۲۵۰m)', color: 'bg-cyan-500 text-slate-950' },
            { key: 'radar', label: 'رادار موج میلی‌متری', color: 'bg-emerald-500 text-slate-950' },
            { key: 'lidar', label: 'لیدار ۳۶۰° لیزری', color: 'bg-teal-300 text-slate-950' },
          ].map((item) => {
            const on = activeSensors[item.key as keyof typeof activeSensors];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() =>
                  setActiveSensors((prev) => ({
                    ...prev,
                    [item.key]: !prev[item.key as keyof typeof prev],
                  }))
                }
                className={`px-2.5 py-2 sm:py-1.5 min-h-[44px] sm:min-h-0 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  on
                    ? `${item.color} font-semibold`
                    : 'bg-[#0F1E33] text-slate-400 border border-slate-800 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {(onOpenSim3d || onOpenRig3d) && (
          <div className="grid grid-cols-2 sm:flex items-center gap-1.5 w-full sm:w-auto">
            {onOpenSim3d && (
              <button
                type="button"
                onClick={onOpenSim3d}
                className="px-2.5 py-2 sm:py-1.5 min-h-[44px] sm:min-h-0 rounded-lg bg-[#0F1E33] hover:bg-cyan-950/60 border border-cyan-700/50 text-[11px] text-cyan-300 cursor-pointer whitespace-nowrap"
              >
                شبیه‌ساز زنده FSD
              </button>
            )}
            {onOpenRig3d && (
              <button
                type="button"
                onClick={onOpenRig3d}
                className="px-2.5 py-2 sm:py-1.5 min-h-[44px] sm:min-h-0 rounded-lg bg-[#0F1E33] hover:bg-emerald-950/60 border border-emerald-700/50 text-[11px] text-emerald-300 cursor-pointer whitespace-nowrap"
              >
                مدل سه‌بعدی خودرو
              </button>
            )}
          </div>
        )}
      </div>

      {/* Top-Down Sensor Field-of-View Schematic */}
      <div className="rounded-xl bg-[#060E1A] border border-slate-800/90 p-3 relative overflow-hidden">
        <svg viewBox="0 0 600 230" className="w-full h-auto max-h-[210px]">
          {/* Subtle coordinate grid */}
          <defs>
            <pattern id="sensorGrid" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(148,163,184,0.07)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="600" height="230" fill="url(#sensorGrid)" />

          {/* LiDAR 360 rings */}
          {activeSensors.lidar && (
            <g>
              <circle cx="300" cy="115" r="95" fill="rgba(45,212,191,0.06)" stroke="#2DD4BF" strokeWidth="1.2" strokeDasharray="4 4" />
              <circle cx="300" cy="115" r="65" fill="none" stroke="#2DD4BF" strokeWidth="1" strokeOpacity="0.45" />
            </g>
          )}

          {/* Camera Cones (Front, Sides, Rear) */}
          {activeSensors.camera && (
            <g>
              {/* Long-range Front Camera (Right side in visual or left? Let's orient car pointing Right ->) */}
              <polygon points="342,115 585,48 585,182" fill="rgba(6,182,212,0.16)" stroke="#06B6D4" strokeWidth="1.2" />
              {/* Wide Front */}
              <polygon points="338,115 470,12 470,218" fill="rgba(6,182,212,0.10)" />
              {/* Rear Camera */}
              <polygon points="256,115 65,65 65,165" fill="rgba(6,182,212,0.14)" stroke="#06B6D4" strokeWidth="1" strokeDasharray="3 3" />
              {/* Side Pillar Cameras */}
              <polygon points="300,92 225,14 375,14" fill="rgba(6,182,212,0.11)" />
              <polygon points="300,138 225,216 375,216" fill="rgba(6,182,212,0.11)" />
            </g>
          )}

          {/* Radar Front & Corner Beams */}
          {activeSensors.radar && (
            <g>
              <polygon points="345,115 545,86 545,144" fill="rgba(16,185,129,0.22)" stroke="#10B981" strokeWidth="1.4" />
              <polygon points="258,95 160,38 205,22" fill="rgba(16,185,129,0.14)" />
              <polygon points="258,135 160,192 205,208" fill="rgba(16,185,129,0.14)" />
            </g>
          )}

          {/* Stylized Top-Down EV Chassis */}
          <g transform="translate(254, 88)">
            <rect x="0" y="0" width="92" height="54" rx="16" fill="#13233A" stroke="#E2E8F0" strokeWidth="1.6" />
            {/* Windshield & Roof Glass */}
            <rect x="20" y="6" width="48" height="42" rx="9" fill="#081220" stroke="#38BDF8" strokeWidth="1" />
            {/* Headlights */}
            <rect x="86" y="7" width="4" height="10" rx="2" fill="#2DD4BF" />
            <rect x="86" y="37" width="4" height="10" rx="2" fill="#2DD4BF" />
            {/* Roof LiDAR puck */}
            {activeSensors.lidar && <circle cx="44" cy="27" r="5" fill="#2DD4BF" />}
          </g>

          {/* Range Labels */}
          <text x="530" y="35" fill="#22D3EE" fontSize="12.5" fontWeight="600">دید دوربین جلو (۲۵۰ متر)</text>
          <text x="488" y="205" fill="#10B981" fontSize="12.5" fontWeight="600">رادار نفوذ در مه و باران</text>
          <text x="20" y="35" fill="#2DD4BF" fontSize="12.5" fontWeight="600">ابر نقاط سه‌بعدی لیدار ۳۶۰°</text>
        </svg>
      </div>

      {/* SAE Levels 1 to 5 Interactive Selector */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-slate-300 font-semibold">سطوح رانندگی خودران (استاندارد SAE ۱ تا ۵)</span>
          <span className="text-emerald-400 tabular-nums">سطح انتخاب‌شده: {selectedLevel}</span>
        </div>

        <div className="grid grid-cols-5 gap-1.5">
          {saeLevels.map((lvl) => {
            const active = lvl.level === selectedLevel;
            return (
              <button
                key={lvl.level}
                type="button"
                onClick={() => setSelectedLevel(lvl.level)}
                className={`py-2 px-1 sm:px-2 min-h-[44px] sm:min-h-0 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-[#0F1E33] text-slate-300 border border-slate-800 hover:border-cyan-700'
                }`}
              >
                سطح {lvl.level}
              </button>
            );
          })}
        </div>

        <div className="rounded-xl bg-[#0F1E33] border border-slate-800/80 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-sm font-bold text-white">{activeLevelInfo.name}</div>
            <div className="text-xs text-slate-300 mt-0.5 leading-relaxed">{activeLevelInfo.desc}</div>
          </div>
          <div className="text-[11px] text-cyan-300 font-medium shrink-0 sm:text-left">
            {activeLevelInfo.driver}
          </div>
        </div>
      </div>
    </div>
  );
}

/* SLIDE 4: Battery Lifespan Comparison Chart (With vs Without AI BMS) + Cutaway */
export function BatteryLifespanChart() {
  const [hoverIdx, setHoverIdx] = useState<number>(4);

  const dataPoints = [
    { cycles: 0, aiSoh: 100, stdSoh: 100, tempDiff: '۰.۴°C' },
    { cycles: 300, aiSoh: 97.6, stdSoh: 94.2, tempDiff: '۰.۸°C' },
    { cycles: 600, aiSoh: 95.1, stdSoh: 88.5, tempDiff: '۱.۱°C' },
    { cycles: 900, aiSoh: 92.8, stdSoh: 83.1, tempDiff: '۱.۳°C' },
    { cycles: 1200, aiSoh: 90.4, stdSoh: 77.6, tempDiff: '۱.۵°C' },
    { cycles: 1500, aiSoh: 88.2, stdSoh: 71.4, tempDiff: '۱.۷°C' },
  ];

  const activePoint = dataPoints[hoverIdx];

  const mapX = (cycles: number) => 55 + (cycles / 1500) * 410;
  const mapY = (soh: number) => 185 - ((soh - 65) / 38) * 155;

  const aiPath = dataPoints
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapX(pt.cycles)} ${mapY(pt.aiSoh)}`)
    .join(' ');
  const stdPath = dataPoints
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapX(pt.cycles)} ${mapY(pt.stdSoh)}`)
    .join(' ');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-full items-stretch">
      <div className="lg:col-span-7 rounded-2xl border border-cyan-900/50 bg-[#0A1628] p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs text-emerald-400 font-medium">نمودار مقایسه سلامت باتری (SoH)</div>
            <h3 className="text-base font-bold text-white mt-0.5">
              افت ظرفیت در ۱۵۰۰ چرخه شارژ: با AI در برابر BMS سنتی
            </h3>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-3 h-0.5 bg-emerald-400 inline-block" />
              <span>مدیریت AI-BMS</span>
            </span>
            <span className="flex items-center gap-1.5 text-slate-400">
              <span className="w-3 h-0.5 bg-slate-400 inline-block border-b border-dashed" />
              <span>BMS سنتی بدون AI</span>
            </span>
          </div>
        </div>

        {/* SVG Chart */}
        <div className="rounded-xl bg-[#060E1A] border border-slate-800/90 p-3">
          <svg viewBox="0 0 500 215" className="w-full h-auto">
            {/* Horizontal grid lines */}
            {[70, 80, 90, 100].map((val) => {
              const y = mapY(val);
              return (
                <g key={val}>
                  <line x1="55" y1={y} x2="470" y2={y} stroke="rgba(148,163,184,0.12)" strokeWidth="1" />
                  <text x="42" y={y + 4} textAnchor="end" fill="#94A3B8" fontSize="11.5" className="font-mono-tech">
                    {val}%
                  </text>
                </g>
              );
            })}

            {/* X-axis cycle labels */}
            {dataPoints.map((pt, idx) => (
              <g key={pt.cycles}>
                <text
                  x={mapX(pt.cycles)}
                  y="204"
                  textAnchor="middle"
                  fill={idx === hoverIdx ? '#2DD4BF' : '#64748B'}
                  fontSize="11.5"
                  className="font-mono-tech"
                >
                  {pt.cycles}
                </text>
              </g>
            ))}

            {/* Curves */}
            <path d={stdPath} fill="none" stroke="#94A3B8" strokeWidth="2.2" strokeDasharray="5 4" />
            <path d={aiPath} fill="none" stroke="#10B981" strokeWidth="3" />

            {/* Interactive Hover Vertical Crosshair + Points */}
            <line
              x1={mapX(activePoint.cycles)}
              y1="25"
              x2={mapX(activePoint.cycles)}
              y2="188"
              stroke="rgba(45,212,191,0.35)"
              strokeWidth="1"
            />
            <circle
              cx={mapX(activePoint.cycles)}
              cy={mapY(activePoint.aiSoh)}
              r="5.5"
              fill="#10B981"
              stroke="#060D18"
              strokeWidth="2"
            />
            <circle
              cx={mapX(activePoint.cycles)}
              cy={mapY(activePoint.stdSoh)}
              r="4.5"
              fill="#94A3B8"
              stroke="#060D18"
              strokeWidth="2"
            />

            {/* Clickable hit targets */}
            {dataPoints.map((pt, idx) => (
              <rect
                key={pt.cycles}
                x={mapX(pt.cycles) - 32}
                y="20"
                width="64"
                height="175"
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHoverIdx(idx)}
                onClick={() => setHoverIdx(idx)}
              />
            ))}
          </svg>
        </div>

        {/* Selected Cycle Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="rounded-xl bg-[#0F1E33] border border-slate-800 p-3 flex sm:block items-center justify-between">
            <div className="text-slate-400">چرخه شارژ</div>
            <div className="text-base font-bold text-white tabular-nums sm:mt-0.5">
              {activePoint.cycles} بار
            </div>
          </div>
          <div className="rounded-xl bg-[#0F1E33] border border-emerald-500/30 p-3 flex sm:block items-center justify-between">
            <div className="text-slate-400">سلامت با AI / بدون AI</div>
            <div className="text-base font-bold text-emerald-400 tabular-nums sm:mt-0.5" dir="ltr">
              {activePoint.aiSoh}% vs {activePoint.stdSoh}%
            </div>
          </div>
          <div className="rounded-xl bg-[#0F1E33] border border-slate-800 p-3 flex sm:block items-center justify-between">
            <div className="text-slate-400">اختلاف دمای سلول‌ها</div>
            <div className="text-base font-bold text-cyan-300 tabular-nums sm:mt-0.5">
              حداکثر {activePoint.tempDiff}
            </div>
          </div>
        </div>
      </div>

      {/* Thermal Cutaway + Safety Guard */}
      <div className="lg:col-span-5 rounded-2xl border border-cyan-900/50 bg-[#0A1628] overflow-hidden flex flex-col justify-between">
        <div className="aspect-[4/3] bg-[#060E1A] relative overflow-hidden">
          <ResilientSlideImage
            src={PRESENTATION_IMAGES.batteryThermal}
            alt="برش مهندسی مدیریت حرارتی باتری با هوش مصنوعی"
            fallbackTitle="مدیریت حرارتی هوشمند باتری"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A1628] via-transparent to-transparent" />
        </div>
        <div className="p-4 sm:p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>پیشگیری از فرار حرارتی (Thermal Runaway)</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            هوش مصنوعی ناهنجاری ولتاژ و مقاومت داخلی تک‌تک سلول‌ها را ۳ هفته پیش از داغ شدن خطرناک شناسایی و جریان را ایزوله می‌کند.
          </p>
          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800/80">
            <span>دقت تخمین SoC</span>
            <span className="text-white font-semibold tabular-nums">۹۸.۸٪ (±۱.۲٪)</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* SLIDE 5: In-Car Digital Navigation Display (Energy-Aware Smart Routing) */
export function SmartNavigationDisplay() {
  const [routeMode, setRouteMode] = useState<'highway' | 'mountain' | 'city'>('mountain');

  const routes = {
    mountain: {
      label: 'مسیر کوهستانی (شیب‌دار)',
      distance: '۳۴۰ کیلومتر',
      eta: '۳ ساعت و ۴۵ دقیقه',
      temp: '۴°C · باد مخالف',
      arrivalSoc: '۳۲٪',
      aiStop: 'شارژر سریع زمرد (۱۴ دقیقه توقف)',
      regenGain: '+۱۸ کیلومتر بازیابی در سرازیری',
      pathD: 'M 40 165 Q 140 90, 230 115 T 430 45',
    },
    highway: {
      label: 'بزرگراه سریع بین‌شهری',
      distance: '۴۱۰ کیلومتر',
      eta: '۳ ساعت و ۵۵ دقیقه',
      temp: '۲۲°C · ترافیک روان',
      arrivalSoc: '۲۴٪',
      aiStop: 'ایستگاه فوق‌سریع ۳۵۰kW (۱۱ دقیقه)',
      regenGain: '+۶ کیلومتر ترمز احیاکننده',
      pathD: 'M 40 165 C 150 155, 290 85, 430 45',
    },
    city: {
      label: 'ترافیک شهری سنگین',
      distance: '۴۸ کیلومتر',
      eta: '۱ ساعت و ۱۰ دقیقه',
      temp: '۳۴°C · کولر فعال',
      arrivalSoc: '۶۸٪',
      aiStop: 'بدون نیاز به شارژ بین‌راهی',
      regenGain: '+۱۱ کیلومتر بازیابی توقف-حرکت',
      pathD: 'M 40 165 L 150 140 L 210 95 L 330 85 L 430 45',
    },
  };

  const r = routes[routeMode];

  return (
    <div className="rounded-2xl border border-cyan-900/50 bg-[#0A1628] p-4 sm:p-5 flex flex-col justify-between gap-4 h-full">
      {/* Infotainment Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2 text-xs text-cyan-400 font-semibold">
          <Navigation className="w-4 h-4" />
          <span>نمایشگر دیجیتال مسیریابی هوشمند انرژی (EV Cockpit)</span>
        </div>

        <div className="w-full sm:w-auto flex items-center gap-1 bg-[#060E1A] border border-slate-800 rounded-lg p-1 overflow-x-auto no-scrollbar">
          {(Object.keys(routes) as Array<keyof typeof routes>).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setRouteMode(key)}
              className={`px-2.5 py-2 sm:py-1.5 min-h-[44px] sm:min-h-0 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                routeMode === key
                  ? 'bg-emerald-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {routes[key].label}
            </button>
          ))}
        </div>
      </div>

      {/* Digital Map Canvas */}
      <div className="rounded-xl bg-[#050C17] border border-slate-800 relative overflow-hidden p-3">
        <svg viewBox="0 0 480 205" className="w-full h-auto">
          <defs>
            <pattern id="navGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(34,211,238,0.06)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="480" height="205" fill="url(#navGrid)" />

          {/* Secondary roads */}
          <path d="M 10 110 Q 200 170, 470 120" fill="none" stroke="rgba(148,163,184,0.16)" strokeWidth="3" />
          <path d="M 120 10 L 180 195" fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth="2.5" />
          <path d="M 320 15 L 285 195" fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth="2.5" />

          {/* Alternative slower path */}
          <path d="M 40 165 Q 240 185, 430 45" fill="none" stroke="#475569" strokeWidth="2.5" strokeDasharray="5 5" />

          {/* Optimal AI Energy Route */}
          <path d={r.pathD} fill="none" stroke="#10B981" strokeWidth="4.5" strokeLinecap="round" />

          {/* Origin Marker */}
          <circle cx="40" cy="165" r="7" fill="#06B6D4" stroke="#FFFFFF" strokeWidth="2" />
          <text x="40" y="190" textAnchor="middle" fill="#E2E8F0" fontSize="12">مبدا (۸۵٪)</text>

          {/* Fast Charger Stop */}
          <circle cx="235" cy="106" r="8" fill="#0A1628" stroke="#10B981" strokeWidth="2.5" />
          <text x="235" y="130" textAnchor="middle" fill="#10B981" fontSize="11.5" fontWeight="700">
            ایستگاه شارژ سریع AI
          </text>

          {/* Destination Marker */}
          <circle cx="430" cy="45" r="8" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
          <text x="415" y="25" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">
            مقصد ({r.arrivalSoc})
          </text>
        </svg>

        {/* Corner Factor Readouts */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-[11px] text-slate-300">
          <span className="flex items-center gap-1.5">
            <Thermometer className="w-3.5 h-3.5 text-cyan-400" />
            <span>{r.temp}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <Wind className="w-3.5 h-3.5 text-emerald-400" />
            <span>{r.regenGain}</span>
          </span>
        </div>
      </div>

      {/* Bottom Infotainment KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
        <div className="rounded-xl bg-[#0F1E33] border border-slate-800 p-3 flex sm:block items-center justify-between gap-2">
          <div className="text-slate-400">مسافت و زمان</div>
          <div className="text-left sm:text-right">
            <div className="font-bold text-white sm:mt-0.5 tabular-nums">{r.distance}</div>
            <div className="text-[11px] text-slate-400">{r.eta}</div>
          </div>
        </div>
        <div className="rounded-xl bg-[#0F1E33] border border-emerald-500/30 p-3 flex sm:block items-center justify-between gap-2">
          <div className="text-slate-400 shrink-0">پیشنهاد شارژ AI</div>
          <div className="font-bold text-emerald-400 sm:mt-0.5 leading-snug text-left sm:text-right">{r.aiStop}</div>
        </div>
        <div className="rounded-xl bg-[#0F1E33] border border-cyan-500/30 p-3 flex sm:block items-center justify-between gap-2">
          <div className="text-slate-400">شارژ تخمینی مقصد</div>
          <div className="text-lg font-bold text-cyan-300 sm:mt-0.5 tabular-nums">{r.arrivalSoc}</div>
        </div>
      </div>
    </div>
  );
}

/* SLIDE 6: Predictive Maintenance + Smartphone Alert Mockup */
export function PredictiveMaintenanceVisual() {
  const [selectedPart, setSelectedPart] = useState<'motor' | 'brakes' | 'cooling' | 'inverter'>('cooling');

  const parts = {
    motor: {
      name: 'موتور الکتریکی جلو',
      health: 96,
      status: 'سالم · لرزش طبیعی',
      alertTitle: 'عملکرد عادی موتور',
      alertBody: 'الگوی فرکانس بلبرینگ‌ها در محدوده استاندارد است. سرویس بعدی تا ۴۰,۰۰۰ کیلومتر.',
      isWarn: false,
    },
    brakes: {
      name: 'سیستم ترمز و لنت‌ها',
      health: 91,
      status: 'سالم · استهلاک کم با ترمز احیاکننده',
      alertTitle: 'صرفه‌جویی با ترمز احیاکننده',
      alertBody: '۷۸٪ کاهش اصطکاک مکانیکی لنت‌ها به دلیل بازیافت هوشمند انرژی.',
      isWarn: false,
    },
    cooling: {
      name: 'پمپ و مدار خنک‌کننده',
      health: 64,
      status: 'هشدار پیش‌گویانه · افت دبی خفیف',
      alertTitle: 'هشدار پیش‌بینانه: سرویس پمپ خنک‌کننده',
      alertBody: 'کاهش ۷٪ دبی مایع خنک‌کننده شناسایی شد. احتمال نیاز به سرویس تا ۱۴ روز آینده برای حفظ راندمان باتری.',
      isWarn: true,
    },
    inverter: {
      name: 'اینورتر کاربید سیلیسیم',
      health: 98,
      status: 'بهینه · دمای ۴۲°C',
      alertTitle: 'سلامت کامل مبدل قدرت',
      alertBody: 'نوسان ولتاژ و حرارت اینورتر در ترافیک و سرعت بالا کاملاً پایدار است.',
      isWarn: false,
    },
  };

  const active = parts[selectedPart];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-full items-stretch">
      {/* Component Health Telemetry Panel */}
      <div className="lg:col-span-7 rounded-2xl border border-cyan-900/50 bg-[#0A1628] p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2 text-xs text-cyan-400 font-semibold">
            <Wrench className="w-4 h-4" />
            <span>پایش زنده سنسورهای پیش‌گویانه قطعات</span>
          </div>
          <span className="text-[11px] text-slate-400">روی قطعه کلیک کنید</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {(Object.keys(parts) as Array<keyof typeof parts>).map((key) => {
            const p = parts[key];
            const isSelected = selectedPart === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedPart(key)}
                className={`text-right rounded-xl p-3.5 border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#122642] border-cyan-400'
                    : 'bg-[#0F1E33] border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-bold text-white">{p.name}</span>
                  <span
                    className={`text-sm font-bold tabular-nums ${
                      p.isWarn ? 'text-amber-400' : 'text-emerald-400'
                    }`}
                  >
                    {p.health}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#060E1A] rounded-full mt-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${p.isWarn ? 'bg-amber-400' : 'bg-emerald-400'}`}
                    style={{ width: `${p.health}%` }}
                  />
                </div>
                <div className={`text-[11px] mt-2 ${p.isWarn ? 'text-amber-300' : 'text-slate-400'}`}>
                  {p.status}
                </div>
              </button>
            );
          })}
        </div>

        <div className="rounded-xl bg-[#0F1E33] border border-slate-800/80 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-slate-300">کاهش هزینه‌های تعمیرات ناگهانی با هوش مصنوعی</span>
          <span className="text-emerald-400 font-bold tabular-nums">تا ۴۲٪ صرفه‌جویی</span>
        </div>
      </div>

      {/* Smartphone Companion Alert Mockup */}
      <div className="lg:col-span-5 rounded-2xl border border-cyan-900/50 bg-[#0A1628] p-4 sm:p-5 flex flex-col items-center justify-center">
        <div className="w-full max-w-[270px] rounded-[24px] border-2 border-slate-700 bg-[#050B14] p-4 space-y-3.5">
          <div className="flex items-center justify-between text-[11px] text-slate-400 border-b border-slate-800 pb-2">
            <span className="flex items-center gap-1.5 text-white font-medium">
              <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
              <span>اپلیکیشن همراه خودرو</span>
            </span>
            <span className="font-mono-tech">09:42</span>
          </div>

          <div
            className={`rounded-xl p-3.5 border ${
              active.isWarn
                ? 'bg-amber-950/30 border-amber-500/40'
                : 'bg-emerald-950/30 border-emerald-500/40'
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-bold text-white mb-1.5">
              {active.isWarn ? (
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              )}
              <span>{active.alertTitle}</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">{active.alertBody}</p>
          </div>

          <div className="rounded-xl bg-[#0F1E33] border border-slate-800 p-3 flex items-center justify-between text-[11px]">
            <span className="flex items-center gap-1.5 text-cyan-300">
              <BellRing className="w-3.5 h-3.5" />
              <span>اعلان خودکار عیب‌یابی</span>
            </span>
            <span className="text-slate-400">{active.isWarn ? 'نیازمند رزرو' : 'وضعیت نرمال'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* SLIDE 7: Smart Cabin Interior + Personalized Driver Profile & NLP Voice Assistant */
export function SmartCabinVoiceVisual() {
  const [profile, setProfile] = useState<'driver1' | 'driver2' | 'relax'>('driver1');

  const profiles = {
    driver1: {
      name: 'پروفایل حسام (تشخیص چهره)',
      temp: '۲۱°C',
      seat: 'حالت اسپرت · گودی کمر فعال',
      light: 'نورپردازی فیروزه‌ای ملایم',
      voiceCmd: '«دما رو روی ۲۱ درجه بذار و مسیر دفتر رو باز کن»',
      voiceReply: 'تنظیم شد. مسیر سریع‌السیر با ترافیک روان انتخاب گردید.',
    },
    driver2: {
      name: 'پروفایل سارا (تشخیص صدا)',
      temp: '۲۳°C',
      seat: 'ارتفاع +۳ سانتی‌متر · گرم‌کن صندلی',
      light: 'نورپردازی سبز زمردی آرامش‌بخش',
      voiceCmd: '«یک موسیقی ملایم بذار و نزدیک‌ترین شارژر رو پیدا کن»',
      voiceReply: 'لیست پخش آرامش‌بخش اجرا شد؛ ایستگاه شارژ در ۴ کیلومتری شماست.',
    },
    relax: {
      name: 'حالت استراحت هنگام شارژ',
      temp: '۲۲°C',
      seat: 'خوابانیدن صندلی ۱۳۵ درجه',
      light: 'نورپردازی شبانه کم‌نور',
      voiceCmd: '«حالت استراحت ۲۰ دقیقه‌ای تا تکمیل شارژ فعال کن»',
      voiceReply: 'صندلی تنظیم و نمایشگر در حالت آرامش قرار گرفت.',
    },
  };

  const p = profiles[profile];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-full items-stretch">
      <div className="lg:col-span-7 rounded-2xl border border-cyan-900/50 bg-[#0A1628] overflow-hidden flex flex-col">
        <div className="flex-1 min-h-[210px] bg-[#060E1A] relative overflow-hidden">
          <ResilientSlideImage
            src={PRESENTATION_IMAGES.smartCabin}
            alt="کابین هوشمند خودروی برقی مدرن با نمایشگر دیجیتال و نورپردازی محیطی"
            fallbackTitle="کابین هوشمند خودروی برقی"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A1628] via-transparent to-transparent" />
        </div>
        <div className="p-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 text-xs">
          <span className="text-emerald-400 font-semibold">{p.name}</span>
          <span className="text-slate-300">{p.light}</span>
        </div>
      </div>

      <div className="lg:col-span-5 rounded-2xl border border-cyan-900/50 bg-[#0A1628] p-4 sm:p-5 flex flex-col justify-between gap-3.5">
        <div className="space-y-2">
          <div className="text-xs text-cyan-400 font-medium">انتخابگر پروفایل هوشمند سرنشین</div>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'driver1', label: 'راننده اول' },
              { id: 'driver2', label: 'راننده دوم' },
              { id: 'relax', label: 'حالت شارژ' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setProfile(item.id as typeof profile)}
                className={`py-2 px-2 min-h-[44px] sm:min-h-0 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  profile === item.id
                    ? 'bg-emerald-500 text-slate-950 font-semibold'
                    : 'bg-[#0F1E33] text-slate-300 border border-slate-800 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2 text-xs">
          <div className="rounded-xl bg-[#0F1E33] border border-slate-800 p-3 flex items-center justify-between">
            <span className="text-slate-400">دمای کابین</span>
            <span className="text-white font-bold tabular-nums">{p.temp}</span>
          </div>
          <div className="rounded-xl bg-[#0F1E33] border border-slate-800 p-3 flex items-center justify-between gap-2">
            <span className="text-slate-400 shrink-0">صندلی خودکار</span>
            <span className="text-white font-medium text-left">{p.seat}</span>
          </div>
        </div>

        <div className="rounded-xl bg-[#060E1A] border border-cyan-800/40 p-3.5 space-y-2">
          <div className="flex items-center gap-2 text-xs text-cyan-400 font-semibold">
            <Mic className="w-3.5 h-3.5" />
            <span>دستیار صوتی NLP</span>
          </div>
          <div className="text-xs text-white font-medium">{p.voiceCmd}</div>
          <div className="text-[11px] text-emerald-300 leading-relaxed">{p.voiceReply}</div>
        </div>
      </div>
    </div>
  );
}
