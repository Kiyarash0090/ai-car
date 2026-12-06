import { useEffect, useRef, useState } from 'react';
import { Activity, BatteryCharging, Cpu, Flame, Gauge, Snowflake } from 'lucide-react';
import { GENERATED_IMAGES } from '../data/evAiContent';

export function NeuralPipelineSection() {
  const [archMode, setArchMode] = useState<'end2end' | 'modular'>('end2end');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 32) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      const isCompact = w < 460;
      const leftX = isCompact ? w * 0.15 : w * 0.13;
      const rightX = isCompact ? w * 0.85 : w * 0.89;
      const nodes =
        archMode === 'end2end'
          ? [
              { x: leftX, y: h * 0.24, label: 'دوربین جلو' },
              { x: leftX, y: h * 0.5, label: 'ستون و بغل' },
              { x: leftX, y: h * 0.76, label: 'دوربین عقب' },
              { x: w * 0.43, y: h * 0.5, label: isCompact ? 'شبکه FSD' : 'شبکه عصبی واحد (FSD)' },
              { x: w * 0.67, y: h * 0.5, label: isCompact ? 'برنامه‌ریز' : 'برنامه‌ریز فضایی' },
              { x: rightX, y: h * 0.34, label: 'فرمان' },
              { x: rightX, y: h * 0.68, label: 'گاز / ترمز' },
            ]
          : [
              { x: leftX, y: h * 0.28, label: isCompact ? 'دوربین/لیدار' : 'دوربین + لیدار' },
              { x: leftX, y: h * 0.72, label: 'نقشه HD' },
              { x: w * 0.34, y: h * 0.5, label: isCompact ? 'تشخیص' : 'تشخیص اشیا' },
              { x: w * 0.52, y: h * 0.5, label: isCompact ? 'قوانین C++' : 'قوانین دستی C++' },
              { x: w * 0.7, y: h * 0.5, label: isCompact ? 'حلگر' : 'حلگر مسیر' },
              { x: rightX, y: h * 0.34, label: 'فرمان' },
              { x: rightX, y: h * 0.68, label: 'گاز / ترمز' },
            ];

      const edges =
        archMode === 'end2end'
          ? [
              [0, 3],
              [1, 3],
              [2, 3],
              [3, 4],
              [4, 5],
              [4, 6],
            ]
          : [
              [0, 2],
              [1, 2],
              [2, 3],
              [3, 4],
              [4, 5],
              [4, 6],
            ];

      edges.forEach(([a, b], idx) => {
        const na = nodes[a];
        const nb = nodes[b];
        ctx.strokeStyle =
          archMode === 'end2end' ? 'rgba(56, 189, 248, 0.35)' : 'rgba(245, 158, 11, 0.3)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(na.x, na.y);
        ctx.bezierCurveTo(
          (na.x + nb.x) / 2,
          na.y,
          (na.x + nb.x) / 2,
          nb.y,
          nb.x,
          nb.y
        );
        ctx.stroke();

        const speed = archMode === 'end2end' ? 0.95 : 0.45;
        for (let p = 0; p < 2; p++) {
          const u = (t * speed + idx * 0.17 + p * 0.5) % 1;
          const inv = 1 - u;
          const cx1 = (na.x + nb.x) / 2;
          const cy1 = na.y;
          const cx2 = (na.x + nb.x) / 2;
          const cy2 = nb.y;
          const px =
            inv * inv * inv * na.x +
            3 * inv * inv * u * cx1 +
            3 * inv * u * u * cx2 +
            u * u * u * nb.x;
          const py =
            inv * inv * inv * na.y +
            3 * inv * inv * u * cy1 +
            3 * inv * u * u * cy2 +
            u * u * u * nb.y;

          ctx.fillStyle = archMode === 'end2end' ? '#38bdf8' : '#fbbf24';
          ctx.beginPath();
          ctx.arc(px, py, 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      nodes.forEach((n, idx) => {
        const isCore = idx === 3;
        const radius = isCore ? (isCompact ? 16 : 20) : isCompact ? 10 : 12;
        ctx.fillStyle = isCore
          ? archMode === 'end2end'
            ? '#0284c7'
            : '#d97706'
          : '#161f2c';
        ctx.strokeStyle = archMode === 'end2end' ? '#38bdf8' : '#f59e0b';
        ctx.lineWidth = isCore ? 2.2 : 1.4;
        ctx.beginPath();
        ctx.arc(n.x, n.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#e2e8f0';
        ctx.font = isCompact ? '600 9.5px Vazirmatn, sans-serif' : '600 11px Vazirmatn, sans-serif';
        ctx.textAlign = 'center';
        const labelAbove =
          isCompact && (archMode === 'modular' ? idx === 2 || idx === 4 : idx === 4);
        const yOffset = labelAbove ? -(radius + 9) : radius + (isCompact ? 14 : 17);
        ctx.fillText(n.label, n.x, n.y + yOffset);
      });

      ctx.restore();
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [archMode]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
      <div className="lg:col-span-7 rounded-2xl border border-slate-800/80 bg-[#121821] p-4 sm:p-6 flex flex-col justify-between gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-sky-400 font-medium">
              <Cpu className="w-3.5 h-3.5" />
              <span>انیمیشن گرافیکی جریان داده عصبی</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white mt-1">
              مقایسه یادگیری سرتاسری تسلا با سیستم‌های قانون‌محور
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-1 bg-[#0B0F14] border border-slate-800 rounded-xl p-1 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setArchMode('end2end')}
              className={`px-3 py-2 min-h-[44px] sm:min-h-[40px] rounded-lg text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                archMode === 'end2end'
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              شبکه سرتاسری تسلا
            </button>
            <button
              type="button"
              onClick={() => setArchMode('modular')}
              className={`px-3 py-2 min-h-[44px] sm:min-h-[40px] rounded-lg text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                archMode === 'modular'
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              معماری سنتی ماژولار
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-[#0B0F14] border border-slate-800/90 h-[220px] sm:h-[250px] overflow-hidden">
          <canvas ref={canvasRef} className="w-full h-full block" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl bg-[#0D131C] border border-slate-800/70 p-3.5">
            <div className="text-slate-400">تاخیر کل استنتاج</div>
            <div className="text-base font-bold text-white mt-1 tabular-nums">
              {archMode === 'end2end' ? '۲۸ میلی‌ثانیه' : '۸۵ تا ۱۴۰ میلی‌ثانیه'}
            </div>
          </div>
          <div className="rounded-xl bg-[#0D131C] border border-slate-800/70 p-3.5">
            <div className="text-slate-400">مدیریت حالات نادر شهری</div>
            <div className="text-base font-bold text-white mt-1">
              {archMode === 'end2end' ? 'تعمیم‌پذیری از میلیون‌ها ویدیو' : 'نیازمند کدنویسی دستی مهندس'}
            </div>
          </div>
          <div className="rounded-xl bg-[#0D131C] border border-slate-800/70 p-3.5">
            <div className="text-slate-400">مصرف انرژی پردازنده</div>
            <div className="text-base font-bold text-white mt-1 tabular-nums">
              {archMode === 'end2end' ? '~۱۶۰ وات (HW4)' : '۳۵۰ تا ۸۰۰ وات'}
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 rounded-2xl border border-slate-800/80 bg-[#121821] overflow-hidden flex flex-col">
        <div className="relative aspect-[4/3] bg-[#0B0F14] overflow-hidden">
          <img
            src={GENERATED_IMAGES.hw4Chip}
            alt="معماری سخت‌افزار استنتاج عصبی HW4 تسلا"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#121821] via-transparent to-transparent" />
        </div>
        <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
          <div>
            <h4 className="text-lg font-bold text-white">تراشه اختصاصی Tesla AI4 (HW4)</h4>
            <p className="text-sm text-slate-300 leading-relaxed mt-2">
              هر خودروی مدرن تسلا دو تراشه کاملاً مستقل روی یک برد دارد که همزمان خروجی دوربین‌ها را پردازش می‌کنند؛ اگر یک چیپ خطا دهد، چیپ دوم در کمتر از یک میلی‌ثانیه کنترل کامل خودرو را حفظ می‌کند.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pt-3 border-t border-slate-800">
            <span>تکنولوژی ساخت: ۴ نانومتر</span>
            <span className="text-sky-400 font-medium">افزونگی دوگانه ایمنی</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BatteryThermalSection() {
  const [ambientTempC, setAmbientTempC] = useState(5);
  const [drivingLoad, setDrivingLoad] = useState(55);
  const [roadSlopePct, setRoadSlopePct] = useState(-4);

  const needsHeating = ambientTempC < 16;
  const needsCooling = ambientTempC > 32 || drivingLoad > 75;
  const optimalCellTemp = Math.round(
    24 + (ambientTempC - 20) * 0.14 + (drivingLoad - 50) * 0.06
  );
  const regenKw =
    roadSlopePct < 0
      ? Math.min(85, Math.round(Math.abs(roadSlopePct) * 6.5 + drivingLoad * 0.15))
      : 8;
  const aiRangeGainPct = Number(
    (
      (needsHeating ? 11.4 : needsCooling ? 9.8 : 6.2) +
      (roadSlopePct < 0 ? Math.abs(roadSlopePct) * 0.9 : 1.5)
    ).toFixed(1)
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
      <div className="lg:col-span-5 rounded-2xl border border-slate-800/80 bg-[#121821] overflow-hidden flex flex-col">
        <div className="relative aspect-[4/3] bg-[#0B0F14] overflow-hidden">
          <img
            src={GENERATED_IMAGES.batteryCutaway}
            alt="برش مهندسی پک باتری ساختاری ۴۶۸۰ و کانال‌های خنک‌کننده هوشمند"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#121821] via-transparent to-transparent" />
        </div>
        <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
          <div>
            <h4 className="text-lg font-bold text-white">
              هوش مصنوعی مدیریت حرارت (Octovalve & BMS)
            </h4>
            <p className="text-sm text-slate-300 leading-relaxed mt-2">
              هوش مصنوعی در خودروهای برقی تنها به رانندگی محدود نیست؛ شبکه‌های پیش‌بینانه در سیستم مدیریت باتری (BMS) سلامت تک‌تک سلول‌ها را پایش کرده و با پمپ حرارتی ۸ مسیره، پیمایش واقعی خودرو را در سرمای زمستان حفظ می‌کنند.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pt-3 border-t border-slate-800">
            <span>سلول‌های ساختاری ۴۶۸۰</span>
            <span className="text-emerald-400 font-medium">تعادل حرارتی فعال</span>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 rounded-2xl border border-slate-800/80 bg-[#121821] p-4 sm:p-6 flex flex-col justify-between gap-5 sm:gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs text-sky-400 font-medium">
            <BatteryCharging className="w-4 h-4" />
            <span>شبیه‌ساز تعاملی مصرف و بازیابی انرژی</span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-white mt-1">
            واکنش هوشمند سیستم حرارتی و ترمز احیاکننده به شرایط جاده
          </h3>
        </div>

        <div className="space-y-5 bg-[#0D131C] border border-slate-800/80 rounded-xl p-4 sm:p-5">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs sm:text-sm mb-2.5">
              <span className="text-slate-300">دمای هوای محیط</span>
              <span className="font-mono-tech text-sky-400 font-semibold shrink-0" dir="ltr">
                {ambientTempC} °C
              </span>
            </div>
            <div className="py-1">
              <input
                type="range"
                min={-15}
                max={45}
                value={ambientTempC}
                onChange={(e) => setAmbientTempC(Number(e.target.value))}
                className="lab-slider w-full"
                aria-label="دمای هوای محیط"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 text-xs sm:text-sm mb-2.5">
              <span className="text-slate-300">فشار رانندگی و شتاب‌گیری</span>
              <span className="font-mono-tech text-sky-400 font-semibold shrink-0" dir="ltr">
                {drivingLoad}%
              </span>
            </div>
            <div className="py-1">
              <input
                type="range"
                min={10}
                max={100}
                value={drivingLoad}
                onChange={(e) => setDrivingLoad(Number(e.target.value))}
                className="lab-slider w-full"
                aria-label="فشار رانندگی"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 text-xs sm:text-sm mb-2.5">
              <span className="text-slate-300">شیب مسیر (سرازیری منفی / سربالایی مثبت)</span>
              <span className="font-mono-tech text-sky-400 font-semibold shrink-0" dir="ltr">
                {roadSlopePct > 0 ? `+${roadSlopePct}%` : `${roadSlopePct}%`}
              </span>
            </div>
            <div className="py-1">
              <input
                type="range"
                min={-12}
                max={12}
                value={roadSlopePct}
                onChange={(e) => setRoadSlopePct(Number(e.target.value))}
                className="lab-slider w-full"
                aria-label="شیب مسیر"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className="rounded-xl bg-[#0D131C] border border-slate-800 p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              {needsHeating ? (
                <Flame className="w-4 h-4 text-amber-400" />
              ) : needsCooling ? (
                <Snowflake className="w-4 h-4 text-sky-400" />
              ) : (
                <Activity className="w-4 h-4 text-emerald-400" />
              )}
              <span>وضعیت پمپ حرارتی AI</span>
            </div>
            <div className="text-sm font-bold text-white mt-2">
              {needsHeating
                ? 'انتقال گرمای موتور به باتری'
                : needsCooling
                  ? 'خنک‌سازی فعال سلول‌ها'
                  : 'تعادل ایده‌آل مصرف حداقل'}
            </div>
            <div className="text-xs text-slate-400 mt-1 tabular-nums">
              دمای تثبیت‌شده پک: {optimalCellTemp}°C
            </div>
          </div>

          <div className="rounded-xl bg-[#0D131C] border border-slate-800 p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <BatteryCharging className="w-4 h-4 text-emerald-400" />
              <span>توان ترمز احیاکننده</span>
            </div>
            <div className="text-lg font-bold text-emerald-400 mt-2 tabular-nums" dir="ltr">
              +{regenKw} kW
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {roadSlopePct < 0 ? 'بازگشت مستقیم به باتری در سرازیری' : 'آماده بازیابی در توقف شهری'}
            </div>
          </div>

          <div className="rounded-xl bg-[#0D131C] border border-slate-800 p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Gauge className="w-4 h-4 text-sky-400" />
              <span>صرفه‌جویی هوشمند پیمایش</span>
            </div>
            <div className="text-lg font-bold text-sky-400 mt-2 tabular-nums" dir="ltr">
              +{aiRangeGainPct}%
            </div>
            <div className="text-xs text-slate-400 mt-1">نسبت به خودروی برقی بدون کنترل AI</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BatteryAndNeuralLab() {
  return (
    <div className="space-y-8">
      <NeuralPipelineSection />
      <BatteryThermalSection />
    </div>
  );
}
