import { useState } from 'react';
import {
  BatteryCharging,
  Cpu,
  Eye,
  EyeOff,
  Factory,
  Lock,
  Radio,
  Scale,
  ShieldCheck,
  Sparkles,
  Wind,
} from 'lucide-react';
import { PRESENTATION_IMAGES } from '../data/presentationSlides';
import { ResilientSlideImage } from './SlideVisualsPart1';
import BrandComparisonSection from './BrandComparisonSection';

/* SLIDE 8: Driver Monitoring System (DMS) Face & Eye Scan Schematic */
export function DriverMonitoringSchematic() {
  const [driverState, setDriverState] = useState<'alert' | 'drowsy' | 'distracted' | 'emergency'>('drowsy');

  const states = {
    alert: {
      label: 'هوشیار و متمرکز',
      eyeOpen: '۹۴٪',
      gaze: 'مستقیم روی جاده',
      risk: 'ایمن',
      action: 'رانندگی عادی بدون مداخله',
      accent: '#10B981',
      eyeRy: 7,
      headOffsetX: 0,
    },
    drowsy: {
      label: 'خواب‌آلودگی (میکروخواب)',
      eyeOpen: '۱۸٪',
      gaze: 'بسته شدن مکرر پلک',
      risk: 'هشدار فوری',
      action: 'هشدار صوتی، لرزش فرمان و خنک‌سازی کابین',
      accent: '#F59E0B',
      eyeRy: 1.8,
      headOffsetX: 0,
    },
    distracted: {
      label: 'حواس‌پرتی (نگاه به تلفن)',
      eyeOpen: '۸۸٪',
      gaze: 'انحراف ۳۵° از جاده (> ۲.۵ ثانیه)',
      risk: 'هشدار توجه',
      action: 'نمایش هشدار روی HUD و پیش‌آماده‌سازی ترمز اضطراری',
      accent: '#22D3EE',
      eyeRy: 6,
      headOffsetX: 16,
    },
    emergency: {
      label: 'فوریت پزشکی / بی‌هوشی',
      eyeOpen: '۵٪',
      gaze: 'عدم واکنش به هشدارهای سه‌مرحله‌ای',
      risk: 'وضعیت بحرانی',
      action: 'فعال‌سازی فلاشر، کاهش سرعت تدریجی و توقف ایمن در حاشیه + تماس اضطراری',
      accent: '#F43F5E',
      eyeRy: 1,
      headOffsetX: 8,
    },
  };

  const st = states[driverState];

  return (
    <div className="rounded-2xl border border-cyan-900/50 bg-[#0A1628] p-4 sm:p-5 flex flex-col justify-between gap-4 h-full">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2 text-xs text-cyan-400 font-semibold">
          <Eye className="w-4 h-4" />
          <span>شماتیک اسکن چهره و چشم دوربین مادون‌قرمز کابین (DMS)</span>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-1 bg-[#060E1A] border border-slate-800 rounded-lg p-1 w-full sm:w-auto">
          {(Object.keys(states) as Array<keyof typeof states>).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setDriverState(key)}
              className={`px-2.5 py-2 sm:py-1.5 min-h-[44px] sm:min-h-0 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                driverState === key
                  ? 'bg-emerald-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {states[key].label.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Facial & Gaze Tracking SVG */}
        <div className="md:col-span-6 rounded-xl bg-[#050C17] border border-slate-800 p-3 flex items-center justify-center">
          <svg viewBox="0 0 260 210" className="w-full max-w-[240px] h-auto">
            {/* IR Camera Scan Cone */}
            <polygon points="130,12 45,190 215,190" fill="rgba(45,212,191,0.05)" stroke="rgba(45,212,191,0.22)" strokeDasharray="3 3" />
            <rect x="114" y="6" width="32" height="10" rx="3" fill="#0F1E33" stroke="#22D3EE" strokeWidth="1.2" />
            <circle cx="130" cy="11" r="2.5" fill="#10B981" />

            {/* Face Contour + Mesh Landmarks */}
            <g transform={`translate(${st.headOffsetX}, 0)`}>
              <path
                d="M 85 78 C 85 45, 175 45, 175 78 C 178 122, 162 162, 130 168 C 98 162, 82 122, 85 78 Z"
                fill="rgba(15,30,51,0.75)"
                stroke={st.accent}
                strokeWidth="1.8"
              />
              {/* Landmark Mesh Lines */}
              <path d="M 96 96 L 130 92 L 164 96 M 130 92 L 130 125 M 108 140 L 130 144 L 152 140" fill="none" stroke="rgba(148,163,184,0.35)" strokeWidth="1" />

              {/* Left & Right Eyes */}
              <ellipse cx="110" cy="96" rx="11" ry={st.eyeRy} fill="#060D18" stroke={st.accent} strokeWidth="1.5" />
              <ellipse cx="150" cy="96" rx="11" ry={st.eyeRy} fill="#060D18" stroke={st.accent} strokeWidth="1.5" />
              {st.eyeRy > 2 && (
                <>
                  <circle cx={110 + st.headOffsetX * 0.2} cy="96" r="3" fill="#22D3EE" />
                  <circle cx={150 + st.headOffsetX * 0.2} cy="96" r="3" fill="#22D3EE" />
                </>
              )}

              {/* Bounding Reticle Corners */}
              <path d="M 72 52 L 72 40 L 84 40 M 176 40 L 188 40 L 188 52 M 72 166 L 72 178 L 84 178 M 176 178 L 188 178 L 188 166" fill="none" stroke="#2DD4BF" strokeWidth="1.6" />
            </g>

            <text x="130" y="198" textAnchor="middle" fill="#94A3B8" fontSize="10">
              اسکن ۶۸ نقطه کلیدی چهره با دوربین مادون‌قرمز
            </text>
          </svg>
        </div>

        {/* Telemetry & Emergency Action */}
        <div className="md:col-span-6 space-y-2.5 text-xs">
          <div className="rounded-xl bg-[#0F1E33] border border-slate-800 p-3">
            <div className="text-slate-400">وضعیت تشخیص‌داده‌شده</div>
            <div className="text-sm font-bold mt-1" style={{ color: st.accent }}>
              {st.label} · {st.risk}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl bg-[#0F1E33] border border-slate-800 p-3">
              <div className="text-slate-400">باز بودن پلک</div>
              <div className="text-base font-bold text-white tabular-nums mt-0.5">{st.eyeOpen}</div>
            </div>
            <div className="rounded-xl bg-[#0F1E33] border border-slate-800 p-3">
              <div className="text-slate-400">زاویه نگاه</div>
              <div className="text-xs font-semibold text-cyan-300 mt-1 leading-snug">{st.gaze}</div>
            </div>
          </div>

          <div className="rounded-xl bg-[#060E1A] border border-slate-800 p-3">
            <div className="text-slate-400 mb-1">واکنش ایمنی خودرو</div>
            <div className="text-xs font-semibold text-white leading-relaxed">{st.action}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* SLIDE 9: Bidirectional Energy Flow Diagram (G2V / V2G / V2H) */
export function V2GBidirectionalDiagram() {
  const [mode, setMode] = useState<'g2v' | 'v2g'>('v2g');

  return (
    <div className="rounded-2xl border border-cyan-900/50 bg-[#0A1628] p-4 sm:p-5 flex flex-col justify-between gap-4 h-full">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
        <div>
          <div className="text-xs text-emerald-400 font-medium">نمودار جریان دوطرفه انرژی</div>
          <h3 className="text-base font-bold text-white mt-0.5">
            تعامل هوشمند خودروی برقی، خانه هوشمند و شبکه برق شهری
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:flex items-center gap-1 bg-[#060E1A] border border-slate-800 rounded-lg p-1 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setMode('g2v')}
            className={`px-3 py-2 sm:py-1.5 min-h-[44px] sm:min-h-0 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'g2v'
                ? 'bg-cyan-400 text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            ساعات کم‌باری (شارژ ارزان)
          </button>
          <button
            type="button"
            onClick={() => setMode('v2g')}
            className={`px-3 py-2 sm:py-1.5 min-h-[44px] sm:min-h-0 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'v2g'
                ? 'bg-emerald-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            اوج مصرف (V2G بازگشت به شبکه)
          </button>
        </div>
      </div>

      {/* Interactive SVG Flow */}
      <div className="rounded-xl bg-[#050C17] border border-slate-800 p-4">
        <svg viewBox="0 0 560 185" className="w-full h-auto">
          {/* Nodes: Grid (Right), Smart Home (Center), EV (Left) */}
          {/* Flow Lines */}
          <path
            d="M 430 92 L 325 92"
            fill="none"
            stroke={mode === 'g2v' ? '#22D3EE' : '#10B981'}
            strokeWidth="3.5"
            strokeDasharray="8 6"
          />
          <path
            d="M 235 92 L 130 92"
            fill="none"
            stroke={mode === 'g2v' ? '#22D3EE' : '#10B981'}
            strokeWidth="3.5"
            strokeDasharray="8 6"
          />

          {/* Direction Arrows */}
          {mode === 'g2v' ? (
            <>
              <polygon points="335,85 320,92 335,99" fill="#22D3EE" />
              <polygon points="140,85 125,92 140,99" fill="#22D3EE" />
            </>
          ) : (
            <>
              <polygon points="420,85 435,92 420,99" fill="#10B981" />
              <polygon points="225,85 240,92 225,99" fill="#10B981" />
            </>
          )}

          {/* Node 1: Power Grid */}
          <rect x="435" y="42" width="105" height="100" rx="14" fill="#0F1E33" stroke="#22D3EE" strokeWidth="1.5" />
          <text x="487" y="84" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">
            شبکه برق شهری
          </text>
          <text x="487" y="106" textAnchor="middle" fill="#22D3EE" fontSize="11">
            {mode === 'g2v' ? 'عرضه مازاد بادی/خورشیدی' : 'دریافت برق کمکی'}
          </text>

          {/* Node 2: Smart Home & AI Hub */}
          <rect x="230" y="42" width="100" height="100" rx="14" fill="#0F1E33" stroke="#2DD4BF" strokeWidth="1.5" />
          <text x="280" y="84" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">
            خانه هوشمند
          </text>
          <text x="280" y="106" textAnchor="middle" fill="#2DD4BF" fontSize="11">
            مبدل دوطرفه AI
          </text>

          {/* Node 3: EV Battery */}
          <rect x="20" y="42" width="105" height="100" rx="14" fill="#0F1E33" stroke="#10B981" strokeWidth="1.8" />
          <text x="72" y="84" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">
            خودروی برقی
          </text>
          <text x="72" y="106" textAnchor="middle" fill="#10B981" fontSize="11">
            {mode === 'g2v' ? '+۱۱ kW دریافت شارژ' : '-۷.۵ kW تزریق به شبکه'}
          </text>

          <text x="280" y="168" textAnchor="middle" fill="#94A3B8" fontSize="11">
            {mode === 'g2v'
              ? 'زمان‌بندی خودکار در ساعت ۲ تا ۵ بامداد با پایین‌ترین تعرفه برق'
              : 'تامین برق خانه و فروش انرژی مازاد در ساعات اوج مصرف ۱۸ تا ۲۲'}
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-2.5 text-xs">
        <div className="rounded-xl bg-[#0F1E33] border border-slate-800 p-2.5 sm:p-3">
          <div className="text-[11px] sm:text-xs text-slate-400">کاهش هزینه شارژ</div>
          <div className="text-sm sm:text-base font-bold text-emerald-400 tabular-nums mt-0.5">تا ۴۵٪</div>
        </div>
        <div className="rounded-xl bg-[#0F1E33] border border-slate-800 p-2.5 sm:p-3">
          <div className="text-[11px] sm:text-xs text-slate-400">پشتیبان برق منزل</div>
          <div className="text-sm sm:text-base font-bold text-cyan-300 tabular-nums mt-0.5">۳ تا ۴ روز</div>
        </div>
        <div className="rounded-xl bg-[#0F1E33] border border-slate-800 p-2.5 sm:p-3">
          <div className="text-[11px] sm:text-xs text-slate-400">زمان پاسخ به شبکه</div>
          <div className="text-sm sm:text-base font-bold text-white tabular-nums mt-0.5" dir="ltr">&lt; 200 ms</div>
        </div>
      </div>
    </div>
  );
}

/* SLIDE 10: Robotic Factory + Aerodynamic & Solid-State Discovery */
export function ManufacturingAndAeroVisual() {
  const pillars = [
    {
      icon: Wind,
      title: 'شبیه‌سازی آیرودینامیک با AI',
      detail: 'ارزیابی هزاران فرم بدنه در چند دقیقه و کاهش ضریب درگ (Cd) تا زیر ۰.۲۰ برای افزایش پیمایش.',
    },
    {
      icon: Sparkles,
      title: 'کشف مواد باتری حالت جامد',
      detail: 'غربالگری میلیون‌ها ترکیب کریستالی برای دستیابی به الکترولیت امن‌تر، سبک‌تر و شارژ سریع‌تر.',
    },
    {
      icon: Factory,
      title: 'ربات‌های بینایی‌محور خط تولید',
      detail: 'کنترل کیفی میکرومتری جوشکاری شاسی یکپارچه (Gigacasting) و مونتاژ خودکار پک باتری.',
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-full items-stretch">
      <div className="lg:col-span-7 rounded-2xl border border-cyan-900/50 bg-[#0A1628] overflow-hidden flex flex-col">
        <div className="flex-1 min-h-[220px] bg-[#060E1A] relative overflow-hidden">
          <ResilientSlideImage
            src={PRESENTATION_IMAGES.roboticFactory}
            alt="خط تولید رباتیک هوشمند خودروهای برقی"
            fallbackTitle="خط تولید رباتیک خودروهای برقی"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A1628] via-transparent to-transparent" />
        </div>
        <div className="p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-2 text-xs border-t border-slate-800/80">
          <span className="text-cyan-400 font-semibold">کارخانه هوشمند و دوقلوی دیجیتال (Digital Twin)</span>
          <span className="text-slate-300 tabular-nums">کاهش ۳۵٪ زمان طراحی تا تولید</span>
        </div>
      </div>

      <div className="lg:col-span-5 flex flex-col justify-between gap-3">
        {pillars.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-cyan-900/50 bg-[#0A1628] p-4 flex-1 flex flex-col justify-center gap-1.5"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Icon className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{item.title}</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{item.detail}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* SLIDE 11: V2X Smart Intersection Graphic */
export function SmartIntersectionV2X() {
  const [linkFilter, setLinkFilter] = useState<'all' | 'v2v' | 'v2i'>('all');

  return (
    <div className="rounded-2xl border border-cyan-900/50 bg-[#0A1628] p-4 sm:p-5 flex flex-col justify-between gap-4 h-full">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2 text-xs text-cyan-400 font-semibold">
          <Radio className="w-4 h-4" />
          <span>تقاطع هوشمند متصل (V2X Network)</span>
        </div>

        <div className="w-full sm:w-auto flex items-center gap-1 bg-[#060E1A] border border-slate-800 rounded-lg p-1 overflow-x-auto no-scrollbar">
          {[
            { id: 'all', label: 'شبکه کامل V2X' },
            { id: 'v2v', label: 'خودرو با خودرو (V2V)' },
            { id: 'v2i', label: 'ارتباط با چراغ‌ها (V2I)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setLinkFilter(tab.id as typeof linkFilter)}
              className={`px-2.5 py-2 sm:py-1.5 min-h-[44px] sm:min-h-0 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                linkFilter === tab.id
                  ? 'bg-emerald-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Aerial Smart Intersection SVG */}
      <div className="rounded-xl bg-[#050C17] border border-slate-800 p-3">
        <svg viewBox="0 0 540 215" className="w-full h-auto max-h-[225px]">
          {/* Asphalt Crossroad */}
          <rect x="0" y="75" width="540" height="65" fill="#131E2E" />
          <rect x="225" y="0" width="90" height="215" fill="#131E2E" />
          {/* Lane Dividers */}
          <line x1="0" y1="107" x2="220" y2="107" stroke="#334155" strokeWidth="1.5" strokeDasharray="8 8" />
          <line x1="320" y1="107" x2="540" y2="107" stroke="#334155" strokeWidth="1.5" strokeDasharray="8 8" />
          <line x1="270" y1="0" x2="270" y2="70" stroke="#334155" strokeWidth="1.5" strokeDasharray="8 8" />
          <line x1="270" y1="145" x2="270" y2="215" stroke="#334155" strokeWidth="1.5" strokeDasharray="8 8" />

          {/* Smart Traffic Light Tower (V2I Hub) */}
          <circle cx="326" cy="64" r="14" fill="#0A1628" stroke="#22D3EE" strokeWidth="2" />
          <circle cx="326" cy="64" r="5" fill="#10B981" />
          <text x="348" y="60" fill="#22D3EE" fontSize="10" fontWeight="700">چراغ هوشمند V2I</text>
          <text x="348" y="73" fill="#10B981" fontSize="9.5">سبز تا ۸ ثانیه دیگر</text>

          {/* V2I Waves */}
          {(linkFilter === 'all' || linkFilter === 'v2i') && (
            <g>
              <line x1="326" y1="64" x2="145" y2="92" stroke="#22D3EE" strokeWidth="1.8" strokeDasharray="4 4" />
              <line x1="326" y1="64" x2="250" y2="178" stroke="#22D3EE" strokeWidth="1.8" strokeDasharray="4 4" />
              <circle cx="326" cy="64" r="32" fill="none" stroke="rgba(34,211,238,0.25)" strokeWidth="1.2" />
              <circle cx="326" cy="64" r="56" fill="none" stroke="rgba(34,211,238,0.14)" strokeWidth="1" />
            </g>
          )}

          {/* V2V Waves between EVs */}
          {(linkFilter === 'all' || linkFilter === 'v2v') && (
            <g>
              <line x1="145" y1="92" x2="405" y2="122" stroke="#10B981" strokeWidth="2" strokeDasharray="5 4" />
              <line x1="145" y1="92" x2="250" y2="178" stroke="#10B981" strokeWidth="2" strokeDasharray="5 4" />
            </g>
          )}

          {/* EV 1 (Left approaching) */}
          <rect x="115" y="83" width="44" height="20" rx="5" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.2" />
          <text x="137" y="76" textAnchor="middle" fill="#FFFFFF" fontSize="10">EV-1 (۵۰ km/h)</text>

          {/* EV 2 (Right approaching) */}
          <rect x="385" y="112" width="44" height="20" rx="5" fill="#06B6D4" stroke="#FFFFFF" strokeWidth="1.2" />
          <text x="407" y="146" textAnchor="middle" fill="#FFFFFF" fontSize="10">EV-2 (هماهنگ)</text>

          {/* EV 3 (Bottom vertical) */}
          <rect x="240" y="158" width="20" height="40" rx="5" fill="#2DD4BF" stroke="#FFFFFF" strokeWidth="1.2" />
          <text x="200" y="182" textAnchor="end" fill="#FFFFFF" fontSize="10">ناوگان خودران</text>
        </svg>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
        <div className="rounded-xl bg-[#0F1E33] border border-slate-800 p-3 flex sm:block items-center justify-between gap-2">
          <div className="text-slate-400">کاهش توقف پشت چراغ</div>
          <div className="text-base font-bold text-emerald-400 tabular-nums sm:mt-0.5">تا ۲۶٪</div>
        </div>
        <div className="rounded-xl bg-[#0F1E33] border border-slate-800 p-3 flex sm:block items-center justify-between gap-2">
          <div className="text-slate-400">تاخیر شبکه ۵G-V2X</div>
          <div className="text-base font-bold text-cyan-300 tabular-nums sm:mt-0.5" dir="ltr">&lt; 5 ms</div>
        </div>
        <div className="rounded-xl bg-[#0F1E33] border border-slate-800 p-3 flex sm:block items-center justify-between gap-2">
          <div className="text-slate-400">هماهنگی ناوگان</div>
          <div className="text-sm sm:text-base font-bold text-white sm:mt-0.5">کاهش گره ترافیکی</div>
        </div>
      </div>
    </div>
  );
}

/* SLIDE 12: Industry Case Studies (Tesla, BYD, Rivian, Waymo) + Full Matrix Toggle */
export function CaseStudiesShowcase() {
  const [showFullMatrix, setShowFullMatrix] = useState(false);

  const leaders = [
    {
      name: 'تسلا (Tesla)',
      tag: 'FSD و بینایی خالص',
      focus: 'شبکه‌های عصبی سرتاسری (End-to-End) تنها با ۸ دوربین و تراشه اختصاصی AI4.',
      metric: '۰٪ وابستگی به نقشه HD',
      badge: 'T',
      color: 'text-cyan-300 border-cyan-500/40',
    },
    {
      name: 'بی‌وای‌دی (BYD)',
      tag: 'باتری هوشمند و Xuanji',
      focus: 'مدیریت حرارتی باتری تیغه‌ای (Blade LFP) و ادغام تعلیق فعال با سیستم God’s Eye.',
      metric: '۵۰۸ TOPS توان پردازشی',
      badge: 'B',
      color: 'text-emerald-300 border-emerald-500/40',
    },
    {
      name: 'ریوین (Rivian)',
      tag: 'پلتفرم منطقه‌ای نسل ۲',
      focus: 'معماری Zonal با دوربین‌های بسیار پرقدرت، رادار تصویربرداری و مدیریت انرژی ماجراجویی.',
      metric: 'کاهش ۵۰٪ سیم‌کشی داخلی',
      badge: 'R',
      color: 'text-teal-300 border-teal-500/40',
    },
    {
      name: 'وایمو (Waymo)',
      tag: 'رباتاکسی خودران سطح ۴',
      focus: 'ناوگان تجاری کاملاً برقی با سنسورفیوژن لیدار، رادار و دوربین بدون راننده در شهرها.',
      metric: 'میلیون‌ها سفر تجاری سطح ۴',
      badge: 'W',
      color: 'text-sky-300 border-sky-500/40',
    },
  ];

  if (showFullMatrix) {
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-cyan-400 font-medium">مقایسه تخصصی ۶ برند جهانی</span>
          <button
            type="button"
            onClick={() => setShowFullMatrix(false)}
            className="px-3 py-2 sm:py-1.5 min-h-[44px] sm:min-h-0 rounded-lg bg-[#0F1E33] hover:bg-slate-800 border border-cyan-800/60 text-xs text-white cursor-pointer"
          >
            بازگشت به خلاصه ۴ پیشگام ارائه
          </button>
        </div>
        <BrandComparisonSection />
      </div>
    );
  }

  return (
    <div className="space-y-4 h-full flex flex-col justify-between">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {leaders.map((leader) => (
          <div
            key={leader.name}
            className="rounded-2xl border border-cyan-900/50 bg-[#0A1628] p-4 sm:p-5 flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs text-emerald-400 font-medium">{leader.tag}</div>
                <h3 className="text-base sm:text-lg font-bold text-white mt-0.5">{leader.name}</h3>
              </div>
              <div
                className={`w-10 h-10 rounded-xl bg-[#060E1A] border flex items-center justify-center font-bold text-base shrink-0 ${leader.color}`}
              >
                {leader.badge}
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{leader.focus}</p>

            <div className="pt-2.5 border-t border-slate-800/80 text-xs font-semibold text-cyan-300">
              {leader.metric}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-[#0A1628] border border-slate-800/90 px-4 py-3 sm:py-2.5">
        <span className="text-xs text-slate-300 leading-relaxed">نیاز به بررسی جزئیات فنی ۶ برند (همراه با مرسدس، نیو و لوسید)؟</span>
        <button
          type="button"
          onClick={() => setShowFullMatrix(true)}
          className="px-3.5 py-2 sm:py-1.5 min-h-[44px] sm:min-h-0 w-full sm:w-auto rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          ماتریس کامل مقایسه برندها
        </button>
      </div>
    </div>
  );
}

/* SLIDE 13: Challenges & Obstacles (Lock, Privacy Eye, Compute Chip, Ethics Scale) */
export function ChallengesGridVisual() {
  const challenges = [
    {
      icon: Lock,
      title: 'امنیت سایبری و نفوذ',
      risk: 'حمله به ارتباطات بی‌سیم OTA و کنترل از راه دور خودرو',
      mitigation: 'رمزنگاری سخت‌افزاری، جداسازی شبکه حیاتی و به‌روزرسانی امن',
    },
    {
      icon: EyeOff,
      title: 'حریم خصوصی داده‌ها',
      risk: 'ضبط تصاویر دوربین‌ها، مسیرهای تردد و داده‌های بیومتریک سرنشین',
      mitigation: 'پردازش لبه (Edge AI) روی خودرو و ناشناس‌سازی داده‌های ابری',
    },
    {
      icon: Cpu,
      title: 'هزینه بالای پردازش',
      risk: 'قیمت تراشه‌های قدرتمند و مصرف انرژی بالای آموزش مدل‌های عمیق',
      mitigation: 'بهینه‌سازی مدل‌ها و طراحی سیلیکون اختصاصی کم‌مصرف',
    },
    {
      icon: Scale,
      title: 'اخلاق و قوانین خودران',
      risk: 'تصمیم‌گیری الگوریتم در شرایط بحرانی و تعیین مسئولیت حقوقی',
      mitigation: 'تدوین استانداردهای شفاف بین‌المللی و ثبت‌کننده جعبه‌سیاه AI',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 h-full">
      {challenges.map((c) => {
        const Icon = c.icon;
        return (
          <div
            key={c.title}
            className="rounded-2xl border border-cyan-900/50 bg-[#0A1628] p-4 sm:p-5 flex flex-col justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0F1E33] border border-cyan-500/30 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-cyan-400" />
              </div>
              <h3 className="text-base font-bold text-white">{c.title}</h3>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{c.risk}</p>

            <div className="pt-2.5 border-t border-slate-800/80 text-[11px] text-emerald-400 leading-relaxed">
              راهکار: {c.mitigation}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* SLIDE 14: Future Level 5 Autonomous Lounge Cabin + GenAI */
export function FutureLevel5Visual() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-full items-stretch">
      <div className="lg:col-span-8 rounded-2xl border border-cyan-900/50 bg-[#0A1628] overflow-hidden flex flex-col">
        <div className="flex-1 min-h-[240px] bg-[#060E1A] relative overflow-hidden">
          <ResilientSlideImage
            src={PRESENTATION_IMAGES.level5Cabin}
            alt="کانسپت آینده‌نگرانه فضای داخلی خودروی برقی بدون فرمان در سطح ۵"
            fallbackTitle="کابین بدون فرمان سطح ۵"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A1628] via-transparent to-transparent" />
        </div>
        <div className="p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-2 text-xs border-t border-slate-800/80">
          <span className="text-emerald-400 font-semibold">کانسپت کابین سطح ۵ بدون فرمان و پدال</span>
          <span className="text-slate-300">فضای زیست، کار و استراحت در حرکت</span>
        </div>
      </div>

      <div className="lg:col-span-4 flex flex-col justify-between gap-3">
        <div className="rounded-2xl border border-cyan-900/50 bg-[#0A1628] p-4 flex-1 flex flex-col justify-center">
          <div className="text-xs text-cyan-400 font-semibold">۰۱. استقلال کامل</div>
          <div className="text-sm font-bold text-white mt-1">خودران سطح ۵ بدون محدودیت</div>
          <p className="text-xs text-slate-300 mt-1 leading-relaxed">
            توانایی حرکت امن در تمام خیابان‌ها و شرایط جوی بدون نیاز به حضور راننده.
          </p>
        </div>
        <div className="rounded-2xl border border-cyan-900/50 bg-[#0A1628] p-4 flex-1 flex flex-col justify-center">
          <div className="text-xs text-emerald-400 font-semibold">۰۲. معماری کابین نوین</div>
          <div className="text-sm font-bold text-white mt-1">تبدیل خودرو به اتاق کار و آرامش</div>
          <p className="text-xs text-slate-300 mt-1 leading-relaxed">
            صندلی‌های روبه‌رو، شیشه‌های نمایشگر هوشمند و بازپس‌گیری زمان سفرهای روزانه.
          </p>
        </div>
        <div className="rounded-2xl border border-cyan-900/50 bg-[#0A1628] p-4 flex-1 flex flex-col justify-center">
          <div className="text-xs text-teal-300 font-semibold">۰۳. هوش مصنوعی مولد (GenAI)</div>
          <div className="text-sm font-bold text-white mt-1">دستیار شناختی همه‌جانبه</div>
          <p className="text-xs text-slate-300 mt-1 leading-relaxed">
            گفتگوی طبیعی، برنامه‌ریزی خودکار سفر و هماهنگی با خانه و محل کار.
          </p>
        </div>
      </div>
    </div>
  );
}

/* SLIDE 15: Conclusion & Q&A */
export function ConclusionQASlide({
  presenterName,
  presenterEmail,
}: {
  presenterName: string;
  presenterEmail: string;
}) {
  const pillars = [
    {
      icon: ShieldCheck,
      title: '۱. ایمنی بالاتر',
      desc: 'ادراک ۳۶۰ درجه، پیش‌بینی خطرات پنهان و پایش هوشیاری راننده برای نجات جان انسان‌ها.',
      color: 'text-emerald-400',
    },
    {
      icon: BatteryCharging,
      title: '۲. بهره‌وری انرژی',
      desc: 'افزایش طول عمر باتری، مسیریابی آگاه از شیب و تعامل دوطرفه با شبکه برق (V2G).',
      color: 'text-cyan-400',
    },
    {
      icon: Sparkles,
      title: '۳. تجربه کاربری بی‌نظیر',
      desc: 'کابین شخصی‌سازی‌شده، دستیار صوتی طبیعی و گذار به فضاهای هوشمند آینده.',
      color: 'text-teal-300',
    },
  ];

  return (
    <div className="rounded-2xl border border-cyan-900/50 bg-gradient-to-br from-[#0A1628] via-[#0B1D34] to-[#081F26] p-4 sm:p-8 flex flex-col justify-between gap-5 sm:gap-6 h-full">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
        {pillars.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-xl bg-[#060E1A]/85 border border-slate-800/90 p-4 sm:p-5 space-y-2"
            >
              <Icon className={`w-6 h-6 ${item.color}`} />
              <h3 className="text-base font-bold text-white">{item.title}</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl bg-[#060E1A]/90 border border-emerald-500/30 p-5 sm:p-8 text-center space-y-3">
        <div className="text-xl sm:text-4xl font-extrabold text-white">
          سپاس از توجه و همراهی شما
        </div>
        <p className="text-xs sm:text-base text-emerald-300 font-medium leading-relaxed">
          بخش پرسش و پاسخ — خوشحال می‌شوم دیدگاه‌ها و پرسش‌های شما را بشنوم
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 pt-3 text-xs text-slate-300">
          <span>ارائه‌دهنده: {presenterName}</span>
          <span aria-hidden="true" className="hidden sm:inline">·</span>
          <span>{presenterEmail}</span>
        </div>
      </div>
    </div>
  );
}
