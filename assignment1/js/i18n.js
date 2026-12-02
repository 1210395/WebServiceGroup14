/**
 * Every visible string, in both languages. Arabic is not a bolt-on: the page
 * flips to dir="rtl" and the layout mirrors with it.
 */

export const STR = {
  en: {
    dir: 'ltr',
    lang: 'en',
    brand: 'Hilal',
    tagline: 'Prayer times, iftar countdown and a verse for the day',
    langToggle: 'العربية',
    langToggleAria: 'Switch to Arabic',

    searchLabel: 'Your city',
    searchPlaceholder: 'Ramallah, Gaza, Amman, Dubai…',
    searchBtn: 'Find',
    searching: 'Searching…',
    useMyLocation: 'Use my location',
    noResults: 'No place matched that name. Try a nearby larger town.',
    locating: 'Reading your location…',
    locationDenied: 'Location permission was declined. Search for your city instead.',

    methodLabel: 'Calculation method',
    methodHint: 'Different authorities draw the dawn and dusk angles differently. Pick the one your local mosque follows.',

    nextUp: 'Next',
    remaining: 'in',
    now: 'now',
    today: 'Today',
    tomorrow: 'tomorrow',
    imsak: 'Imsak',
    fajr: 'Fajr',
    sunrise: 'Sunrise',
    dhuhr: 'Dhuhr',
    asr: 'Asr',
    maghrib: 'Maghrib',
    isha: 'Isha',
    iftarIs: 'Iftar',
    suhoorEnds: 'Suhoor ends',

    ramadanCountdownPre: 'Ramadan',
    ramadanCountdownDays: 'days away',
    ramadanDay: 'Day',
    ramadanOf: 'of Ramadan',
    ramadanNow: 'Ramadan Mubarak',

    timesTitle: 'Today’s times',
    timesSub: 'Computed for your coordinates, in your local time',

    ayahTitle: 'Verse of the day',
    ayahListen: 'Listen',
    ayahPause: 'Pause',
    ayahSurah: 'Surah',

    weatherTitle: 'Weather at iftar',
    weatherSub: 'The hour Maghrib falls in',
    feelsWind: 'wind',
    feelsRain: 'rain',

    qiblaTitle: 'Qibla',
    qiblaSub: 'Bearing from true north to the Kaaba',
    qiblaDeg: 'from north',

    calTitle: 'Whole month',
    calSub: 'Every day of the month, and a calendar file you can subscribe to',
    calDownload: 'Add to calendar (.ics)',
    calBuilding: 'Building the file…',
    calTableDay: 'Day',

    apiTitle: 'Request inspector',
    apiSub: 'Every REST call this page made, as it was made',
    apiOpen: 'Open the request inspector',
    apiClose: 'Close',
    apiEmpty: 'Pick a call to take it apart.',
    apiMethod: 'HTTP action',
    apiRoot: 'Root resource',
    apiPath: 'Path',
    apiParams: 'Query parameters',
    apiStatus: 'Status',
    apiType: 'Representation',
    apiSize: 'Payload',
    apiTime: 'Round trip',
    apiBody: 'Raw response',
    apiNoParams: 'none',
    apiReprLabel: 'Ask the same resource for another representation:',
    apiVerbLabel: 'Same resource, different HTTP action:',
    apiCalls: 'calls',
    apiThrottled: 'throttled to honour the provider’s 1 request/second policy',

    disclaimer:
      'Times are calculated, not observed. Angles and conventions differ between authorities, so confirm against your local mosque before you rely on them for fasting or prayer.',
    sourcesTitle: 'Where the data comes from',
    privacy: 'Privacy',
    backHome: 'Back to the planner',
    failTitle: 'That request did not come back',
    failRetry: 'Try again',

    remindTitle: 'Reminders',
    remindEnable: 'Remind me before iftar and suhoor',
    remindOn: 'Reminders on',
    remindLead: 'Warn me',
    remindMinutes: 'min before',
    remindNote: 'Fires while this page is still open in your browser — there is no server to push from.',
    remindBlocked: 'Notifications are blocked for this site in your browser settings.',

    compassUse: 'Use my compass',
    compassLive: 'Live — hold the phone flat, top edge forward',
    compassNone: 'This device has no compass, so the bearing is shown as a number.',
    compassDenied: 'Compass permission was declined.',

    monthThis: 'This month',
    monthRamadan: 'Ramadan',

    share: 'Share today',
    shareCopied: 'Copied to clipboard',

    offlineNote: 'Offline — showing the last times saved on this device.',
    install: 'Install app',
  },

  ar: {
    dir: 'rtl',
    lang: 'ar',
    brand: 'هلال',
    tagline: 'مواقيت الصلاة، والعدّ حتى الإفطار، وآية لليوم',
    langToggle: 'English',
    langToggleAria: 'التحويل إلى الإنجليزية',

    searchLabel: 'مدينتك',
    searchPlaceholder: 'رام الله، غزة، عمّان، دبي…',
    searchBtn: 'ابحث',
    searching: 'جارٍ البحث…',
    useMyLocation: 'استخدم موقعي',
    noResults: 'لم نجد هذا الاسم. جرّب أقرب مدينة كبيرة.',
    locating: 'جارٍ تحديد موقعك…',
    locationDenied: 'لم يُسمح بالوصول إلى الموقع. ابحث عن مدينتك يدويًا.',

    methodLabel: 'طريقة الحساب',
    methodHint: 'تختلف الجهات في زوايا الفجر والعشاء. اختر الطريقة التي يعمل بها مسجد حيّك.',

    nextUp: 'التالي',
    remaining: 'بعد',
    now: 'الآن',
    today: 'اليوم',
    tomorrow: 'غدًا',
    imsak: 'الإمساك',
    fajr: 'الفجر',
    sunrise: 'الشروق',
    dhuhr: 'الظهر',
    asr: 'العصر',
    maghrib: 'المغرب',
    isha: 'العشاء',
    iftarIs: 'الإفطار',
    suhoorEnds: 'ينتهي السحور',

    ramadanCountdownPre: 'رمضان',
    ramadanCountdownDays: 'يومًا من الآن',
    ramadanDay: 'اليوم',
    ramadanOf: 'من رمضان',
    ramadanNow: 'رمضان مبارك',

    timesTitle: 'مواقيت اليوم',
    timesSub: 'محسوبة على إحداثيات مدينتك وبتوقيتها المحلي',

    ayahTitle: 'آية اليوم',
    ayahListen: 'استمع',
    ayahPause: 'إيقاف',
    ayahSurah: 'سورة',

    weatherTitle: 'الطقس عند الإفطار',
    weatherSub: 'في الساعة التي يقع فيها المغرب',
    feelsWind: 'الريح',
    feelsRain: 'احتمال المطر',

    qiblaTitle: 'اتجاه القبلة',
    qiblaSub: 'الزاوية من الشمال الحقيقي إلى الكعبة',
    qiblaDeg: 'من الشمال',

    calTitle: 'الشهر كامل',
    calSub: 'مواقيت كل أيام الشهر، وملف تقويم يمكنك إضافته إلى هاتفك',
    calDownload: 'أضف المواقيت إلى تقويمك (‎.ics‎)',
    calBuilding: 'جارٍ تجهيز الملف…',
    calTableDay: 'اليوم',

    apiTitle: 'فاحص الطلبات',
    apiSub: 'كل طلب REST أرسلته هذه الصفحة، كما أُرسل',
    apiOpen: 'افتح فاحص الطلبات',
    apiClose: 'إغلاق',
    apiEmpty: 'اختر طلبًا لتفكيكه.',
    apiMethod: 'فعل HTTP',
    apiRoot: 'المورد الجذر',
    apiPath: 'المسار',
    apiParams: 'معاملات الاستعلام',
    apiStatus: 'الحالة',
    apiType: 'صيغة التمثيل',
    apiSize: 'حجم الحمولة',
    apiTime: 'زمن الرحلة',
    apiBody: 'الاستجابة الخام',
    apiNoParams: 'لا شيء',
    apiReprLabel: 'اطلب المورد نفسه بصيغة تمثيل أخرى:',
    apiVerbLabel: 'المورد نفسه بفعل HTTP مختلف:',
    apiCalls: 'طلبًا',
    apiThrottled: 'مُهلّأ إلى طلب واحد في الثانية احترامًا لسياسة المزوّد',

    disclaimer:
      'المواقيت محسوبة لا مرصودة، وتختلف الزوايا والاصطلاحات بين الجهات. تأكّد من مسجد حيّك قبل الاعتماد عليها في الصيام أو الصلاة.',
    sourcesTitle: 'مصادر البيانات',
    privacy: 'الخصوصية',
    backHome: 'عودة إلى الصفحة الرئيسية',
    failTitle: 'لم تعد هذه الطلبية بنتيجة',
    failRetry: 'أعد المحاولة',

    remindTitle: 'التنبيهات',
    remindEnable: 'نبّهني قبل الإفطار والسحور',
    remindOn: 'التنبيهات مفعّلة',
    remindLead: 'نبّهني قبل',
    remindMinutes: 'دقيقة',
    remindNote: 'يعمل ما دامت الصفحة مفتوحة في متصفحك — لا يوجد خادم يرسل التنبيهات.',
    remindBlocked: 'التنبيهات محظورة لهذا الموقع في إعدادات متصفحك.',

    compassUse: 'استخدم بوصلة هاتفي',
    compassLive: 'مباشر — أمسك الهاتف أفقيًا وحافته العليا للأمام',
    compassNone: 'لا توجد بوصلة في هذا الجهاز، لذا تظهر الزاوية رقمًا.',
    compassDenied: 'لم يُسمح باستخدام البوصلة.',

    monthThis: 'هذا الشهر',
    monthRamadan: 'رمضان',

    share: 'شارك مواقيت اليوم',
    shareCopied: 'نُسخ إلى الحافظة',

    offlineNote: 'بلا اتصال — نعرض آخر مواقيت محفوظة على جهازك.',
    install: 'ثبّت التطبيق',
  },
};

/** Calculation methods as AlAdhan numbers them. */
export const METHODS = [
  { id: 4, en: 'Umm al-Qura, Makkah', ar: 'أم القرى، مكة المكرمة' },
  { id: 5, en: 'Egyptian General Authority of Survey', ar: 'الهيئة المصرية العامة للمساحة' },
  { id: 3, en: 'Muslim World League', ar: 'رابطة العالم الإسلامي' },
  { id: 2, en: 'ISNA, North America', ar: 'الجمعية الإسلامية لأمريكا الشمالية' },
  { id: 1, en: 'University of Islamic Sciences, Karachi', ar: 'جامعة العلوم الإسلامية، كراتشي' },
  { id: 8, en: 'Gulf Region', ar: 'منطقة الخليج' },
  { id: 13, en: 'Diyanet, Türkiye', ar: 'رئاسة الشؤون الدينية، تركيا' },
  { id: 23, en: 'Ministry of Awqaf, Jordan', ar: 'وزارة الأوقاف، الأردن' },
];

export const DEFAULT_CITY = {
  name: { en: 'Ramallah', ar: 'رام الله' },
  display: { en: 'Ramallah, Palestine', ar: 'رام الله، فلسطين' },
  lat: 31.9038,
  lon: 35.2034,
};

/** One verse per day of the month, chosen around fasting and the Qur'an. */
export const AYAT = [
  '2:183', '2:185', '2:186', '2:187', '96:1', '97:1', '17:78', '20:130',
  '11:114', '2:238', '29:45', '2:153', '3:200', '14:7', '55:60', '2:216',
  '94:5', '93:4', '39:53', '13:28', '50:16', '2:255', '59:22', '112:1',
  '103:1', '1:1', '65:3', '8:29', '24:35', '76:8',
];

let current = 'en';

export function setLang(code) {
  current = STR[code] ? code : 'en';
  const d = document.documentElement;
  d.lang = STR[current].lang;
  d.dir = STR[current].dir;
  return current;
}

export const lang = () => current;
export const t = (key) => STR[current][key] ?? key;
export const pick = (obj) => (obj && (obj[current] ?? obj.en)) ?? '';
