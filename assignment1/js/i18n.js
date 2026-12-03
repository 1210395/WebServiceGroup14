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
    qiblaDistance: 'Distance to the Kaaba',
    qiblaKaabaAt: 'The Kaaba sits at',
    km: 'km',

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

    weekdaysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    gridImsak: 'Imsak',
    gridIftar: 'Iftar',
    gridLegend: 'Top time is imsak, bottom is iftar',
    gridFirstDay: 'First day of Ramadan',
    gridLastTen: 'The last ten nights',
    gridQadr: 'The 27th night',
    gridLength: 'Ramadan {year} runs {n} days on this calculation',

    share: 'Share today',
    shareCopied: 'Copied to clipboard',

    offlineNote: 'Offline — showing the last times saved on this device.',

    bandDay: 'The shape of the day',
    bandDaySub: 'Midnight to midnight for your city, with the fast shaded and the current moment marked.',
    dayStart: 'midnight',
    dayNoon: 'noon',
    fastWindow: 'Fast',
    nowMarker: 'now',

    bandWeek: 'The next seven days',
    bandWeekSub: 'How suhoor, iftar and the length of the fast shift across the week.',
    weekDay: 'Day',
    fastLength: 'Length',
    weekLonger: 'longer',
    weekShorter: 'shorter',
    weekSame: 'same',

    bandMethod: 'How these times are computed',
    bandMethodSub: 'The exact parameters behind the numbers above, as the service reported them.',
    mAuthority: 'Authority',
    mFajrAngle: 'Fajr angle',
    mIshaParam: 'Isha',
    mSchool: 'Asr school',
    mMidnight: 'Midnight mode',
    mLatAdj: 'High-latitude rule',
    mCoords: 'Coordinates',
    mTz: 'Timezone',
    mElevation: 'Elevation',
    mSource: 'Source',
    mNote: 'Change the authority in the header and every number on this page is recomputed against the new angles.',

    hourlyTitle: 'Around iftar',

    photoKicker: 'Why the lanterns',
    photoTitle: 'In the Old City the month arrives as wiring and paper',
    photoBody: 'These are the alleys of Jerusalem a few nights into Ramadan: bulb strings pinned to stone vaults centuries older than electricity, and paper stars hung between them by the shopkeepers and families living underneath. No scripture asks for any of it. The decoration is simply how a month kept inside the body — no eating, no drinking, nothing to see — is made visible from the street.',
    photoAlt: 'A paper star lantern hanging from a wire in a Jerusalem alley at night, the old stone wall behind it lit amber.',
    streetCaption: 'Al-Muizz street, Cairo — the crescent above the minarets that gave the lantern its home.',
    credits: 'Photographs',

    statNext: 'Next prayer',
    statIftar: 'Until iftar',
    statFast: 'Today\u2019s fast',
    statRamadan: 'Ramadan 1448',
    statPassed: 'passed',
    citiesTitle: 'Jump to a city',
    ctaKicker: 'The whole month, on your phone',
    ctaTitle: 'Subscribe to the timetable instead of checking it',
    ctaBody: 'Every imsak, fajr and maghrib of the month as a calendar file your phone already knows how to read. No account, no app store.',
    ctaButton: 'Download the month',
    ctaSecond: 'or install the page as an app',
    heroScroll: 'Today in full',

    bandFaq: 'Questions people actually ask',
    faq1Q: 'Why do these differ from my mosque by a few minutes?',
    faq1A: 'Because a prayer time is a calculation, not a fact. Authorities disagree on the sun’s angle below the horizon at dawn and dusk, and many mosques round to the nearest five minutes or follow local observation. Pick the authority your mosque follows in the header and the gap usually closes.',
    faq2Q: 'What is Imsak, and is it when I must stop eating?',
    faq2A: 'Imsak is a precautionary few minutes before Fajr, not a separate ruling. The fast begins at Fajr. This page shows Imsak as the service calculates it, which is ten minutes before Fajr by default.',
    faq3Q: 'Which calculation method should I choose?',
    faq3A: 'Whichever your local authority uses. Umm al-Qura is the default here and is followed across the Gulf; much of the Levant and North Africa follows the Egyptian General Authority of Survey. If you are unsure, compare both against your mosque’s timetable for one day.',
    faq4Q: 'Does it work without a connection?',
    faq4A: 'Yes, after you have opened it once. The page and the most recent answers are stored in your browser, so a second visit works with the network off, and it can be installed as an app from the header.',
    faq5Q: 'Where do my coordinates go?',
    faq5A: 'To the four services listed at the bottom of this page, because your browser asks them directly. There is no server behind this site to store anything, and nothing about your visit is logged at the origin.',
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
    qiblaDistance: 'المسافة إلى الكعبة',
    qiblaKaabaAt: 'إحداثيات الكعبة',
    km: 'كم',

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

    weekdaysShort: ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'],
    gridImsak: 'الإمساك',
    gridIftar: 'الإفطار',
    gridLegend: 'الوقت الأعلى للإمساك والأسفل للإفطار',
    gridFirstDay: 'أول أيام رمضان',
    gridLastTen: 'العشر الأواخر',
    gridQadr: 'ليلة السابع والعشرين',
    gridLength: 'رمضان {year} يقع في {n} يومًا على هذا الحساب',

    share: 'شارك مواقيت اليوم',
    shareCopied: 'نُسخ إلى الحافظة',

    offlineNote: 'بلا اتصال — نعرض آخر مواقيت محفوظة على جهازك.',

    bandDay: 'شكل اليوم',
    bandDaySub: 'من منتصف الليل إلى منتصف الليل بتوقيت مدينتك، ومدة الصيام مظلّلة واللحظة الحالية معلّمة.',
    dayStart: 'منتصف الليل',
    dayNoon: 'الظهيرة',
    fastWindow: 'الصيام',
    nowMarker: 'الآن',

    bandWeek: 'الأيام السبعة القادمة',
    bandWeekSub: 'كيف يتغيّر السحور والإفطار وطول يوم الصيام خلال الأسبوع.',
    weekDay: 'اليوم',
    fastLength: 'الطول',
    weekLonger: 'أطول',
    weekShorter: 'أقصر',
    weekSame: 'كما هو',

    bandMethod: 'كيف تُحسب هذه المواقيت',
    bandMethodSub: 'المعاملات الدقيقة وراء الأرقام أعلاه، كما أفادت بها الخدمة.',
    mAuthority: 'الجهة',
    mFajrAngle: 'زاوية الفجر',
    mIshaParam: 'العشاء',
    mSchool: 'مذهب العصر',
    mMidnight: 'حساب منتصف الليل',
    mLatAdj: 'قاعدة خطوط العرض العالية',
    mCoords: 'الإحداثيات',
    mTz: 'المنطقة الزمنية',
    mElevation: 'الارتفاع',
    mSource: 'المصدر',
    mNote: 'غيّر الجهة من أعلى الصفحة ليُعاد حساب كل رقم فيها على الزوايا الجديدة.',

    hourlyTitle: 'حول الإفطار',

    photoKicker: 'لماذا الزينة',
    photoTitle: 'في البلدة القديمة يصل الشهر أسلاكًا وورقًا',
    photoBody: 'هذه أزقّة القدس بعد ليالٍ من دخول رمضان: أسلاك مصابيح مثبّتة في عقود حجريّة أقدم من الكهرباء نفسها، ونجوم من ورق معلّقة بينها، علّقها أصحاب الدكاكين وأهل الحارة الساكنون تحتها. لا نصّ يطلب شيئًا من هذا. الزينة ببساطة هي الطريقة التي يصير بها شهرٌ محفوظ داخل الجسد — لا أكل ولا شرب ولا شيء يُرى — ظاهرًا من الشارع.',
    photoAlt: 'نجمة ورقية معلّقة على سلك في زقاق بالقدس ليلًا، وخلفها جدار حجري قديم يضيئه ضوء كهرماني.',
    streetCaption: 'شارع المعزّ، القاهرة — الهلال فوق المآذن التي منها جاء الفانوس.',
    credits: 'الصور',

    statNext: 'الصلاة القادمة',
    statIftar: 'حتى الإفطار',
    statFast: 'صيام اليوم',
    statRamadan: 'رمضان ١٤٤٨',
    statPassed: 'مضى',
    citiesTitle: 'انتقل إلى مدينة',
    ctaKicker: 'الشهر كامل في هاتفك',
    ctaTitle: 'اشترك في التقويم بدل أن تفتح الصفحة كل يوم',
    ctaBody: 'كل إمساك وفجر ومغرب في الشهر، في ملف تقويم يعرف هاتفك كيف يقرأه. بلا حساب وبلا متجر تطبيقات.',
    ctaButton: 'نزّل مواقيت الشهر',
    ctaSecond: 'أو ثبّت الصفحة كتطبيق',
    heroScroll: 'تفاصيل اليوم',

    bandFaq: 'أسئلة يسألها الناس فعلًا',
    faq1Q: 'لماذا تختلف هذه المواقيت عن مسجدي بدقائق؟',
    faq1A: 'لأن وقت الصلاة حساب لا حقيقة ثابتة. تختلف الجهات في زاوية الشمس تحت الأفق عند الفجر والعشاء، وكثير من المساجد يقرّب إلى أقرب خمس دقائق أو يعتمد الرؤية المحلية. اختر الجهة التي يتبعها مسجدك من أعلى الصفحة وغالبًا يختفي الفرق.',
    faq2Q: 'ما الإمساك؟ وهل هو وقت الامتناع عن الطعام؟',
    faq2A: 'الإمساك احتياط بدقائق قبل الفجر وليس حكمًا مستقلًا؛ الصيام يبدأ بالفجر. تعرض هذه الصفحة الإمساك كما تحسبه الخدمة، أي عشر دقائق قبل الفجر افتراضًا.',
    faq3Q: 'أي طريقة حساب أختار؟',
    faq3A: 'الطريقة التي تعتمدها جهتك المحلية. «أم القرى» هي الافتراضية هنا ويُعمل بها في الخليج، بينما يتبع كثير من بلاد الشام وشمال أفريقيا «الهيئة المصرية العامة للمساحة». إن لم تكن متأكدًا، قارن الطريقتين بتقويم مسجدك ليوم واحد.',
    faq4Q: 'هل يعمل الموقع دون إنترنت؟',
    faq4A: 'نعم بعد فتحه مرة واحدة. تُحفظ الصفحة وآخر الإجابات في متصفحك، فتعمل الزيارة التالية بلا اتصال، ويمكن تثبيته كتطبيق من أعلى الصفحة.',
    faq5Q: 'إلى أين تذهب إحداثياتي؟',
    faq5A: 'إلى الخدمات الأربع المذكورة أسفل الصفحة، لأن متصفحك يسألها مباشرة. لا يوجد خادم خلف هذا الموقع ليحفظ شيئًا، ولا يُسجَّل شيء عن زيارتك في خادم الأصل.',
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

/** One tap to the places this audience asks for most. */
export const CITIES = [
  { en: 'Ramallah', ar: 'رام الله', lat: 31.9038, lon: 35.2034 },
  { en: 'Jerusalem', ar: 'القدس', lat: 31.7784, lon: 35.2066 },
  { en: 'Gaza', ar: 'غزة', lat: 31.5017, lon: 34.4668 },
  { en: 'Nablus', ar: 'نابلس', lat: 32.2211, lon: 35.2544 },
  { en: 'Hebron', ar: 'الخليل', lat: 31.5326, lon: 35.0998 },
  { en: 'Amman', ar: 'عمّان', lat: 31.9454, lon: 35.9284 },
  { en: 'Makkah', ar: 'مكة المكرمة', lat: 21.3891, lon: 39.8579 },
  { en: 'Dubai', ar: 'دبي', lat: 25.2048, lon: 55.2708 },
  { en: 'Cairo', ar: 'القاهرة', lat: 30.0444, lon: 31.2357 },
  { en: 'Istanbul', ar: 'إسطنبول', lat: 41.0082, lon: 28.9784 },
  { en: 'London', ar: 'لندن', lat: 51.5074, lon: -0.1278 },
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
