export interface EngineeringPrinciple {
  id: string;
  title: string;
  summary: string;
  engineeringNote: string;
  metrics: { label: string; value: string }[];
}

export interface TeslaSubSystem {
  id: 'vision' | 'hw4' | 'battery' | 'interior' | 'exploded';
  title: string;
  subtitle: string;
  description: string;
  specs: { label: string; value: string }[];
}

export interface EvBrandProfile {
  id: string;
  brand: string;
  model: string;
  systemName: string;
  origin: string;
  category: 'vision' | 'fusion' | 'china_ev';
  sensors: string;
  computeHardware: string;
  computeTops: string;
  autonomyLevel: string;
  batteryAi: string;
  architectureSummary: string;
  strengths: string[];
  limitations: string[];
}

export interface UrbanStage {
  step: number;
  title: string;
  englishTitle: string;
  latencyMs: string;
  algorithmName: string;
  summary: string;
  blindSpotRole: string;
  mathDetail: string;
  visualFlags: {
    showCameras: boolean;
    showVoxels: boolean;
    showBlindSpot: boolean;
    showDetections: boolean;
    showTrajectories: boolean;
    showPlanner: boolean;
  };
}

export interface UrbanScenarioPreset {
  id: 'pedestrian_occlusion' | 'unprotected_left' | 'cyclist_nudge' | 'night_rain';
  title: string;
  shortTitle: string;
  difficulty: string;
  environment: string;
  description: string;
  blindSpotSummary: string;
  candidatePathsSummary: string;
  initialSpeedKmh: number;
  minTtcSec: number;
  maxDecelMs2: number;
  decisionOutcome: string;
  isNight?: boolean;
}

import teslaHeroImg from '../assets/images/tesla_ai_hero_showroom_1796501655339.jpg';
import hw4ChipImg from '../assets/images/tesla_hw4_chip_blueprint_1796501654529.jpg';
import batteryCutawayImg from '../assets/images/ev_battery_thermal_ai_1796501655422.jpg';

export const GENERATED_IMAGES = {
  teslaHero: teslaHeroImg,
  hw4Chip: hw4ChipImg,
  batteryCutaway: batteryCutawayImg,
};

export const ENGINEERING_PRINCIPLES: EngineeringPrinciple[] = [
  {
    id: 'principle-vision',
    title: '۱. فلسفه بینایی خالص (Tesla Vision) و حذف حسگرهای متناقض',
    summary:
      'زیرساخت جاده‌ها و علائم رانندگی جهان برای درک نوری طراحی شده است. اتکا به دوربین‌های همگام‌سازی‌شده نوری به جای ترکیب پرهزینه دوربین و لیدار، ضمن حذف تضاد داده‌ای میان حسگرها در لحظات بحرانی، سیستم را به مقیاس‌پذیری بالا در تمام مسیرها می‌رساند.',
    engineeringNote:
      'در معماری Tesla Vision، هشت دوربین پیرامونی ۳۶۰ درجه با نرخ ۳۶ فریم بر ثانیه مستقیماً به فضای حجمی سه‌بعدی (Occupancy Network) نگاشت می‌شوند تا عمق، سرعت و هندسه موانع بدون وابستگی به نقشه‌های HD استخراج شود.',
    metrics: [
      { label: 'دوربین‌های فعال', value: '۸ دوربین ۵ مگاپیکسلی' },
      { label: 'پوشش محیطی', value: '۳۶۰ درجه تا ۲۵۰ متر' },
      { label: 'وابستگی به نقشه HD', value: '۰٪ (پردازش در لحظه)' },
    ],
  },
  {
    id: 'principle-end2end',
    title: '۲. گذار از کدهای قانون‌محور C++ به شبکه عصبی سرتاسری',
    summary:
      'در نسل‌های اولیه خودروهای خودران، مهندسان مجبور بودند برای هر تقاطع و موقعیت شهری صدها هزار خط قانون دستی بنویسند. در معماری جدید End-to-End، یک شبکه عصبی یکپارچه مستقیماً ویدیوی خام دوربین‌ها را به فرمان، گاز و ترمز تبدیل می‌کند.',
    engineeringNote:
      'مدل‌های سرتاسری (FSD v12/v13) با آموزش روی ده‌ها میلیون کلیپ رانندگی واقعی در کلاسترهای پردازشی پرقدرت، رفتار طبیعی و انسانی را در مواجهه با سناریوهای نادر و غیرمنتظره شهری یاد می‌گیرند.',
    metrics: [
      { label: 'ساختار تصمیم‌گیری', value: 'مستقیم از فوتون به کنترل' },
      { label: 'کدهای دستی C++', value: 'کاهش ۹۹ درصدی' },
      { label: 'سخت‌افزار استنتاج', value: 'Dual-SoC HW4' },
    ],
  },
  {
    id: 'principle-energy',
    title: '۳. هوش مصنوعی مدیریت حرارت باتری و ترمز احیاکننده',
    summary:
      'بهره‌وری خودروی برقی تنها به شیمی سلول‌ها محدود نیست، بلکه به مدیریت هوشمند انتقال گرما وابسته است. سامانه Octovalve با اتصال به داده‌های مسیر، دمای پک باتری را پیش از رسیدن به ایستگاه شارژ یا شیب‌های تند در محدوده بهینه نگه می‌دارد.',
    engineeringNote:
      'الگوریتم‌های BMS مبتنی بر یادگیری ماشین، دمای هر ماژول، مقاومت داخلی و شیب جاده را همزمان تحلیل می‌کنند تا حداکثر انرژی جنبشی از طریق ترمز احیاکننده به باتری بازگردانده شود.',
    metrics: [
      { label: 'بهینه‌سازی پیمایش', value: 'تا ۲۸٪ بازده بیشتر' },
      { label: 'مدار حرارتی', value: 'سوپاپ ۸ مسیره هوشمند' },
      { label: 'دقت تخمین شارژ (SOC)', value: 'خطای زیر ۱.۲٪' },
    ],
  },
  {
    id: 'principle-urban',
    title: '۴. پیش‌بینی رفتار انسان‌ها و مدیریت نقاط کور شهری',
    summary:
      'رانندگی در بزرگراه ساختار ساده‌ای دارد؛ آزمون اصلی هوش مصنوعی، خیابان‌های شلوغ شهری است. خروج ناگهانی عابر از پشت خودروهای پارک‌شده یا گردش‌های بدون راهنما نیازمند شبیه‌سازی همزمان چندین سناریوی آینده در کسری از ثانیه است.',
    engineeringNote:
      'ترانسفورمرهای فضایی-زمانی در پشته خودران تسلا، حتی برای فضاهای پنهان‌شده در پشت موانع ثابت، احتمال حضور عامل متحرک را مدل‌سازی کرده و سرعت خودرو را پیشگیرانه تعدیل می‌کنند.',
    metrics: [
      { label: 'افق پیش‌بینی مسیر', value: '۳.۵ ثانیه آینده' },
      { label: 'تاخیر واکنش سیستم', value: 'کمتر از ۲۸ میلی‌ثانیه' },
      { label: 'نرخ حلقه کنترل', value: '۱۰۰ هرتز' },
    ],
  },
];

export const TESLA_SUBSYSTEMS: TeslaSubSystem[] = [
  {
    id: 'vision',
    title: 'بینایی ۳۶۰ درجه (Tesla Vision)',
    subtitle: '۸ دوربین نوری بدون رادار و لیدار',
    description:
      'تبدیل همزمان تصاویر خام ۸ دوربین به فضای حجمی سه‌بعدی (Occupancy Network) برای تشخیص خطوط، علائم، عابران و موانع حتی در نقاط کور.',
    specs: [
      { label: 'تعداد دوربین', value: '۸ لنز (جلو، ستون، بغل، عقب)' },
      { label: 'برد دید مستقیم', value: '۲۵۰ متر' },
      { label: 'نرخ پردازش', value: '۳۶ فریم/ثانیه' },
    ],
  },
  {
    id: 'hw4',
    title: 'کامپیوتر استنتاج HW4 و کلاستر Dojo',
    subtitle: 'مغز سیلیکونی دوگانه با افزونگی کامل ایمنی',
    description:
      'تراشه اختصاصی ۴ نانومتری تسلا با دو پردازنده کاملاً مستقل (Dual-SoC) که هر تصمیم فرمان و ترمز را به صورت موازی تایید می‌کنند.',
    specs: [
      { label: 'قدرت پردازش', value: '~۳۰۰ تا ۵۰۰ TOPS' },
      { label: 'حافظه پهنای باند', value: 'GDDR6 پرسرعت ۱۶ گیگابایت' },
      { label: 'ساختار ایمنی', value: 'Lockstep دوگانه' },
    ],
  },
  {
    id: 'battery',
    title: 'مدیریت باتری ۴۶۸۰ و پمپ حرارتی AI',
    subtitle: 'کنترل پیش‌بینانه دما، شارژ و ترمز احیاکننده',
    description:
      'مدل‌های حرارتی یادگیرنده که با اتصال به ناوبری، گرمای موتورهای برقی را برای گرم‌کردن باتری یا کابین بازیافت می‌کنند.',
    specs: [
      { label: 'ولتاژ پک ساختاری', value: '۴۰۰ ولت (سایبرتراک ۸۰۰ ولت)' },
      { label: 'مدیریت گرما', value: 'Octovalve هوشمند' },
      { label: 'عمر بهینه سلول', value: 'کاهش تخریب در شارژ سریع' },
    ],
  },
  {
    id: 'interior',
    title: 'کابین هوشمند و نمایشگر مرکزی ۱۷ اینچی',
    subtitle: 'بازطراحی آکوستیک با سیستم پایش هوشمند سرنشین',
    description:
      'کابین مینیمال تسلا با نمایشگر لمسی ۱۷ اینچی متصل به HW4 برای رندر بلادرنگ مسیر FSD، دوربین مادون‌قرمز پایش توجه راننده، نورپردازی محیطی پویا و نمایشگر اختصاصی سرنشینان عقب.',
    specs: [
      { label: 'نمایشگر اصلی', value: '۱۷ اینچ با رندر ۳D لحظه‌ای' },
      { label: 'سنسور پایش راننده', value: 'دوربین IR بالای آینه' },
      { label: 'سیستم صوتی و عایق', value: 'شیشه آکوستیک دولایه' },
    ],
  },
  {
    id: 'exploded',
    title: 'نمای منفجرشده یکپارچگی هوشمند',
    subtitle: 'ارتباط لایه شاسی، باتری، موتور و شبکه عصبی',
    description:
      'در خودروهای مدرن تسلا، باتری بخشی از ساختار اصلی شاسی (Structural Pack) است و مرکز ثقل را پایین می‌آورد تا کنترل دینامیکی هوش مصنوعی دقیق‌تر عمل کند.',
    specs: [
      { label: 'توزیع وزن', value: '۴۸٪ جلو / ۵۲٪ عقب' },
      { label: 'کنترل گشتاور', value: '۱۰ میلی‌ثانیه روی هر محور' },
      { label: 'بروزرسانی OTA', value: 'کل زیرساخت نرم‌افزاری' },
    ],
  },
];

export const EV_BRANDS: EvBrandProfile[] = [
  {
    id: 'tesla',
    brand: 'تسلا (Tesla)',
    model: 'Model S / Model 3 / Cybercab',
    systemName: 'FSD (Supervised) v13',
    origin: 'آمریکا',
    category: 'vision',
    sensors: '۸ دوربین نوری ۵MP (حذف رادار و سنسور اولتراسونیک)',
    computeHardware: 'Tesla AI4 (HW4) Dual-SoC + Dojo',
    computeTops: '۴۰۰+ TOPS',
    autonomyLevel: 'سطح ۲ پیشرفته (شهری و بزرگراهی سرتاسری)',
    batteryAi: 'تخمین SOH در لحظه + پیش‌تنظیم حرارتی Octovalve با مسیر ناوبری',
    architectureSummary:
      'شبکه عصبی End-to-End بدون نقشه‌های HD؛ تبدیل مستقیم ویدیوی دوربین به بردار فرمان و شتاب با تکیه بر داده‌های ناوگان میلیونی.',
    strengths: [
      'مقیاس‌پذیری در تمام شهرها بدون نیاز به نقشه‌برداری قبلی',
      'هزینه سخت‌افزار حسگر بسیار پایین در مقایسه با لیدار',
      'ادغام عمیق بین پیش‌بینی مسیر و مدیریت حرارتی باتری',
    ],
    limitations: [
      'نیاز به نظارت راننده در نسخه فعلی (Supervised)',
      'حساسیت بالاتر لنزها به آلودگی یا تابش مستقیم شدید نسبت به لیدار',
    ],
  },
  {
    id: 'waymo',
    brand: 'ویمو (Waymo / Jaguar I-PACE)',
    model: 'Waymo Driver Gen 6',
    systemName: 'Waymo Driver',
    origin: 'آمریکا (آلفابت)',
    category: 'fusion',
    sensors: '۱۳ دوربین + ۴ لیدار ۳۶۰ درجه + ۶ رادار + آرایه صوتی خارجی',
    computeHardware: 'معماری سرورداخل‌خودرویی اختصاصی Google TPU',
    computeTops: 'نامشخص (کلاس دیتاسنتری)',
    autonomyLevel: 'سطح ۴ کامل (رباتاکسی بدون راننده تجاری)',
    batteryAi: 'مدیریت چرخه شارژ ناوگان رباتاکسی با زمان‌بندی بهینه استراحت سلول',
    architectureSummary:
      'ترکیب چندحسگری (Sensor Fusion) با نقشه‌های سه‌بعدی بسیار دقیق سانتی‌متری و مدل‌های بنیادین رانندگی برای تضمین ایمنی در مناطق جغرافیایی مشخص.',
    strengths: [
      'درک دقیق عمق در تاریکی مطلق و مه به کمک لیدار',
      'تجربه عملیاتی سطح ۴ واقعی در سانفرانسیسکو، فینیکس و لس‌آنجلس',
    ],
    limitations: [
      'هزینه بسیار سنگین حسگرها و نیاز به نقشه‌برداری دقیق هر شهر جدید',
      'مصرف برق بیشتر تجهیزات پردازشی روی پیمایش باتری',
    ],
  },
  {
    id: 'mercedes',
    brand: 'مرسدس بنز (Mercedes-Benz)',
    model: 'EQS / S-Class EV',
    systemName: 'Drive Pilot L3',
    origin: 'آلمان',
    category: 'fusion',
    sensors: 'دوربین استریو، لیدار Valeo، رادارهای برد بلند/کوتاه، سنسور رطوبت جاده و میکروفون آژیر',
    computeHardware: 'NVIDIA Drive Orin + سیستم افزونگی ترمز و فرمان',
    computeTops: '۲۵۴ TOPS',
    autonomyLevel: 'سطح ۳ قانونی تاییدشده (تا ۹۵ کیلومتر بر ساعت در بزرگراه)',
    batteryAi: 'Electric Intelligence برای مسیریابی با لحاظ توپوگرافی و ترافیک',
    architectureSummary:
      'رویکرد محافظه‌کارانه مهندسی آلمان با افزونگی سخت‌افزاری دوگانه و پذیرش کامل مسئولیت حقوقی تصادف در حالت فعال بودن سطح ۳.',
    strengths: [
      'مجوز رسمی سطح ۳ در آلمان و کالیفرنیا (امکان برداشتن چشم از جاده)',
      'تشخیص آژیر خودروهای امدادی و خیسی سطح آسفالت با سنسورهای اختصاصی',
    ],
    limitations: [
      'محدود به بزرگراه‌های تاییدشده و شرایط جوی مناسب (عدم پشتیبانی درون‌شهری کامل)',
    ],
  },
  {
    id: 'byd',
    brand: 'بی‌وای‌دی (BYD)',
    model: 'Yangwang U7 / Han EV',
    systemName: "God's Eye (DiPilot 600)",
    origin: 'چین',
    category: 'china_ev',
    sensors: '۱۲ دوربین + ۵ رادار موج میلی‌متری + ۳ لیدار (در مدل‌های پرچمدار)',
    computeHardware: 'Dual NVIDIA Orin-X + معماری Xuanji AI',
    computeTops: '۵۰۸ TOPS',
    autonomyLevel: 'سطح ۲+ شهری (NOA بدون نقشه در چین)',
    batteryAi: 'الگوریتم نظارت حرارتی پک تیغه‌ای Blade LFP و تعادل‌سازی سلول‌ها در دمای زیر صفر',
    architectureSummary:
      'معماری Xuanji که کنترل شاسی فعال (DiSus)، باتری Blade، موتورهای چهارگانه و رانندگی هوشمند شهری را در یک شبکه یکپارچه ترکیب می‌کند.',
    strengths: [
      'همکاری هوشمند بین دوربین‌ها و تعلیق فعال برای خنثی‌سازی دست‌اندازها',
      'ایمنی حرارتی فوق‌العاده باتری LFP با مدیریت هوشمند BMS',
    ],
    limitations: [
      'تمرکز اصلی داده‌های آموزشی شهری بر ترافیک پیچیده شهرهای چین',
    ],
  },
  {
    id: 'nio',
    brand: 'نیو (NIO)',
    model: 'ET7 / ET9',
    systemName: 'NIO Autonomous Driving (NAD)',
    origin: 'چین',
    category: 'china_ev',
    sensors: '۱۱ دوربین ۸ مگاپیکسلی + ۱ لیدار دوربرد ۱۵۵۰ نانومتری روی سقف + ۵ رادار',
    computeHardware: 'Adam Supercomputing (۴ عدد Orin-X) یا تراشه اختصاصی Shenji NX9031',
    computeTops: '۱۰۱۶ TOPS',
    autonomyLevel: 'سطح ۲+ شهری تا تعویض خودکار باتری در ایستگاه‌ها',
    batteryAi: 'هوش مصنوعی چرخه عمر و پیش‌بینی سلامت باتری در شبکه Swap Station',
    architectureSummary:
      'یکی از قدرتمندترین کامپیوترهای پردازشی خودرویی جهان (بیش از ۱۰۰۰ TOPS) با مدل جهانی رانندگی NWM و پارک خودکار برای تعویض باتری در ۳ دقیقه.',
    strengths: [
      'توان محاسباتی خام بسیار بالا برای پردازش دوربین‌های ۸ مگاپیکسلی',
      'ادغام هوش مصنوعی خودرو با ربات‌های ایستگاه تعویض باتری',
    ],
    limitations: [
      'وابستگی به زیرساخت اختصاصی ایستگاه‌های تعویض باتری برای تجربه کامل',
    ],
  },
  {
    id: 'rivian_lucid',
    brand: 'لوسید و ریویان (Lucid / Rivian)',
    model: 'Lucid Air / Rivian R1S Gen 2',
    systemName: 'DreamDrive Pro / Rivian Autonomy',
    origin: 'آمریکا',
    category: 'fusion',
    sensors: 'تا ۳۲ حسگر شامل لیدار حالت جامد جلو، دوربین‌های ۵۵ مگاپیکسلی (Rivian) و رادار تصویربرداری',
    computeHardware: 'Dual NVIDIA Orin (Rivian Gen 2: 250 TOPS)',
    computeTops: '۲۵۰ TOPS',
    autonomyLevel: 'سطح ۲+ بزرگراهی و شهری در حال توسعه',
    batteryAi: 'معماری ۹۰۰ ولتی لوسید با الگوریتم کاهش تلفات اینورتر کاربید سیلیسیم',
    architectureSummary:
      'بهره‌برداری حداکثری از بهره‌وری پیشرانه برقی در لوسید و معماری حسگرهای با وضوح بسیار بالا و شبکه‌های عصبی اختصاصی در نسل دوم ریویان.',
    strengths: [
      'بالاترین راندمان تبدیل انرژی برق به حرکت (تا ۷.۴ کیلومتر بر کیلووات‌ساعت در لوسید)',
      'تنوع بالای حسگرها در نقاط حساس زاویه جلو',
    ],
    limitations: [
      'ناوگان داده جاده‌ای کوچک‌تر نسبت به تسلا برای یادگیری گوشه‌های نادر شهری',
    ],
  },
];

export const URBAN_SCENARIO_PRESETS: UrbanScenarioPreset[] = [
  {
    id: 'pedestrian_occlusion',
    title: 'سناریو ۱: عابر پیاده پنهان پشت ون باری و خط عابر',
    shortTitle: 'عابر پنهان پشت ون',
    difficulty: 'پیچیدگی بالا',
    environment: 'خیابان دوطرفه شهری · خط عابر · دید مسدود',
    description:
      'خودروی تسلا با سرعت ۴۲ کیلومتر بر ساعت به تقاطع نزدیک می‌شود. یک ون سفید در لاین کناری پارک شده و مخروط دید مستقیم به پیاده‌رو را مسدود کرده است. شبکه عصبی قبل از آشکار شدن عابر، ناحیه سایه پشت ون را پرریسک علامت‌گذاری می‌کند.',
    blindSpotSummary: 'مخروط انسداد دید پشت ون سفید (زاویه ۲۴° مسدود شده روی خط عابر)',
    candidatePathsSummary: 'مسیر سبز (کاهش سرعت به ۰) تایید شد · مسیر مستقیم (برخورد ۸۷٪) رد شد',
    initialSpeedKmh: 42,
    minTtcSec: 1.45,
    maxDecelMs2: 3.6,
    decisionOutcome: 'کاهش سرعت پیشگیرانه در ناحیه پنهان + توقف نرم قبل از خط سفید',
  },
  {
    id: 'unprotected_left',
    title: 'سناریو ۲: گردش به چپ بدون چراغ اختصاصی با ترافیک روبرو',
    shortTitle: 'گردش چپ بدون چراغ',
    difficulty: 'تخمین شکاف زمانی',
    environment: 'تقاطع چهارراهی · ترافیک پیوسته روبرو · حق تقدم پویا',
    description:
      'خودرو در نقطه انتظار وسط تقاطع متوقف یا کند می‌شود و شکاف زمانی بین دو خودروی عبوری روبرو را می‌سنجد. به محض عبور خودروی اول و تایید فاصله ایمن ۳.۴ ثانیه‌ای تا خودروی دوم، گردش به چپ با فرمان نرم اجرا می‌شود.',
    blindSpotSummary: 'سایه دید ناشی از ستون A و زاویه مایل خودروی اول روبرو روی لاین مقابل',
    candidatePathsSummary: 'مسیر سبز (انتظار و سپس چرخش نرم) انتخاب شد · چرخش فوری (TTC 0.9s) رد شد',
    initialSpeedKmh: 28,
    minTtcSec: 2.8,
    maxDecelMs2: 2.1,
    decisionOutcome: 'انتظار در نقطه آماده تقاطع، عبور سریع و نرم پس از رد شدن خودروی روبرو',
  },
  {
    id: 'cyclist_nudge',
    title: 'سناریو ۳: دوچرخه‌سوار و خودروی دوبله پارک‌شده در لاین',
    shortTitle: 'دوچرخه‌سوار و مانع',
    difficulty: 'تغییر مسیر ظریف',
    environment: 'خیابان باریک شهری · دوچرخه‌سوار · حاشیه ایمنی',
    description:
      'یک دوچرخه‌سوار پشت خودروی دوبله‌ی پارک‌شده دیده شده و برای دور زدن آن وارد لبه لاین می‌شود. الگوریتم به جای ترمز شدید، یک انحراف عرضی نرم (Nudge) با حفظ حاشیه ایمنی ۱.۵ متری و هم‌زمان رصد ترافیک روبرو اجرا می‌کند.',
    blindSpotSummary: 'ناحیه پنهان جلو و پشت ون پارک‌شده در حاشیه راست لاین حرکت',
    candidatePathsSummary: 'مسیر سبز (انحراف عرضی ۱.۵ متری) تایید شد · عبور نزدیک (فاصله ۰.۴متر) رد شد',
    initialSpeedKmh: 38,
    minTtcSec: 2.1,
    maxDecelMs2: 1.8,
    decisionOutcome: 'ایجاد حاشیه عرضی ۱.۵ متری + عبور کنترل‌شده بدون شوک به سرنشین',
  },
  {
    id: 'night_rain',
    title: 'سناریو ۴: رانندگی شبانه در خیابان بارانی و انعکاس نور',
    shortTitle: 'باران شبانه و انعکاس',
    difficulty: 'کاهش کنتراست نوری',
    environment: 'شب بارانی · آسفالت خیس و بازتاب‌دار · چراغ راهنمای فعال',
    description:
      'در تاریکی شب و بازتاب نور چراغ‌ها روی آسفالت خیس، دوربین‌های HDR تسلا از میان قطرات باران و درخشندگی کاذب جاده، خط‌کشی‌ها، وضعیت چراغ قرمز و عابر پیاده پنهان‌شده پشت ون را با دقت تفکیک می‌کنند.',
    blindSpotSummary: 'کاهش کنتراست دید در باران + انسداد فیزیکی پشت ون در حاشیه راست',
    candidatePathsSummary: 'مسیر سبز (توقف تدریجی با ترمز احیاکننده) انتخاب شد · تداوم کروز رد شد',
    initialSpeedKmh: 34,
    minTtcSec: 1.9,
    maxDecelMs2: 3.1,
    decisionOutcome: 'تشخیص صحیح چراغ قرمز در میان بازتاب‌ها + ترمز احیاکننده تدریجی',
    isNight: true,
  },
];

export const URBAN_ALGORITHM_STAGES: UrbanStage[] = [
  {
    step: 1,
    title: '۱. هم‌ترازی ۸ دوربین و نورسنجی HDR',
    englishTitle: '8-Camera Surround Rectification',
    latencyMs: '4.2 ms',
    algorithmName: 'Photometric Calibration + Spatial Alignment',
    summary:
      'فریم‌های خام ۱۰ بیتی از ۸ دوربین همزمان دریافت، اعوجاج لنز حذف و تصاویر بدون از دست رفتن جزئیات سایه و بازتاب نور به مختصات هندسی واحد خودرو تبدیل می‌شوند.',
    blindSpotRole: 'تعیین دقیق خطوط دید باز و لبه‌های فیزیکی که مخروط دید دوربین را قطع کرده‌اند.',
    mathDetail: 'I_rect(u,v) = K_virtual · R_calib · K_raw⁻¹ · I_raw(u,v)',
    visualFlags: {
      showCameras: true,
      showVoxels: false,
      showBlindSpot: true,
      showDetections: false,
      showTrajectories: false,
      showPlanner: false,
    },
  },
  {
    step: 2,
    title: '۲. شبکه اشغال فضایی و نقشه نقاط کور',
    englishTitle: '3D Voxel Occupancy & Occlusion Field',
    latencyMs: '8.5 ms',
    algorithmName: 'Vision Transformer BEV + Volumetric Head',
    summary:
      'فضای سه‌بعدی اطراف خودرو به هزاران مکعب (Voxel) دسته‌بندی می‌شود؛ شبکه تشخیص می‌دهد کدام مکعب‌ها اشغال شده، کدام آزاد است و دقیقاً چه حجمی پشت ون در نقطه کور قرار دارد.',
    blindSpotRole: 'ایجاد حجم هشدار نارنجی در ناحیه سایه‌دار پشت موانع با احتمال وجود عامل پنهان.',
    mathDetail: 'P(occ | x,y,z,t) = σ(MLP_head(CrossAttn(Q_3D, F_cam)))',
    visualFlags: {
      showCameras: false,
      showVoxels: true,
      showBlindSpot: true,
      showDetections: false,
      showTrajectories: false,
      showPlanner: false,
    },
  },
  {
    step: 3,
    title: '۳. تشخیص عوامل متحرک و بردار سرعت',
    englishTitle: 'Dynamic Agent & Velocity Vectoring',
    latencyMs: '6.1 ms',
    algorithmName: 'Temporal Feature Queue + 3D Kinematics',
    summary:
      'با مقایسه حافظه زمانی فریم‌ها (Temporal Queue)، خودروهای در حال حرکت، عابر پیاده و دوچرخه‌سوار درون جعبه‌های مرزی سه‌بعدی تفکیک شده و بردار سرعت و زمان برخورد (TTC) محاسبه می‌شود.',
    blindSpotRole: 'نگهداری ردپای عامل پنهان در حافظه زمانی حتی در لحظات اختفای کوتاه‌پشت مانع.',
    mathDetail: 'TTC = Δd / max(v_ego - v_agent, ε)  |  v = ΔX / Δt',
    visualFlags: {
      showCameras: false,
      showVoxels: true,
      showBlindSpot: true,
      showDetections: true,
      showTrajectories: false,
      showPlanner: false,
    },
  },
  {
    step: 4,
    title: '۴. پیش‌بینی مسیر چندعاملی آینده',
    englishTitle: 'Multi-Agent Trajectory Prediction',
    latencyMs: '5.4 ms',
    algorithmName: 'Interaction Transformer (3.5s Rollout)',
    summary:
      'الگوریتم برای هر عامل متحرک ۳ تا ۵ مسیر احتمالی تا ۳.۵ ثانیه آینده تولید می‌کند و تلاقی احتمالی عابر خارج‌شده از نقطه کور را با لاین خودرو می‌سنجد.',
    blindSpotRole: 'تخصیص وزن ریسک بالا به شاخه‌های خروجی از مرز نقطه کور به سمت خط عابر.',
    mathDetail: 'P(Y_{t+1:t+H} | X_{t-k:t}) = Σ_m π_m · N(μ_m, Σ_m)',
    visualFlags: {
      showCameras: false,
      showVoxels: false,
      showBlindSpot: true,
      showDetections: true,
      showTrajectories: true,
      showPlanner: false,
    },
  },
  {
    step: 5,
    title: '۵. برنامه‌ریزی مسیر عصبی و بهینه‌سازی هزینه',
    englishTitle: 'End-to-End Neural Planner & Cost Volume',
    latencyMs: '3.8 ms',
    algorithmName: 'Learned Cost Volume + Candidate Splines',
    summary:
      'چندین مسیر کاندیدا تولید و ارزیابی می‌شوند؛ مسیرهایی که با عامل متحرک یا ناحیه نقطه کور پرخطر تلاقی دارند (قرمز) حذف شده و مسیر سبز با کمترین شوک حرکتی (Jerk) انتخاب می‌شود.',
    blindSpotRole: 'محدود کردن سقف سرعت ایمن هنگام عبور از لبه سایه دید برای امکان توقف فوری.',
    mathDetail: 'J* = argmin_τ [ w_safe·C_col(τ) + w_comf·∫|j(t)|²dt + w_rule·C_law ]',
    visualFlags: {
      showCameras: false,
      showVoxels: false,
      showBlindSpot: true,
      showDetections: true,
      showTrajectories: true,
      showPlanner: true,
    },
  },
  {
    step: 6,
    title: '۶. اجرای کنترل فرمان و ترمز احیاکننده',
    englishTitle: 'MPC Actuation & Regenerative Braking',
    latencyMs: '2.0 ms',
    algorithmName: 'Model Predictive Control (100 Hz)',
    summary:
      'فرمان برقی و اینورتر موتور دستور شتاب منفی نرم را با نرخ ۱۰۰ هرتز اجرا می‌کنند؛ خودرو پیش از خط توقف بدون تکان ناگهانی می‌ایستد و انرژی ترمز به باتری ۴۶۸۰ بازمی‌گردد.',
    blindSpotRole: 'تایید آزاد شدن کامل میدان دید پس از عبور عابر پیش از صدور مجوز شتاب‌گیری مجدد.',
    mathDetail: 'u_k = [δ_steer, a_regen]  |  |da/dt| ≤ 2.5 m/s³',
    visualFlags: {
      showCameras: true,
      showVoxels: false,
      showBlindSpot: false,
      showDetections: true,
      showTrajectories: false,
      showPlanner: true,
    },
  },
];
