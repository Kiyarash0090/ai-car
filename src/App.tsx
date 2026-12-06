import { useCallback, useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  LayoutGrid,
  Maximize2,
  Minimize2,
  PanelRightClose,
  PanelRightOpen,
  Printer,
  RotateCcw,
} from 'lucide-react';
import {
  PRESENTATION_IMAGES,
  PRESENTATION_SLIDES,
  PresenterNoteBlock,
  SIMULATOR_SPEAKER_NOTES,
  SlideDefinition,
} from './data/presentationSlides';
import {
  BatteryLifespanChart,
  EvAiSynergyInfographic,
  PredictiveMaintenanceVisual,
  ResilientSlideImage,
  SensorsAndLevelsSchematic,
  SmartCabinVoiceVisual,
  SmartNavigationDisplay,
} from './components/SlideVisualsPart1';
import {
  CaseStudiesShowcase,
  ChallengesGridVisual,
  ConclusionQASlide,
  DriverMonitoringSchematic,
  FutureLevel5Visual,
  ManufacturingAndAeroVisual,
  SmartIntersectionV2X,
  V2GBidirectionalDiagram,
} from './components/SlideVisualsPart2';
import TeslaArchitecture3D from './components/TeslaArchitecture3D';
import UrbanFSDScenario from './components/UrbanFSDScenario';
import { BatteryThermalSection, NeuralPipelineSection } from './components/BatteryAndNeuralLab';
import BrandComparisonSection from './components/BrandComparisonSection';

interface SlideTabOption {
  id: string;
  label: string;
  fullWidth: boolean;
}

const SLIDE_SIM_TABS: Record<number, SlideTabOption[]> = {
  1: [
    { id: 'default', label: 'اینفوگرافیک EV + AI', fullWidth: false },
    { id: 'tesla3d', label: 'مدل سه‌بعدی خودرو (۳۶۰°)', fullWidth: true },
    { id: 'neural', label: 'جریان داده عصبی و HW4', fullWidth: true },
  ],
  2: [
    { id: 'default', label: 'شماتیک سنسورها و سطوح ۱ تا ۵', fullWidth: false },
    { id: 'fsd3d', label: 'شبیه‌ساز زنده سه‌بعدی FSD', fullWidth: true },
    { id: 'tesla3d', label: 'مدل سه‌بعدی بینایی خودرو', fullWidth: true },
  ],
  3: [
    { id: 'default', label: 'نمودار طول عمر باتری', fullWidth: false },
    { id: 'batterySim', label: 'شبیه‌ساز حرارت و ترمز احیاکننده', fullWidth: true },
  ],
  4: [
    { id: 'default', label: 'نمایشگر ناوبری انرژی', fullWidth: false },
    { id: 'batterySim', label: 'شبیه‌ساز شیب و مصرف باتری', fullWidth: true },
  ],
  9: [
    { id: 'default', label: 'طراحی و خط تولید رباتیک', fullWidth: false },
    { id: 'tesla3d', label: 'مدل سه‌بعدی منفجرشده شاسی', fullWidth: true },
  ],
  11: [
    { id: 'default', label: 'خلاصه ۴ پیشگام صنعت', fullWidth: true },
    { id: 'brandMatrix', label: 'ماتریس تعاملی ۶ برند جهانی', fullWidth: true },
  ],
};

function getInitialSlideIndex(): number {
  if (typeof window === 'undefined') return 0;
  const match = window.location.hash.match(/^#slide-(\d+)$/);
  if (!match) return 0;
  const parsed = Number(match[1]) - 1;
  if (Number.isInteger(parsed) && parsed >= 0 && parsed < PRESENTATION_SLIDES.length) {
    return parsed;
  }
  return 0;
}

export default function App() {
  const [activeSlide, setActiveSlide] = useState<number>(getInitialSlideIndex);
  const [slideTabs, setSlideTabs] = useState<Record<number, string>>({});
  const [showSidebar, setShowSidebar] = useState<boolean>(true);
  const [showOverview, setShowOverview] = useState<boolean>(false);
  const [showNotes, setShowNotes] = useState<boolean>(true);
  const [noteScope, setNoteScope] = useState<'auto' | 'slide'>('auto');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const presenterName = 'کیارش عبدالهی، محمد زندگنه زاده، محمد مهدی بهروز بیاتی، رضا خادمی';
  const presenterEmail = 'دانشگاه ملی مهارت شهید بابایی · استاد: حسام صالحی فر';

  const totalSlides = PRESENTATION_SLIDES.length;
  const currentSlide: SlideDefinition = PRESENTATION_SLIDES[activeSlide];
  const currentTabOptions = SLIDE_SIM_TABS[activeSlide];
  const activeTabId = slideTabs[activeSlide] ?? 'default';
  const activeTabMeta = currentTabOptions?.find((t) => t.id === activeTabId);
  const activeSimNoteEntry = activeTabId !== 'default' ? SIMULATOR_SPEAKER_NOTES[activeTabId] : undefined;
  const activeNotes: PresenterNoteBlock =
    noteScope === 'auto' && activeSimNoteEntry ? activeSimNoteEntry.notes : currentSlide.speakerNotes;

  const setActiveTabForSlide = useCallback((slideId: number, tabId: string) => {
    setSlideTabs((prev) => ({ ...prev, [slideId]: tabId }));
    setNoteScope('auto');
  }, []);

  const goToSlide = useCallback(
    (index: number, tabId?: string) => {
      const clamped = Math.max(0, Math.min(totalSlides - 1, index));
      if (tabId) {
        setSlideTabs((prev) => ({ ...prev, [clamped]: tabId }));
      }
      setActiveSlide(clamped);
      setShowOverview(false);
      if (typeof window !== 'undefined') {
        const nextHash = `#slide-${clamped + 1}`;
        if (window.location.hash !== nextHash) {
          window.history.replaceState(null, '', nextHash);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [totalSlides]
  );

  const nextSlide = useCallback(() => {
    if (activeSlide < totalSlides - 1) {
      goToSlide(activeSlide + 1);
    }
  }, [activeSlide, totalSlides, goToSlide]);

  const prevSlide = useCallback(() => {
    if (activeSlide > 0) {
      goToSlide(activeSlide - 1);
    }
  }, [activeSlide, goToSlide]);

  const toggleFullscreen = useCallback(async () => {
    if (typeof document === 'undefined') return;
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be restricted inside embedded iframes
    }
  }, []);

  const handlePrintPdf = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setActiveSlide(getInitialSlideIndex());
      setShowOverview(false);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Keyboard shortcuts for presentation navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'ArrowLeft' || e.key === 'PageDown') {
        e.preventDefault();
        nextSlide();
      } else if (e.key === 'ArrowRight' || e.key === 'PageUp') {
        e.preventDefault();
        prevSlide();
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToSlide(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToSlide(totalSlides - 1);
      } else if ((e.key === 'g' || e.key === 'G') && !e.ctrlKey && !e.metaKey) {
        setShowOverview((o) => !o);
      } else if ((e.key === 'n' || e.key === 'N') && !e.ctrlKey && !e.metaKey) {
        setShowNotes((n) => !n);
      } else if (e.key === 'Escape') {
        setShowOverview(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [nextSlide, prevSlide, goToSlide, totalSlides]);

  const renderSlideVisual = (slideId: number) => {
    const tab = slideTabs[slideId] ?? 'default';

    if (tab === 'tesla3d') return <TeslaArchitecture3D />;
    if (tab === 'fsd3d') return <UrbanFSDScenario />;
    if (tab === 'neural') return <NeuralPipelineSection />;
    if (tab === 'batterySim') return <BatteryThermalSection />;
    if (tab === 'brandMatrix') return <BrandComparisonSection />;

    switch (slideId) {
      case 1:
        return <EvAiSynergyInfographic />;
      case 2:
        return (
          <SensorsAndLevelsSchematic
            onOpenSim3d={() => setActiveTabForSlide(2, 'fsd3d')}
            onOpenRig3d={() => setActiveTabForSlide(2, 'tesla3d')}
          />
        );
      case 3:
        return <BatteryLifespanChart />;
      case 4:
        return <SmartNavigationDisplay />;
      case 5:
        return <PredictiveMaintenanceVisual />;
      case 6:
        return <SmartCabinVoiceVisual />;
      case 7:
        return <DriverMonitoringSchematic />;
      case 8:
        return <V2GBidirectionalDiagram />;
      case 9:
        return <ManufacturingAndAeroVisual />;
      case 10:
        return <SmartIntersectionV2X />;
      case 11:
        return <CaseStudiesShowcase />;
      case 12:
        return <ChallengesGridVisual />;
      case 13:
        return <FutureLevel5Visual />;
      case 14:
        return (
          <ConclusionQASlide
            presenterName={presenterName.replace(/^ارائه‌دهنده:\s*/, '')}
            presenterEmail={presenterEmail}
          />
        );
      default:
        return null;
    }
  };

  // Expand to full 12-column stage when slide is naturally multi-column OR when a 3D/interactive simulator tab is active
  const isFullSpanBody = (slideId: number) =>
    slideId === 11 || slideId === 12 || slideId === 14 || Boolean(activeTabMeta?.fullWidth);

  return (
    <>
      <div className="no-print min-h-screen bg-[#060D18] text-[#F1F5F9] flex flex-col overflow-x-clip" dir="rtl">
        {/* Three-Zone Top Bar Contract */}
        <header className="sticky top-0 z-40 bg-[#060D18]/95 backdrop-blur-md border-b border-cyan-950/70">
          <div className="max-w-[1600px] mx-auto px-3 sm:px-6 h-12 sm:h-14 flex items-center justify-between gap-3 sm:gap-8">
            {/* Zone 1: Single-line Brand Title */}
            <button
              type="button"
              onClick={() => goToSlide(0)}
              className="text-sm sm:text-base font-bold text-white whitespace-nowrap shrink-0 cursor-pointer truncate max-w-[65vw] sm:max-w-none min-h-[44px] flex items-center"
            >
              هوش مصنوعی در خودروهای برقی
            </button>

            {/* Zone 3: Single Primary Action */}
            <div className="shrink-0">
              <button
                type="button"
                onClick={toggleFullscreen}
                className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 min-h-[40px] sm:min-h-[38px] rounded-lg bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-slate-950 text-[11px] sm:text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isFullscreen ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5" />
                    <span className="sm:hidden">خروج</span>
                    <span className="hidden sm:inline">خروج از تمام‌صفحه</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span className="sm:hidden">تمام‌صفحه</span>
                    <span className="hidden sm:inline">نمایش تمام‌صفحه</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Main Presentation Deck Workspace */}
        <div className="flex-1 flex max-w-[1600px] w-full mx-auto">
          {/* Desktop 15-Slide Rail */}
          {showSidebar && !showOverview && (
            <aside
              aria-label="ستون ۱۵ اسلاید ارائه"
              className="hidden lg:flex flex-col w-60 xl:w-64 shrink-0 border-l border-cyan-950/70 bg-[#081120] p-3 gap-2 max-h-[calc(100vh-7.5rem)] sticky top-14"
            >
              <div className="flex items-center justify-between px-1.5 py-1 text-[11px] text-slate-400 font-medium">
                <span>ساختار ارائه</span>
                <span className="tabular-nums text-emerald-400">۱۵ اسلاید</span>
              </div>

              <div className="space-y-1.5 overflow-y-auto app-scrollbar flex-1 pl-1">
                {PRESENTATION_SLIDES.map((s) => {
                  const isActive = s.id === activeSlide;
                  const hasSim = Boolean(SLIDE_SIM_TABS[s.id]);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => goToSlide(s.id)}
                      className={`w-full text-right rounded-xl p-2.5 border transition-colors cursor-pointer group ${
                        isActive
                          ? 'bg-[#0F2138] border-emerald-500/80'
                          : 'bg-[#0A1628] border-slate-800/80 hover:border-cyan-800/70 hover:bg-[#0D1C32]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] mb-1">
                        <span
                          className={`font-mono-tech font-semibold ${
                            isActive ? 'text-emerald-400' : 'text-slate-500 group-hover:text-cyan-300'
                          }`}
                        >
                          {s.numFa}
                        </span>
                        <span className="text-[10px] text-slate-400 truncate">
                          {hasSim ? `${s.section} · شبیه‌ساز` : s.section}
                        </span>
                      </div>
                      <div
                        className={`text-xs font-semibold leading-snug line-clamp-2 ${
                          isActive ? 'text-white' : 'text-slate-300 group-hover:text-white'
                        }`}
                      >
                        {s.shortLabel}
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>
          )}

          {/* Active Slide Stage */}
          <main className="flex-1 min-w-0 p-2.5 sm:p-5 lg:p-6 flex flex-col gap-3 sm:gap-4">
            {showOverview ? (
              /* 15-Slide Overview Grid */
              <section
                key="overview"
                className="slide-enter flex-1 rounded-xl sm:rounded-2xl border border-cyan-950/80 bg-[#081221] p-3.5 sm:p-6 lg:p-7 flex flex-col gap-4 sm:gap-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3.5 sm:pb-4">
                  <div>
                    <div className="text-xs text-emerald-400 font-medium">نمای کلی اسلایدها</div>
                    <h2 className="text-lg sm:text-2xl font-bold text-white mt-1">
                      انتخاب مستقیم از میان ۱۵ اسلاید ارائه
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowOverview(false)}
                    className="px-4 py-2 min-h-[44px] sm:min-h-[40px] rounded-lg bg-[#0F1E33] hover:bg-slate-800 active:scale-[0.98] text-slate-100 border border-cyan-900/60 text-xs font-medium cursor-pointer whitespace-nowrap"
                  >
                    بازگشت به اسلاید فعلی
                  </button>
                </div>

                {/* Quick Simulation Shortcuts Row */}
                <div className="rounded-xl bg-[#0A1628] border border-cyan-900/50 p-3 sm:p-3.5 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5 sm:gap-3">
                  <span className="text-xs text-cyan-300 font-semibold">
                    دسترسی مستقیم به شبیه‌سازهای تعاملی سه‌بعدی و آزمایشگاه‌ها:
                  </span>
                  <div className="flex sm:flex-wrap items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0">
                    <button
                      type="button"
                      onClick={() => goToSlide(1, 'tesla3d')}
                      className="px-3 py-2 min-h-[44px] sm:min-h-0 sm:py-1.5 rounded-lg bg-[#0F1E33] hover:bg-emerald-500 hover:text-slate-950 text-xs text-slate-200 border border-slate-700/70 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      مدل سه‌بعدی تسلا (اسلاید ۲)
                    </button>
                    <button
                      type="button"
                      onClick={() => goToSlide(1, 'neural')}
                      className="px-3 py-2 min-h-[44px] sm:min-h-0 sm:py-1.5 rounded-lg bg-[#0F1E33] hover:bg-emerald-500 hover:text-slate-950 text-xs text-slate-200 border border-slate-700/70 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      شبکه عصبی و HW4 (اسلاید ۲)
                    </button>
                    <button
                      type="button"
                      onClick={() => goToSlide(2, 'fsd3d')}
                      className="px-3 py-2 min-h-[44px] sm:min-h-0 sm:py-1.5 rounded-lg bg-[#0F1E33] hover:bg-emerald-500 hover:text-slate-950 text-xs text-slate-200 border border-slate-700/70 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      شبیه‌ساز شهری FSD (اسلاید ۳)
                    </button>
                    <button
                      type="button"
                      onClick={() => goToSlide(3, 'batterySim')}
                      className="px-3 py-2 min-h-[44px] sm:min-h-0 sm:py-1.5 rounded-lg bg-[#0F1E33] hover:bg-emerald-500 hover:text-slate-950 text-xs text-slate-200 border border-slate-700/70 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      شبیه‌ساز حرارت باتری (اسلاید ۴)
                    </button>
                    <button
                      type="button"
                      onClick={() => goToSlide(11, 'brandMatrix')}
                      className="px-3 py-2 min-h-[44px] sm:min-h-0 sm:py-1.5 rounded-lg bg-[#0F1E33] hover:bg-emerald-500 hover:text-slate-950 text-xs text-slate-200 border border-slate-700/70 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      مقایسه ۶ برند جهانی (اسلاید ۱۲)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-2.5 sm:gap-3.5">
                  {PRESENTATION_SLIDES.map((s) => {
                    const isActive = s.id === activeSlide;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => goToSlide(s.id)}
                        className={`text-right rounded-xl p-3.5 sm:p-4 border transition-colors flex flex-col justify-between gap-2 sm:gap-3 min-h-[104px] sm:min-h-[145px] cursor-pointer active:scale-[0.99] ${
                          isActive
                            ? 'bg-[#0F2138] border-emerald-500'
                            : 'bg-[#0A1628] border-slate-800/80 hover:border-cyan-700/70'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-mono-tech font-bold text-emerald-400">
                              اسلاید {s.numFa}
                            </span>
                            <span className="text-slate-400 truncate">{s.section}</span>
                          </div>
                          <h3 className="text-sm font-bold text-white leading-snug">
                            {s.shortLabel}
                          </h3>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">
                          {s.subtitle}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>
            ) : (
              /* Single Slide Frame */
              <section
                key={activeSlide}
                aria-label={`اسلاید ${currentSlide.numFa}: ${currentSlide.shortLabel}`}
                className="slide-enter flex-1 rounded-xl sm:rounded-2xl border border-cyan-950/80 bg-[#081221] p-3.5 sm:p-6 lg:p-7 flex flex-col justify-between gap-4 sm:gap-5"
              >
                {/* SLIDE 1: Hero Title Slide */}
                {activeSlide === 0 ? (
                  <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center py-2">
                    <div className="lg:col-span-5 flex flex-col justify-between gap-6">
                      <div className="space-y-4">
                        <div className="text-xs text-emerald-400 font-medium">
                          اسلاید ۰۱ از ۱۵ · {currentSlide.section}
                        </div>
                        <h1 className="text-2xl sm:text-4xl lg:text-[2.5rem] font-extrabold text-white leading-tight">
                          {currentSlide.title}
                        </h1>
                        <p className="text-sm sm:text-base text-cyan-200/90 leading-relaxed">
                          {currentSlide.subtitle}
                        </p>
                      </div>

                      <div className="space-y-2.5 pt-4 border-t border-slate-800/80">
                        {currentSlide.bullets.map((b) => (
                          <div key={b} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0" />
                            <span>{b}</span>
                          </div>
                        ))}
                      </div>

                      <div className="pt-4 border-t border-slate-800/80 text-xs sm:text-sm text-slate-200 space-y-2.5 leading-relaxed">
                        <div className="font-semibold text-emerald-400">
                          دانشگاه ملی مهارت شهید بابایی
                        </div>
                        <div>
                          <div className="text-cyan-300 font-medium mb-1">ارائه‌دهنده :</div>
                          <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-x-4 gap-y-1.5 text-slate-100">
                            <span>کیارش عبدالهی</span>
                            <span>محمد زندگنه زاده</span>
                            <span>محمد مهدی بهروز بیاتی</span>
                            <span>رضا خادمی</span>
                          </div>
                        </div>
                        <div className="pt-1 text-slate-300">
                          استاد : <span className="text-white font-medium">حسام صالحی فر</span>
                        </div>
                      </div>
                    </div>

                    <div className="lg:col-span-7">
                      <div className="rounded-xl sm:rounded-2xl overflow-hidden border border-cyan-900/60 bg-[#060E1A] aspect-[16/9] relative">
                        <ResilientSlideImage
                          src={PRESENTATION_IMAGES.heroCharging}
                          alt="خودروی برقی مدرن در حال شارژ با خطوط نوری هوش مصنوعی"
                          fallbackTitle="هوش مصنوعی در خودروهای برقی"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#060D18]/70 via-transparent to-transparent" />
                      </div>
                    </div>
                  </div>
                ) : (
                  /* SLIDES 2..15: Standard Editorial Presentation Layout */
                  <>
                    {/* Crisp Slide Header + Interactive Simulation Mode Switcher (when available) */}
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 pb-3.5 sm:pb-4 border-b border-slate-800/80">
                      <div className="space-y-1 max-w-4xl">
                        <div className="text-xs text-emerald-400 font-medium">
                          اسلاید {currentSlide.numFa} از ۱۵ · {currentSlide.section}
                        </div>
                        <h2 className="text-lg sm:text-2xl lg:text-3xl font-bold text-white leading-snug">
                          {currentSlide.title}
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                          {currentSlide.subtitle}
                        </p>
                      </div>

                      {currentTabOptions ? (
                        <div className="w-full lg:w-auto flex items-center gap-1 bg-[#060E1A] border border-cyan-900/60 rounded-xl p-1 overflow-x-auto no-scrollbar shrink-0">
                          {currentTabOptions.map((tab) => {
                            const selected = activeTabId === tab.id;
                            return (
                              <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTabForSlide(activeSlide, tab.id)}
                                className={`px-3 py-2 sm:py-1.5 min-h-[44px] sm:min-h-[36px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                  selected
                                    ? 'bg-emerald-500 text-slate-950 font-semibold'
                                    : 'text-slate-300 hover:text-white hover:bg-[#0F1E33]'
                                }`}
                              >
                                {tab.label}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="text-xs font-mono-tech text-cyan-400/80 shrink-0 tabular-nums hidden sm:block">
                          {currentSlide.numFa} / ۱۵
                        </div>
                      )}
                    </div>

                    {/* Slide Body: Full-Width Stage (for Simulators / Multi-Column) vs Concise Split */}
                    {isFullSpanBody(activeSlide) ? (
                      <div className="flex-1 flex flex-col justify-between gap-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          {currentSlide.bullets.map((bullet, i) => (
                            <div
                              key={bullet}
                              className="rounded-xl bg-[#0A1628] border border-slate-800/80 px-4 py-3 text-xs sm:text-sm text-slate-200 leading-relaxed"
                            >
                              <span className="text-emerald-400 font-mono-tech font-bold ml-2">
                                ۰{i + 1}.
                              </span>
                              {bullet}
                            </div>
                          ))}
                        </div>
                        <div className="flex-1">{renderSlideVisual(activeSlide)}</div>
                      </div>
                    ) : (
                      <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
                        {/* Concise Presentation Text Column (3-4 short lines max) */}
                        <div className="xl:col-span-4 rounded-2xl border border-cyan-900/50 bg-[#0A1628] p-5 flex flex-col justify-between gap-5">
                          <div className="space-y-4">
                            <div className="text-xs text-cyan-400 font-semibold">
                              نکات کلیدی اسلاید
                            </div>
                            <ul className="space-y-3.5">
                              {currentSlide.bullets.map((bullet, idx) => (
                                <li
                                  key={bullet}
                                  className="flex items-start gap-3 text-sm text-slate-100 leading-relaxed"
                                >
                                  <span className="font-mono-tech text-xs font-bold text-emerald-400 mt-1 shrink-0">
                                    ۰{idx + 1}
                                  </span>
                                  <span>{bullet}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="rounded-xl bg-[#060E1A] border border-emerald-500/30 p-4 space-y-1">
                            <div className="text-[11px] text-emerald-400 font-semibold">
                              جمع‌بندی این بخش
                            </div>
                            <p className="text-xs sm:text-sm text-white font-medium leading-relaxed">
                              {currentSlide.keyTakeaway}
                            </p>
                          </div>
                        </div>

                        {/* Interactive Diagram / Chart / Photography Stage */}
                        <div className="xl:col-span-8 min-w-0">
                          {renderSlideVisual(activeSlide)}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </section>
            )}

            {/* Toggleable Complete Presenter Speaker Notes Drawer (All 15 Slides + Active Simulator Sections) */}
            {showNotes && !showOverview && (
              <aside
                aria-label="یادداشت‌های ارائه‌دهنده"
                className="slide-enter rounded-xl sm:rounded-2xl border border-emerald-800/50 bg-[#091827] p-3.5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 border-b border-slate-800/80 pb-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-emerald-400 font-semibold">
                      یادداشت ارائه‌دهنده · اسلاید {currentSlide.numFa} ({currentSlide.shortLabel})
                    </span>
                    {noteScope === 'auto' && activeSimNoteEntry && (
                      <>
                        <span className="text-slate-500" aria-hidden="true">·</span>
                        <span className="text-cyan-300 font-medium">{activeSimNoteEntry.label}</span>
                      </>
                    )}
                    <span className="text-slate-500" aria-hidden="true">·</span>
                    <span className="text-slate-300 tabular-nums">زمان پیشنهادی: {activeNotes.duration}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
                    {activeSimNoteEntry && (
                      <div className="flex items-center gap-1 bg-[#060E1A] border border-slate-800 rounded-lg p-0.5">
                        <button
                          type="button"
                          onClick={() => setNoteScope('auto')}
                          className={`px-2.5 py-2 sm:py-1 min-h-[40px] sm:min-h-0 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                            noteScope === 'auto'
                              ? 'bg-emerald-500 text-slate-950 font-semibold'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          یادداشت شبیه‌ساز
                        </button>
                        <button
                          type="button"
                          onClick={() => setNoteScope('slide')}
                          className={`px-2.5 py-2 sm:py-1 min-h-[40px] sm:min-h-0 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                            noteScope === 'slide'
                              ? 'bg-emerald-500 text-slate-950 font-semibold'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          یادداشت اسلاید
                        </button>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowNotes(false)}
                      className="px-3 py-2 sm:py-1 min-h-[40px] sm:min-h-0 rounded-lg bg-[#0A1628] border border-slate-800 text-xs text-slate-300 hover:text-white shrink-0 cursor-pointer"
                    >
                      بستن یادداشت
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  <div className="lg:col-span-7 space-y-2">
                    <div className="text-[11px] text-cyan-400 font-semibold">متن کامل گفتار هنگام ارائه</div>
                    <p className="text-xs sm:text-sm text-slate-100 leading-relaxed">
                      {activeNotes.speechScript}
                    </p>
                  </div>

                  <div className="lg:col-span-5 rounded-xl bg-[#060E1A] border border-slate-800/90 p-3.5 space-y-2.5">
                    <div className="text-[11px] text-emerald-400 font-semibold">
                      نکات تکمیلی و راهنمای نمایش
                    </div>
                    <ul className="space-y-1.5">
                      {activeNotes.talkingPoints.map((pt, i) => (
                        <li key={pt} className="flex items-start gap-2 text-xs text-slate-300 leading-relaxed">
                          <span className="font-mono-tech text-emerald-400 font-bold shrink-0">
                            ۰{i + 1}.
                          </span>
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="pt-2 border-t border-slate-800/80 text-[11px] text-cyan-300 leading-relaxed">
                      <span className="text-slate-400">گذار به بخش بعد: </span>
                      {activeNotes.transitionCue}
                    </div>
                  </div>
                </div>

                {activeNotes.glossary.length > 0 && (
                  <div className="pt-3 border-t border-slate-800/80 space-y-2.5">
                    <div className="text-[11px] text-cyan-400 font-semibold">
                      واژه‌نامه و اصطلاحات تخصصی این بخش
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {activeNotes.glossary.map((item) => (
                        <div
                          key={item.term}
                          className="rounded-xl bg-[#060E1A] border border-slate-800/90 p-3 space-y-1"
                        >
                          <div
                            dir="ltr"
                            className="font-mono-tech text-xs font-semibold text-cyan-300 text-right"
                          >
                            {item.term}
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {item.meaning}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </aside>
            )}
          </main>
        </div>

        {/* Bottom Presentation Control Bar */}
        <footer className="sticky bottom-0 z-30 bg-[#060D18]/95 backdrop-blur-md border-t border-cyan-950/70 pb-safe">
          {/* Slide Progress Bar */}
          <div className="h-[2px] w-full bg-slate-800/80 overflow-hidden">
            <div
              className="h-full bg-emerald-400 origin-right transition-transform duration-200 ease-out"
              style={{ transform: `scaleX(${(activeSlide + 1) / totalSlides})` }}
            />
          </div>

          <div className="max-w-[1600px] mx-auto px-2.5 sm:px-6 py-1.5 sm:py-2 flex items-center justify-between gap-1.5 sm:gap-3">
            {/* Previous Slide */}
            <button
              type="button"
              onClick={prevSlide}
              disabled={activeSlide === 0}
              className="inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-2 min-h-[44px] sm:min-h-[40px] rounded-lg bg-[#0F1E33] hover:bg-slate-800 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none text-slate-200 border border-slate-700/70 text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
              <span className="sm:hidden">قبلی</span>
              <span className="hidden sm:inline">اسلاید قبلی</span>
            </button>

            {/* Center Deck Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => setShowSidebar((s) => !s)}
                title="نمایش یا مخفی کردن ستون اسلایدها"
                className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-2 min-h-[40px] rounded-lg bg-[#0A1628] hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {showSidebar ? (
                  <PanelRightClose className="w-3.5 h-3.5 text-cyan-400" />
                ) : (
                  <PanelRightOpen className="w-3.5 h-3.5 text-cyan-400" />
                )}
                <span>فهرست</span>
              </button>

              <button
                type="button"
                onClick={() => setShowNotes((n) => !n)}
                aria-label="یادداشت ارائه"
                title="یادداشت‌های ارائه‌دهنده (کلید N)"
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-0 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showNotes
                    ? 'bg-emerald-500 text-slate-950 border-emerald-500 font-semibold'
                    : 'bg-[#0A1628] hover:bg-slate-800 text-slate-300 border-slate-800'
                }`}
              >
                <FileText className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                <span className="hidden sm:inline">یادداشت ارائه</span>
              </button>

              <button
                type="button"
                onClick={() => setShowOverview((o) => !o)}
                aria-label="نمای کلی و شبیه‌سازها"
                title="نمای کلی ۱۵ اسلاید و شبیه‌سازها (کلید G)"
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 min-h-[44px] sm:min-h-[40px] rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showOverview
                    ? 'bg-cyan-400 text-slate-950 border-cyan-400 font-semibold'
                    : 'bg-[#0A1628] hover:bg-slate-800 text-slate-300 border-slate-800'
                }`}
              >
                <LayoutGrid className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                <span className="hidden sm:inline">نمای کلی و شبیه‌سازها</span>
                <span className="tabular-nums text-[11px]">{currentSlide.numFa}/۱۵</span>
              </button>

              <button
                type="button"
                onClick={handlePrintPdf}
                aria-label="خروجی PDF"
                title="چاپ یا ذخیره خروجی PDF تمام ۱۵ اسلاید"
                className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-0 rounded-lg bg-[#0A1628] hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Printer className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-emerald-400" />
                <span className="hidden md:inline">خروجی PDF</span>
              </button>
            </div>

            {/* Next Slide / Restart */}
            {activeSlide < totalSlides - 1 ? (
              <button
                type="button"
                onClick={nextSlide}
                className="inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-2 min-h-[44px] sm:min-h-[40px] rounded-lg bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-slate-950 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="sm:hidden">بعدی</span>
                <span className="hidden sm:inline">اسلاید بعدی</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => goToSlide(0)}
                className="inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-2 min-h-[44px] sm:min-h-[40px] rounded-lg bg-cyan-400 hover:bg-cyan-300 active:scale-[0.98] text-slate-950 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="sm:hidden">اسلاید ۱</span>
                <span className="hidden sm:inline">بازگشت به اسلاید ۱</span>
              </button>
            )}
          </div>
        </footer>
      </div>

      {/* Dedicated Print / PDF Export Layout for all 15 Slides */}
      <div className="hidden print-deck bg-[#060D18] text-white" dir="rtl">
        {PRESENTATION_SLIDES.map((s) => (
          <section
            key={s.id}
            className="print-slide p-8 bg-[#081221] border border-cyan-900/60 rounded-2xl flex flex-col justify-between gap-6 mb-6"
          >
            <div className="flex items-end justify-between border-b border-slate-800 pb-4">
              <div>
                <div className="text-xs text-emerald-400 font-semibold">
                  اسلاید {s.numFa} از ۱۵ · {s.section}
                </div>
                <h2 className="text-2xl font-bold text-white mt-1">{s.title}</h2>
                <p className="text-sm text-slate-300 mt-1">{s.subtitle}</p>
              </div>
              <span className="font-mono-tech text-xs text-cyan-400">{s.numFa} / ۱۵</span>
            </div>

            <div className="space-y-3 my-auto">
              {s.bullets.map((b, idx) => (
                <div key={b} className="rounded-xl bg-[#0A1628] border border-slate-800 p-4 text-sm text-slate-100">
                  <span className="font-mono-tech text-emerald-400 font-bold ml-2">۰{idx + 1}.</span>
                  {b}
                </div>
              ))}
              {showNotes && (
                <div className="rounded-xl bg-[#060E1A] border border-emerald-800/50 p-4 text-xs text-slate-200 leading-relaxed space-y-2">
                  <div className="text-emerald-400 font-semibold">
                    یادداشت ارائه‌دهنده ({s.speakerNotes.duration})
                  </div>
                  <p>{s.speakerNotes.speechScript}</p>
                  {s.speakerNotes.glossary.length > 0 && (
                    <div className="pt-2 border-t border-slate-800/80 space-y-1">
                      <div className="text-cyan-400 font-semibold">اصطلاحات تخصصی:</div>
                      <ul className="space-y-1">
                        {s.speakerNotes.glossary.map((g) => (
                          <li key={g.term} className="text-slate-300">
                            <span dir="ltr" className="font-mono-tech text-cyan-300 font-semibold">
                              {g.term}
                            </span>
                            <span>: {g.meaning}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-800 text-xs text-slate-300">
              <span>{s.keyTakeaway}</span>
              <span>
                {s.id === 0 ? 'دانشگاه ملی مهارت شهید بابایی · استاد: حسام صالحی فر' : 'هوش مصنوعی در خودروهای برقی'}
              </span>
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
