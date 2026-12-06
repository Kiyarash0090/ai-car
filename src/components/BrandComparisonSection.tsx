import { useState } from 'react';
import { Check, Cpu, Eye, Radar, ShieldAlert } from 'lucide-react';
import { EV_BRANDS, EvBrandProfile } from '../data/evAiContent';

type BrandFilter = 'all' | EvBrandProfile['category'];

export default function BrandComparisonSection() {
  const [filter, setFilter] = useState<BrandFilter>('all');
  const [selectedId, setSelectedId] = useState<string>('tesla');

  const visibleBrands =
    filter === 'all' ? EV_BRANDS : EV_BRANDS.filter((b) => b.category === filter);

  const selectedBrand =
    visibleBrands.find((b) => b.id === selectedId) ?? visibleBrands[0] ?? EV_BRANDS[0];

  return (
    <div className="space-y-6">
      {/* Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex sm:flex-wrap gap-1.5 bg-[#121821] border border-slate-800/80 rounded-xl p-1.5 overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'all', label: 'همه برندهای پیشرو' },
              { id: 'vision', label: 'بینایی خالص (تسلا)' },
              { id: 'fusion', label: 'ترکیب حسگر و لیدار' },
              { id: 'china_ev', label: 'اکوسیستم چین' },
            ] as { id: BrandFilter; label: string }[]
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setFilter(tab.id);
                  const first =
                    tab.id === 'all'
                      ? EV_BRANDS[0]
                      : EV_BRANDS.find((b) => b.category === tab.id);
                  if (first) setSelectedId(first.id);
                }}
                className={`px-3.5 py-2 min-h-[44px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-sky-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="text-xs text-slate-400">
          روی هر برند بزنید تا معماری هوش مصنوعی آن را با تسلا مقایسه کنید
        </div>
      </div>

      {/* Brand Selector Grid + Deep-Dive Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch">
        {/* Brand List (1-col on very narrow phones, 2-column compact grid on >=420px, single column on desktop) */}
        <div className="lg:col-span-5 grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-1 gap-2.5">
          {visibleBrands.map((brand) => {
            const active = brand.id === selectedBrand.id;
            return (
              <button
                key={brand.id}
                type="button"
                onClick={() => setSelectedId(brand.id)}
                className={`w-full text-right rounded-xl p-3 sm:p-4 min-h-[68px] border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#182230] border-sky-500/70'
                    : 'bg-[#121821] border-slate-800/80 hover:border-slate-700'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-3">
                  <div className="font-bold text-white text-sm sm:text-base truncate">
                    {brand.brand}
                  </div>
                  <span className="text-[11px] sm:text-xs font-mono-tech text-sky-400 shrink-0">
                    {brand.computeTops}
                  </span>
                </div>
                <div className="text-[11px] sm:text-xs text-slate-400 mt-1 truncate">
                  {brand.systemName} · {brand.origin}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Brand Deep Comparison Card */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-800/80 bg-[#121821] p-4 sm:p-6 lg:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-800/80">
              <div>
                <div className="text-xs text-sky-400 font-medium">
                  {selectedBrand.systemName} · {selectedBrand.origin}
                </div>
                <h3 className="text-2xl font-bold text-white mt-1">{selectedBrand.brand}</h3>
              </div>
              <div className="text-xs text-slate-300 font-medium">{selectedBrand.autonomyLevel}</div>
            </div>

            <p className="text-sm text-slate-200 leading-relaxed">
              {selectedBrand.architectureSummary}
            </p>

            {/* Technical Specs Rows */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="rounded-xl bg-[#0D131C] border border-slate-800/80 p-4">
                <div className="flex items-center gap-2 text-xs text-slate-400 mb-1.5">
                  {selectedBrand.category === 'vision' ? (
                    <Eye className="w-3.5 h-3.5 text-sky-400" />
                  ) : (
                    <Radar className="w-3.5 h-3.5 text-amber-400" />
                  )}
                  <span>آرایه حسگرها</span>
                </div>
                <div className="text-sm text-slate-100 leading-relaxed">{selectedBrand.sensors}</div>
              </div>

              <div className="rounded-xl bg-[#0D131C] border border-slate-800/80 p-4">
                <div className="flex items-center gap-2 text-xs text-slate-400 mb-1.5">
                  <Cpu className="w-3.5 h-3.5 text-sky-400" />
                  <span>سخت‌افزار پردازشی</span>
                </div>
                <div className="text-sm text-slate-100 leading-relaxed">
                  {selectedBrand.computeHardware}
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-[#0D131C] border border-slate-800/80 p-4">
              <div className="text-xs text-slate-400 mb-1">هوش مصنوعی باتری و مدیریت انرژی</div>
              <div className="text-sm text-slate-100 leading-relaxed">{selectedBrand.batteryAi}</div>
            </div>
          </div>

          {/* Strengths vs Limitations */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-800/80">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-emerald-400">نقاط قوت معماری</div>
              <ul className="space-y-1.5">
                {selectedBrand.strengths.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs text-slate-300 leading-relaxed">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-rose-400">محدودیت‌ها و چالش‌ها</div>
              <ul className="space-y-1.5">
                {selectedBrand.limitations.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs text-slate-300 leading-relaxed">
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
