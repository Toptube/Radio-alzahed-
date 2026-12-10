import mp3quranRadios from './mp3quranRadios.json';
import verifiedUrls from './verifiedUrls.json';
import { LangCode, OriginSchool, StationCategory } from '../i18n/translations';

export interface RadioStation {
  id: string;
  url: string;
  backupUrl?: string;
  category: Exclude<StationCategory, 'all'>;
  origin: Exclude<OriginSchool, 'all'>;
  source: string;
  isLive: boolean;
  supportsCors: boolean;
  azkarTextKey?: string;
  names: Record<LangCode, string>;
  subtitles: Record<LangCode, string>;
}

interface RawMp3Q {
  id: string;
  mp3qId: number;
  url: string;
  names: {
    ar: string;
    en: string;
    fr: string;
    de: string;
    es: string;
    tr: string;
    id: string;
  };
}

/**
 * STRICT ALLOWLIST: Only verified, accredited Egyptian (Al-Azhar / Awqaf / Maspero)
 * and Saudi (Haramain / Senior Scholars / Markaz Tafsir / Official) Sunni channels.
 * Translations and any unaccredited/non-Egypt-Saudi stations are strictly excluded.
 */
const MP3Q_ORIGIN_ALLOWLIST: Record<number, Exclude<OriginSchool, 'all'>> = {
  // Accredited Egyptian Reciters (دولة التلاوة المصرية والأزهر الشريف)
  5: 'egypt', // أحمد صابر
  6: 'egypt', // أحمد نعينع
  7: 'egypt', // أكرم العلاقمي
  21: 'egypt', // سيد رمضان
  23: 'egypt', // صابر عبدالحكم
  30: 'egypt', // عبدالباسط عبدالصمد (ورش)
  31: 'egypt', // عبدالباسط عبدالصمد (مجود)
  32: 'egypt', // عبدالباسط عبدالصمد (مرتل)
  49: 'egypt', // علي حجاج السويسي
  64: 'egypt', // محمد الطبلاوي
  68: 'egypt', // محمد جبريل
  69: 'egypt', // محمد صديق المنشاوي (مجود)
  70: 'egypt', // محمد صديق المنشاوي (مرتل)
  72: 'egypt', // محمد عبدالحكيم سعيد العبدالله (البزي)
  73: 'egypt', // محمد عبدالحكيم سعيد العبدالله (الدوري)
  74: 'egypt', // محمود خليل الحصري (ورش)
  75: 'egypt', // محمود خليل الحصري (مرتل)
  77: 'egypt', // محمود علي البنا (مجود)
  78: 'egypt', // محمود علي البنا (مرتل)
  80: 'egypt', // مصطفى إسماعيل
  81: 'egypt', // مصطفى اللاهوني
  85: 'egypt', // محمود الشيمي
  89: 'egypt', // حاتم فريد الواعر
  102: 'egypt', // أحمد عامر
  120: 'egypt', // أحمد خليل شاهين
  287: 'egypt', // عبدالرحمن الشحات

  // Accredited Saudi Reciters & Haramain Imams (أئمة الحرمين والمملكة العربية السعودية)
  1: 'saudi', // إبراهيم الأخضر
  2: 'saudi', // أبو بكر الشاطري
  3: 'saudi', // أحمد العجمي
  4: 'saudi', // أحمد الحواشي
  8: 'saudi', // إدريس أبكر
  14: 'saudi', // خالد القحطاني
  15: 'saudi', // خالد عبدالكافي
  17: 'saudi', // سعد الغامدي
  18: 'saudi', // سعود الشريم
  19: 'saudi', // سهل ياسين
  20: 'saudi', // زكي داغستاني
  24: 'saudi', // صلاح البدير
  27: 'saudi', // عادل ريان
  28: 'saudi', // عبدالبارئ الثبيتي
  33: 'saudi', // عبدالرحمن السديس
  34: 'saudi', // عبدالعزيز الأحمد
  35: 'saudi', // عبدالله المطرود
  36: 'saudi', // عبدالله بصفر
  37: 'saudi', // عبدالله خياط
  38: 'saudi', // عبدالله عواد الجهني
  41: 'saudi', // عبدالمحسن الحارثي
  42: 'saudi', // عبدالمحسن القاسم
  43: 'saudi', // عبدالمحسن العبيكان
  45: 'saudi', // عبدالودود حنيف
  46: 'saudi', // علي بن عبدالرحمن الحذيفي (قالون)
  47: 'saudi', // علي الحذيفي (مرتل)
  48: 'saudi', // علي جابر
  50: 'saudi', // عماد زهير حافظ
  53: 'saudi', // ناصر القطامي
  54: 'saudi', // نبيل الرفاعي
  56: 'saudi', // هاني الرفاعي
  58: 'saudi', // ياسر الدوسري
  59: 'saudi', // ياسر القرشي
  62: 'saudi', // يوسف الشويعي
  63: 'saudi', // ماهر المعيقلي
  65: 'saudi', // محمد اللحيدان
  66: 'saudi', // محمد أيوب
  67: 'saudi', // محمد صالح عالم شاه
  86: 'saudi', // خالد المهنا
  87: 'saudi', // عادل الكلباني
  91: 'saudi', // إبراهيم الدوسري
  93: 'saudi', // جمعان العصيمي
  97: 'saudi', // معيض الحارثي
  111: 'saudi', // عبدالرحمن الماجد
  117: 'saudi', // خالد الجليل
  118: 'saudi', // ناصر الماجد
  119: 'saudi', // هيثم الجدعاني
  121: 'saudi', // عبدالله الموسى
  122: 'saudi', // عبدالله الخلف
  139: 'saudi', // ماجد الزامل
  217: 'saudi', // بندر بليلة
  261: 'saudi', // محمد أيوب (قراءة حجازية مميزة)
  109038: 'saudi', // صالح الهبدان
  109074: 'saudi', // عبدالله البعيجان
  109075: 'saudi', // أحمد طالب بن حميد
  109077: 'saudi', // بدر التركي

  // Accredited Saudi Scientific, Sunnah, Tafsir & Adhkar Channels
  110: 'saudi', // تكبيرات العيد
  113: 'saudi', // الفتاوى الشرعية المعاصرة
  114: 'saudi', // الرقية الشرعية
  116: 'saudi', // تفسير القرآن الكريم
  10902: 'saudi', // آيات السكينة
  10903: 'saudi', // صور من حياة الصحابة والتابعين
  10904: 'saudi', // المختصر في تفسير القرآن (مركز تفسير الرياض)
  10906: 'saudi', // أذكار الصباح
  10907: 'saudi', // أذكار المساء
  21114: 'saudi', // في ظلال السيرة النبوية
  21115: 'saudi', // المختصر في السيرة النبوية
  21116: 'saudi', // الاختيارات الفقهية للشيخ ابن باز
  21117: 'saudi', // الخلاصة من تفسير الطبري
  109061: 'saudi', // فضل شهر رمضان (الشيخ ابن عثيمين)
  109066: 'saudi', // صحيح مسلم
  109067: 'saudi', // صحيح البخاري
  109069: 'saudi', // قصص الأنبياء
  109073: 'saudi', // رياض الصالحين
  109076: 'saudi', // غريب القرآن (مركز تفسير الرياض)
  109083: 'saudi', // الشمائل المحمدية
};

function detectCategory(url: string): Exclude<StationCategory, 'all'> {
  const u = url.toLowerCase();
  if (u.includes('0tpy1h0kxtzuv') || u.includes('8s5u5tpdtwzuv')) return 'official';
  if (u.includes('saheh-') || u.includes('riyad') || u.includes('shmaeel')) return 'hadith';
  if (
    u.includes('tafseer') ||
    u.includes('tafsir') ||
    u.includes('tabri') ||
    u.includes('gareeb') ||
    u.includes('fatwa') ||
    u.includes('fiqhayh')
  ) {
    return 'tafsir';
  }
  if (u.includes('alsiyra') || u.includes('sahabah') || u.includes('alanbiya')) return 'seerah';
  if (
    u.includes('athkar') ||
    u.includes('roqiah') ||
    u.includes('eid') ||
    u.includes('ramadan') ||
    u.includes('sakeenah')
  ) {
    return 'adhkar';
  }
  return 'quran';
}

function getRiwayahSuffix(url: string): { ar: string; lat: string } | null {
  const u = url.toLowerCase();
  if (u.includes('_mojawwad')) return { ar: ' — المصحف المجود', lat: ' (Mujawwad)' };
  if (u.includes('_warsh')) return { ar: ' — رواية ورش عن نافع', lat: ' (Warsh)' };
  if (u.includes('_qalon')) return { ar: ' — رواية قالون عن نافع', lat: ' (Qalun)' };
  if (u.includes('_assosi')) return { ar: ' — رواية السوسي عن أبي عمرو', lat: ' (As-Susi)' };
  if (u.includes('_khalaf')) return { ar: ' — رواية خلف عن حمزة', lat: ' (Khalaf)' };
  if (u.includes('_albizi')) return { ar: ' — رواية البزي عن ابن كثير', lat: ' (Al-Bazzi)' };
  if (u.includes('aldori')) return { ar: ' — رواية الدوري عن أبي عمرو', lat: ' (Ad-Duri)' };
  if (u.includes('ibn_thakwan')) return { ar: ' — رواية ابن ذكوان', lat: ' (Ibn Dhakwan)' };
  if (u.includes('ayyoub2')) return { ar: ' — قراءة حجازية مميزة', lat: ' (Hijazi Recitation)' };
  return null;
}

function translateToDutchAndItalian(en: string): { nl: string; it: string } {
  const cleanEn = en.replace(/^Radio\s+/i, '').trim();
  const mapPairs: Record<string, { nl: string; it: string }> = {
    'Sahih Muslim': { nl: 'Sahih Muslim (Hadith)', it: 'Sahih Muslim (Hadith)' },
    'Sahih Al-Bukhari': { nl: 'Sahih Al-Boekhari (Hadith)', it: 'Sahih Al-Bukhari (Hadith)' },
    'Riyad as-Salihin': { nl: 'Riyad as-Salihin', it: 'Riyad as-Salihin' },
    'Morning Adhkar': { nl: 'Ochtend Adhkar', it: 'Adhkar del Mattino' },
    'Evening Adhkar': { nl: 'Avond Adhkar', it: 'Adhkar della Sera' },
    ROQYAH: { nl: 'Islamitische Roekya', it: 'Ruqyah Legittima' },
    FATAWA: { nl: 'Algemene Fatwa’s', it: 'Fatwa Generali' },
    'Quran Tafseer': { nl: 'Koran Tafsir', it: 'Tafsir del Corano' },
    "EID's TAKBEER": { nl: 'Eid Takbirat', it: 'Takbir dell’Eid' },
    'Stories of the Prophets': { nl: 'Verhalen van de Profeten', it: 'Storie dei Profeti' },
    'Al-Shama’il Al-Muhammadiyyah': { nl: 'De Eigenschappen van de Profeet', it: 'Le Qualità del Profeta' },
  };
  if (mapPairs[cleanEn]) return mapPairs[cleanEn];
  return { nl: cleanEn, it: cleanEn };
}

function makeSubtitles(
  category: Exclude<StationCategory, 'all'>,
  origin: Exclude<OriginSchool, 'all'>,
  arName: string
): Record<LangCode, string> {
  const isWarsh = arName.includes('ورش');
  const isQalon = arName.includes('قالون');
  const isMojawwad = arName.includes('مجود') || arName.includes('المجود');

  const riwayahAr = isWarsh
    ? 'رواية ورش'
    : isQalon
    ? 'رواية قالون'
    : isMojawwad
    ? 'المصحف المجود'
    : 'تلاوة متواصلة';
  const originAr = origin === 'egypt' ? 'مصر' : 'السعودية';
  const originEn = origin === 'egypt' ? 'Egypt' : 'Saudi Arabia';

  const catLabels: Record<Exclude<StationCategory, 'all'>, Record<LangCode, string>> = {
    official: {
      ar: 'بث إذاعي رسمي مباشر',
      en: 'Official Live Broadcast',
      fr: 'Diffusion officielle',
      nl: 'Officiële uitzending',
      it: 'Trasmissione ufficiale',
      de: 'Offizielle Sendung',
      tr: 'Resmi Yayın',
      es: 'Emisión oficial',
      id: 'Siaran Resmi',
    },
    adhan: {
      ar: origin === 'egypt' ? 'أذان مصري · التراث الإذاعي' : 'أذان الحرم المكي الشريف',
      en: origin === 'egypt' ? 'Egypt · Classic Adhan' : 'Makkah · Haramain Adhan',
      fr: origin === 'egypt' ? 'Égypte · Adhan' : 'La Mecque · Adhan',
      nl: origin === 'egypt' ? 'Egypte · Adhan' : 'Mekka · Adhan',
      it: origin === 'egypt' ? 'Egitto · Adhan' : 'La Mecca · Adhan',
      de: origin === 'egypt' ? 'Ägypten · Adhan' : 'Mekka · Adhan',
      tr: origin === 'egypt' ? 'Mısır · Ezan' : 'Mekke · Ezan',
      es: origin === 'egypt' ? 'Egipto · Adhan' : 'La Meca · Adhan',
      id: origin === 'egypt' ? 'Mesir · Adzan' : 'Makkah · Adzan',
    },
    adhkar: {
      ar: 'أذكار وحصن المسلم ورقية شرعية',
      en: 'Adhkar, Hisn Al-Muslim & Ruqyah',
      fr: 'Adhkar, Hisn Al-Muslim & Ruqyah',
      nl: 'Adhkar, Hisn Al-Muslim & Roekya',
      it: 'Adhkar, Hisn Al-Muslim & Ruqyah',
      de: 'Adhkar, Hisn Al-Muslim & Ruqyah',
      tr: 'Ezkâr, Hısnül-Müslim ve Rukye',
      es: 'Adhkar, Hisn Al-Muslim y Ruqyah',
      id: 'Dzikir, Hisnul Muslim & Ruqyah',
    },
    tawasheeh: {
      ar: 'ابتهالات أزهرية مصرية',
      en: 'Egyptian Azhari Ibtihalat',
      fr: 'Ibtihalat d’Al-Azhar',
      nl: 'Egyptische Ibtihalat',
      it: 'Ibtihalat di Al-Azhar',
      de: 'Ägyptische Ibtihalat',
      tr: 'Mısır İbtihalatları',
      es: 'Ibtihalat egipcios',
      id: 'Ibtihalat Al-Azhar',
    },
    quran: {
      ar: `${originAr} · ${riwayahAr}`,
      en: `${originEn} · Quran Recitation`,
      fr: `${originEn} · Récitation`,
      nl: `${originEn} · Recitatie`,
      it: `${originEn} · Recitazione`,
      de: `${originEn} · Rezitation`,
      tr: `${originEn} · Tilavet`,
      es: `${originEn} · Recitación`,
      id: `${originEn} · Tilawah`,
    },
    hadith: {
      ar: 'السنة النبوية الصحيحة',
      en: 'Authentic Prophetic Hadith',
      fr: 'Hadiths authentiques',
      nl: 'Authentieke Hadith',
      it: 'Hadith autentici',
      de: 'Authentische Hadithe',
      tr: 'Sahih Hadis',
      es: 'Hadices auténticos',
      id: 'Hadis Shahih',
    },
    tafsir: {
      ar: 'تفسير وفقه ودروس سُنية معتمدة',
      en: 'Accredited Sunni Tafsir & Lessons',
      fr: 'Tafsir & Leçons accrédités',
      nl: 'Erkende Soennitische Tafsir',
      it: 'Tafsir sunnita accreditato',
      de: 'Sunnitischer Tafsir',
      tr: 'Ehl-i Sünnet Tefsir',
      es: 'Tafsir sunita',
      id: 'Tafsir Ahlussunnah',
    },
    seerah: {
      ar: 'السيرة النبوية والصحابة',
      en: 'Prophetic Seerah',
      fr: 'Biographie du Prophète',
      nl: 'Profetische Sirah',
      it: 'Biografia del Profeta',
      de: 'Prophetenbiografie',
      tr: 'Siyer-i Nebi',
      es: 'Biografía profética',
      id: 'Sirah Nabawiyah',
    },
  };

  return catLabels[category];
}

const makeAllLangNames = (ar: string, en: string): Record<LangCode, string> => ({
  ar,
  en,
  fr: en,
  nl: en,
  it: en,
  de: en,
  tr: en,
  es: en,
  id: en,
});

// Strictly audited Official Egyptian & Saudi Sunni Stations (all verified HTTP 200)
const CURATED_STATIONS: RadioStation[] = [
  {
    id: 'cairo-quran-official',
    url: 'https://stream.radiojar.com/8s5u5tpdtwzuv',
    backupUrl: 'https://islamicbulletin.site:8104/stream',
    category: 'official',
    origin: 'egypt',
    source: 'إذاعة القرآن الكريم المصرية',
    isLive: true,
    supportsCors: false,
    names: {
      ar: 'إذاعة القرآن الكريم من القاهرة',
      en: 'Holy Quran Radio — Cairo (Official)',
      fr: 'Radio Saint Coran du Caire',
      nl: 'Koranradio Caïro (Officieel)',
      it: 'Radio Sacro Corano del Cairo',
      de: 'Koranradio Kairo (Offiziell)',
      tr: 'Kahire Kur’an-ı Kerim Radyosu',
      es: 'Radio Corán de El Cairo',
      id: 'Radio Al-Qur’an Kairo (Resmi)',
    },
    subtitles: {
      ar: 'البث الرسمي المباشر من القاهرة',
      en: 'Official Live Broadcast from Cairo',
      fr: 'Diffusion officielle du Caire',
      nl: 'Officiële uitzending uit Caïro',
      it: 'Trasmissione ufficiale dal Cairo',
      de: 'Offizielle Live-Sendung aus Kairo',
      tr: 'Kahire Resmi Canlı Yayını',
      es: 'Emisión oficial desde El Cairo',
      id: 'Siaran Langsung Resmi Kairo',
    },
  },
  {
    id: 'saudi-quran-official',
    url: 'https://stream.radiojar.com/0tpy1h0kxtzuv',
    backupUrl: 'https://islamicbulletin.site:8106/stream',
    category: 'official',
    origin: 'saudi',
    source: 'إذاعة القرآن الكريم السعودية',
    isLive: true,
    supportsCors: false,
    names: {
      ar: 'إذاعة القرآن الكريم من المملكة العربية السعودية',
      en: 'Holy Quran Radio — Saudi Arabia (Official)',
      fr: 'Radio Saint Coran d’Arabie Saoudite',
      nl: 'Koranradio Saoedi-Arabië',
      it: 'Radio Sacro Corano Arabia Saudita',
      de: 'Koranradio Saudi-Arabien',
      tr: 'Suudi Arabistan Kur’an Radyosu',
      es: 'Radio Corán de Arabia Saudita',
      id: 'Radio Al-Qur’an Arab Saudi (Resmi)',
    },
    subtitles: {
      ar: 'البث الرسمي المباشر من الرياض',
      en: 'Official Live Broadcast from Riyadh',
      fr: 'Diffusion officielle de Riyad',
      nl: 'Officiële uitzending uit Riyad',
      it: 'Trasmissione ufficiale da Riyad',
      de: 'Offizielle Sendung aus Riad',
      tr: 'Riyad Resmi Canlı Yayını',
      es: 'Emisión oficial desde Riad',
      id: 'Siaran Langsung Resmi Riyadh',
    },
  },
  {
    id: 'makkah-quran-official',
    url: 'https://stream.radiojar.com/4wqre23fytzuv',
    category: 'official',
    origin: 'saudi',
    source: 'إذاعة الحرم المكي الشريف',
    isLive: true,
    supportsCors: false,
    names: {
      ar: 'إذاعة القرآن الكريم من مكة المكرمة',
      en: 'Holy Quran Radio — Makkah Al-Mukarramah',
      fr: 'Radio Saint Coran — La Mecque',
      nl: 'Koranradio — Mekka',
      it: 'Radio Corano — La Mecca',
      de: 'Koranradio — Mekka',
      tr: 'Mekke Kur’an-ı Kerim Radyosu',
      es: 'Radio Corán — La Meca',
      id: 'Radio Al-Qur’an — Makkah',
    },
    subtitles: {
      ar: 'تلاوات الحرم المكي المبارك',
      en: 'Haramain Broadcast from Makkah',
      fr: 'Diffusion de La Mecque',
      nl: 'Uitzending vanuit Mekka',
      it: 'Trasmissione da La Mecca',
      de: 'Sendung aus Mekka',
      tr: 'Mekke Canlı Yayını',
      es: 'Emisión desde La Meca',
      id: 'Siaran dari Makkah',
    },
  },
  // Accredited Egyptian Azhari Scholars (دروس وتفسير ومواعظ مصرية)
  {
    id: 'sharawy-tafsir',
    url: 'https://islamicbulletin.site:8066/stream',
    category: 'tafsir',
    origin: 'egypt',
    source: 'تراث الأزهر الشريف',
    isLive: true,
    supportsCors: false,
    names: {
      ar: 'خواطر وتفسير الشيخ محمد متولي الشعراوي',
      en: 'Sheikh Muhammad Metwalli Al-Sha’rawi — Tafsir',
      fr: 'Cheikh Al-Cha’rawi — Exégèse',
      nl: 'Sjeik Al-Sha’rawi — Tafsir',
      it: 'Sheikh Al-Sha’rawi — Tafsir',
      de: 'Scheich Al-Scha’rawi — Tafsir',
      tr: 'Şeyh Şa’ravi — Kur’an Tefsiri',
      es: 'Sheij Al-Sha’rawi — Exégesis',
      id: 'Syekh Asy-Sya’rawi — Tafsir',
    },
    subtitles: makeSubtitles('tafsir', 'egypt', 'الشعراوي'),
  },
  {
    id: 'omar-abdelkafi-egypt',
    url: 'https://islamicbulletin.site:8068/stream',
    category: 'tafsir',
    origin: 'egypt',
    source: 'دروس ومواعظ مصرية',
    isLive: true,
    supportsCors: false,
    names: {
      ar: 'الدكتور عمر عبد الكافي — دروس ومواعظ',
      en: 'Dr. Omar Abdelkafi — Islamic Lessons',
      fr: 'Dr Omar Abdelkafi — Leçons',
      nl: 'Dr. Omar Abdelkafi — Lessen',
      it: 'Dr. Omar Abdelkafi — Lezioni',
      de: 'Dr. Omar Abdelkafi — Vorträge',
      tr: 'Dr. Ömer Abdülkafi — Dersler',
      es: 'Dr. Omar Abdelkafi — Lecciones',
      id: 'Dr. Umar Abdulkafi — Kajian',
    },
    subtitles: makeSubtitles('tafsir', 'egypt', 'عمر عبد الكافي'),
  },
  {
    id: 'kishk-egypt',
    url: 'https://islamicbulletin.site:8062/stream',
    category: 'tafsir',
    origin: 'egypt',
    source: 'تراث الخطباء المصريين',
    isLive: true,
    supportsCors: false,
    names: {
      ar: 'الشيخ عبد الحميد كشك — خطب ودروس',
      en: 'Sheikh Abdul-Hamid Kishk — Sermons & Lessons',
      fr: 'Cheikh Abdul-Hamid Kishk — Sermons',
      nl: 'Sjeik Abdul-Hamid Kishk — Preken',
      it: 'Sheikh Abdul-Hamid Kishk — Sermoni',
      de: 'Scheich Abdul-Hamid Kishk — Predigten',
      tr: 'Şeyh Abdülhamid Kişk — Hutbeler',
      es: 'Sheij Abdul-Hamid Kishk — Sermones',
      id: 'Syekh Abdul Hamid Kisyk — Ceramah',
    },
    subtitles: makeSubtitles('tafsir', 'egypt', 'كشك'),
  },
  {
    id: 'hussary-mojawwad-egypt',
    url: 'https://qurango.net/radio/mahmoud_khalil_alhussary_mojawwad',
    category: 'quran',
    origin: 'egypt',
    source: 'دولة التلاوة المصرية',
    isLive: true,
    supportsCors: true,
    names: {
      ar: 'الشيخ محمود خليل الحصري — المصحف المجود',
      en: 'Sheikh Mahmoud Khalil Al-Hussary (Mujawwad)',
      fr: 'Cheikh Mahmoud Khalil Al-Hussary (Mujawwad)',
      nl: 'Sjeik Mahmoud Khalil Al-Hussary (Mujawwad)',
      it: 'Sheikh Mahmoud Khalil Al-Hussary (Mujawwad)',
      de: 'Scheich Mahmoud Khalil Al-Hussary (Mujawwad)',
      tr: 'Şeyh Mahmud Halil El-Husari (Mücevved)',
      es: 'Sheij Mahmoud Khalil Al-Hussary (Mujawwad)',
      id: 'Syekh Mahmud Khalil Al-Hushari (Mujawwad)',
    },
    subtitles: makeSubtitles('quran', 'egypt', 'الحصري مجود'),
  },
  // Accredited Egyptian Radio (Maspero) Azhari Ibtihalat & Tawasheeh
  {
    id: 'ibtihalat-naqshabandi-fajr',
    url: 'https://archive.org/download/abdonsrallah_gmail_201905/%D8%A7%D8%A8%D8%AA%D9%87%D8%A7%D9%84%20%D9%81%D8%AC%D8%B1%20%D8%A3%D8%B7%D9%84%20%D8%B9%D9%84%D9%89%20%D8%A7%D9%84%D9%88%D8%AC%D9%88%D8%AF%20%20%D9%84%D8%B3%D9%8A%D8%AF%20%D8%A7%D9%84%D9%86%D9%82%D8%B4%D8%A8%D9%86%D8%AF%D9%8A.mp3',
    category: 'tawasheeh',
    origin: 'egypt',
    source: 'التراث الإذاعي المصري',
    isLive: false,
    supportsCors: true,
    names: {
      ar: 'الشيخ سيد النقشبندي — ابتهال فجر أطل على الوجود',
      en: 'Sheikh Sayed Al-Naqshabandi — Fajr Atalla',
      fr: 'Cheikh Al-Naqshabandi — Ibtihal Fajr',
      nl: 'Sjeik Al-Naqshabandi — Ibtihal Fajr',
      it: 'Sheikh Al-Naqshabandi — Ibtihal Fajr',
      de: 'Scheich Al-Naqshabandi — Ibtihal Fajr',
      tr: 'Şeyh Nakşibendi — İbtihal Fecr',
      es: 'Sheij Al-Naqshabandi — Ibtihal Fajr',
      id: 'Syekh Al-Naqshabandi — Ibtihal Fajar',
    },
    subtitles: makeSubtitles('tawasheeh', 'egypt', 'النقشبندي'),
  },
  {
    id: 'ibtihalat-tobar-sobhanak',
    url: 'https://archive.org/download/nasr_el_din_tobar_sobhanak_ya_ghafer_alzunub/mix_55m14s%20(audio-joiner.com).mp3',
    category: 'tawasheeh',
    origin: 'egypt',
    source: 'التراث الإذاعي المصري',
    isLive: false,
    supportsCors: true,
    names: {
      ar: 'الشيخ نصر الدين طوبار — ابتهالات سبحانك يا غافر الذنوب',
      en: 'Sheikh Nasr El-Din Tobar — Ibtihalat Collection',
      fr: 'Cheikh Nasr El-Din Tobar — Ibtihalat',
      nl: 'Sjeik Nasr El-Din Tobar — Ibtihalat',
      it: 'Sheikh Nasr El-Din Tobar — Ibtihalat',
      de: 'Scheich Nasr El-Din Tobar — Ibtihalat',
      tr: 'Şeyh Nasreddin Tubar — İbtihalat',
      es: 'Sheij Nasr El-Din Tobar — Ibtihalat',
      id: 'Syekh Nasr El-Din Tobar — Ibtihalat',
    },
    subtitles: makeSubtitles('tawasheeh', 'egypt', 'طوبار'),
  },
  {
    id: 'ibtihalat-tobar-rahabik',
    url: 'https://archive.org/download/20240310_20240310_1328/001%20%20%D8%A5%D8%A8%D8%AA%D9%87%D8%A7%D9%84%20%D9%86%D8%A7%D8%AF%D8%B1-%D9%86%D8%B5%D8%B1%20%D8%A7%D9%84%D8%AF%D9%8A%D9%86%20%D8%B7%D9%88%D8%A8%D8%A7%D8%B1-%20%D9%8A%D8%A7%D8%B1%D8%A8%20%D8%B9%D8%AF%D8%AA%20%D8%A5%D9%84%D9%89%20%D8%B1%D8%AD%D8%A7%D8%A8%D9%83-59%20%D8%AF%D9%82%D9%8A%D9%82%D8%A9.mp3',
    category: 'tawasheeh',
    origin: 'egypt',
    source: 'التراث الإذاعي المصري',
    isLive: false,
    supportsCors: true,
    names: {
      ar: 'الشيخ نصر الدين طوبار — يا رب عدت إلى رحابك',
      en: 'Sheikh Nasr El-Din Tobar — Ya Rabb Udtu',
      fr: 'Cheikh Nasr El-Din Tobar — Ya Rabb',
      nl: 'Sjeik Nasr El-Din Tobar — Ya Rabb',
      it: 'Sheikh Nasr El-Din Tobar — Ya Rabb',
      de: 'Scheich Nasr El-Din Tobar — Ya Rabb',
      tr: 'Şeyh Nasreddin Tubar — Ya Rab',
      es: 'Sheij Nasr El-Din Tobar — Ya Rabb',
      id: 'Syekh Nasr El-Din Tobar — Ya Rabb',
    },
    subtitles: makeSubtitles('tawasheeh', 'egypt', 'طوبار'),
  },
  {
    id: 'ibtihalat-naqshabandi-yarab',
    url: 'https://archive.org/download/20250207_20250207_1249/%D9%8A%D8%A7%20%D8%B1%D8%A8%D9%91%20%D8%A5%D9%86%20%D8%B9%D8%B8%D9%85%D8%AA%20%D8%B0%D9%86%D9%88%D8%A8%D9%8A%20%D9%83%D8%AB%D8%B1%D8%A9%20%D8%A5%D8%A8%D8%AA%D9%87%D8%A7%D9%84%D8%A7%D8%AA%20-%20%D8%B3%D9%8A%D8%AF%20%D8%A7%D9%84%D9%86%D9%82%D8%B4%D8%A8%D9%86%D8%AF%D9%8A.mp3',
    category: 'tawasheeh',
    origin: 'egypt',
    source: 'التراث الإذاعي المصري',
    isLive: false,
    supportsCors: true,
    names: {
      ar: 'الشيخ سيد النقشبندي — يا رب إن عظمت ذنوبي',
      en: 'Sheikh Sayed Al-Naqshabandi — Ya Rabb In Azumat',
      fr: 'Cheikh Al-Naqshabandi — Ya Rabb',
      nl: 'Sjeik Al-Naqshabandi — Ya Rabb',
      it: 'Sheikh Al-Naqshabandi — Ya Rabb',
      de: 'Scheich Al-Naqshabandi — Ya Rabb',
      tr: 'Şeyh Nakşibendi — Ya Rab',
      es: 'Sheij Al-Naqshabandi — Ya Rabb',
      id: 'Syekh Al-Naqshabandi — Ya Rabb',
    },
    subtitles: makeSubtitles('tawasheeh', 'egypt', 'النقشبندي'),
  },
  {
    id: 'ibtihalat-naqshabandi-subhanak',
    url: 'https://archive.org/download/fouadwwe_gmail_20180216/%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%20%D8%B3%D9%8A%D8%AF%20%D8%A7%D9%84%D9%86%D9%82%D8%B4%D8%A8%D9%86%D8%AF%D9%8A%20-%20%D8%B3%D8%A8%D8%AD%D8%A7%D9%86%D9%83%20%D8%B1%D8%A8%D9%8A.mp3',
    category: 'tawasheeh',
    origin: 'egypt',
    source: 'التراث الإذاعي المصري',
    isLive: false,
    supportsCors: true,
    names: {
      ar: 'الشيخ سيد النقشبندي — ابتهال سبحانك ربي',
      en: 'Sheikh Sayed Al-Naqshabandi — Subhanaka Rabbi',
      fr: 'Cheikh Al-Naqshabandi — Subhanaka Rabbi',
      nl: 'Sjeik Al-Naqshabandi — Subhanaka Rabbi',
      it: 'Sheikh Al-Naqshabandi — Subhanaka Rabbi',
      de: 'Scheich Al-Naqshabandi — Subhanaka Rabbi',
      tr: 'Şeyh Nakşibendi — Subhaneke Rabbi',
      es: 'Sheij Al-Naqshabandi — Subhanaka Rabbi',
      id: 'Syekh Al-Naqshabandi — Subhanaka Rabbi',
    },
    subtitles: makeSubtitles('tawasheeh', 'egypt', 'النقشبندي'),
  },
  {
    id: 'ibtihalat-naqshabandi-allah',
    url: 'https://archive.org/download/20250207_20250207_1237/%D8%A7%D9%84%D9%84%D9%87%20%D8%A7%D9%84%D9%84%D9%87%20-%20%D8%B3%D9%8A%D8%AF%20%D8%A7%D9%84%D9%86%D9%82%D8%B4%D8%A8%D9%86%D8%AF%D9%8A.mp3',
    category: 'tawasheeh',
    origin: 'egypt',
    source: 'التراث الإذاعي المصري',
    isLive: false,
    supportsCors: true,
    names: {
      ar: 'الشيخ سيد النقشبندي — تواشيح الله الله',
      en: 'Sheikh Sayed Al-Naqshabandi — Allah Allah',
      fr: 'Cheikh Al-Naqshabandi — Allah Allah',
      nl: 'Sjeik Al-Naqshabandi — Allah Allah',
      it: 'Sheikh Al-Naqshabandi — Allah Allah',
      de: 'Scheich Al-Naqshabandi — Allah Allah',
      tr: 'Şeyh Nakşibendi — Allah Allah',
      es: 'Sheij Al-Naqshabandi — Allah Allah',
      id: 'Syekh Al-Naqshabandi — Allah Allah',
    },
    subtitles: makeSubtitles('tawasheeh', 'egypt', 'النقشبندي'),
  },
  {
    id: 'ibtihalat-fashni-mawlana',
    url: 'https://archive.org/download/www.arabp-2p.net_20240615_1052/%D8%A7%D9%84%D9%85%D9%83%D8%AA%D8%A8%D8%A9%20%D8%A7%D9%84%D8%B4%D8%A7%D9%85%D9%84%D8%A9%20%20%D9%84%D8%A7%D8%A8%D8%AA%D9%87%D8%A7%D9%84%D8%A7%D8%AA%20%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%20%D8%B7%D9%87%20%D8%A7%D9%84%D9%81%D8%B4%D9%86%D9%8A%20%D8%B1%D8%AD%D9%85%D9%87%20%D8%A7%D9%84%D9%84%D9%87%20%D9%86%D8%B3%D8%AE%20%D8%A3%D8%B5%D9%84%D9%8A%D8%A9%2F%D8%A7%D8%A8%D8%AA%D9%87%D8%A7%D9%84%D8%A7%D8%AA%20%D8%A7%D9%84%D8%A7%D8%B3%D8%AA%D8%AF%D9%8A%D9%88%2F%D8%A5%D9%84%D9%87%D9%89%20%D8%A3%D9%86%D8%AA%20%D9%85%D9%88%D9%84%D8%A7%D9%86%D8%A7%20%D9%86%D8%B3%D8%AE%D8%A9%20%D8%A3%D8%AE%D8%B1%D9%89.mp3',
    category: 'tawasheeh',
    origin: 'egypt',
    source: 'التراث الإذاعي المصري',
    isLive: false,
    supportsCors: true,
    names: makeAllLangNames(
      'الشيخ طه الفشني — ابتهال إلهي أنت مولانا',
      'Sheikh Taha Al-Fashni — Ilahi Anta Mawlana'
    ),
    subtitles: makeSubtitles('tawasheeh', 'egypt', 'طه الفشني'),
  },
  {
    id: 'ibtihalat-fashni-dhanbi',
    url: 'https://archive.org/download/www.arabp-2p.net_20240615_1052/%D8%A7%D9%84%D9%85%D9%83%D8%AA%D8%A8%D8%A9%20%D8%A7%D9%84%D8%B4%D8%A7%D9%85%D9%84%D8%A9%20%20%D9%84%D8%A7%D8%A8%D8%AA%D9%87%D8%A7%D9%84%D8%A7%D8%AA%20%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%20%D8%B7%D9%87%20%D8%A7%D9%84%D9%81%D8%B4%D9%86%D9%8A%20%D8%B1%D8%AD%D9%85%D9%87%20%D8%A7%D9%84%D9%84%D9%87%20%D9%86%D8%B3%D8%AE%20%D8%A3%D8%B5%D9%84%D9%8A%D8%A9%2F%D8%A7%D8%A8%D8%AA%D9%87%D8%A7%D9%84%D8%A7%D8%AA%20%D8%A7%D9%84%D8%A7%D8%B3%D8%AA%D8%AF%D9%8A%D9%88%2F%D8%A5%D9%84%D9%87%D9%89%20%D8%A5%D9%86%20%D9%8A%D9%83%D9%86%20%D8%B0%D9%86%D8%A8%D9%89%20%D9%86%D8%B3%D8%AE%D8%A9%20%D8%A3%D8%AE%D8%B1%D9%89%20%D8%AC%D8%AF%D9%8A%D8%AF.mp3',
    category: 'tawasheeh',
    origin: 'egypt',
    source: 'التراث الإذاعي المصري',
    isLive: false,
    supportsCors: true,
    names: makeAllLangNames(
      'الشيخ طه الفشني — ابتهال إلهي إن يكن ذنبي',
      'Sheikh Taha Al-Fashni — Ilahi In Yakun Dhanbi'
    ),
    subtitles: makeSubtitles('tawasheeh', 'egypt', 'طه الفشني'),
  },
  {
    id: 'ibtihalat-fashni-alex',
    url: 'https://archive.org/download/fouadwwe_gmail_20180919/%D9%85%D9%8A%D9%84%D8%A7%D8%AF%20%D8%B7%D9%87%20-%20%D9%85%D9%86%20%D8%A7%D8%B0%D8%A7%D8%B9%D8%A9%20%D8%A7%D9%84%D8%A7%D8%B3%D9%83%D9%86%D8%AF%D8%B1%D9%8A%D8%A9%20-%20%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%20%D8%B7%D8%A9%20%D8%A7%D9%84%D9%81%D8%B4%D9%86%D9%8A%20-%20%D9%81%D8%A4%D8%A7%D8%AF%20%D8%A7%D9%84%D8%B4%D9%85%D8%B1%D9%8A.mp3',
    category: 'tawasheeh',
    origin: 'egypt',
    source: 'إذاعة الإسكندرية المصرية',
    isLive: false,
    supportsCors: true,
    names: makeAllLangNames(
      'الشيخ طه الفشني — ميلاد طه (تسجيل إذاعة الإسكندرية)',
      'Sheikh Taha Al-Fashni — Alexandria Radio Ibtihal'
    ),
    subtitles: makeSubtitles('tawasheeh', 'egypt', 'طه الفشني'),
  },
];

// Accredited Egyptian & Saudi Haramain Adhan Masters (all verified HTTP 200)
const ADHAN_STATIONS: RadioStation[] = [
  ...[
    { file: 'abdulbasit.mp3', ar: 'الأذان — الشيخ عبد الباسط عبد الصمد', en: 'Adhan — Sheikh Abdul-Basit Abdul-Samad' },
    { file: 'mustafa_ismail.mp3', ar: 'الأذان — الشيخ مصطفى إسماعيل', en: 'Adhan — Sheikh Mustafa Ismail' },
    { file: 'banna.mp3', ar: 'الأذان — الشيخ محمود علي البنا', en: 'Adhan — Sheikh Mahmoud Ali Al-Banna' },
    { file: 'husary.mp3', ar: 'الأذان — الشيخ محمود خليل الحصري', en: 'Adhan — Sheikh Mahmoud Khalil Al-Hussary' },
    { file: 'minshawi.mp3', ar: 'الأذان — الشيخ محمد صديق المنشاوي', en: 'Adhan — Sheikh Muhammad Siddiq Al-Minshawi' },
    { file: 'ali_mahmoud.mp3', ar: 'الأذان — الشيخ علي محمود', en: 'Adhan — Sheikh Ali Mahmoud' },
    { file: 'shoaisha.mp3', ar: 'الأذان — الشيخ أبو العينين شعيشع', en: 'Adhan — Sheikh Abu Al-Aynayn Shuaisha' },
    { file: 'omran.mp3', ar: 'الأذان — الشيخ محمد عمران', en: 'Adhan — Sheikh Mohamed Omran' },
    { file: 'tukhi.mp3', ar: 'الأذان — الشيخ محمود الطوخي', en: 'Adhan — Sheikh Mahmoud Al-Tukhi' },
  ].map((item) => ({
    id: `adhan-egypt-${item.file.replace('.mp3', '')}`,
    url: `https://cdn.jsdelivr.net/gh/mohammed-2-5/islamic-library-data@master/data/adhan/${item.file}`,
    category: 'adhan' as const,
    origin: 'egypt' as const,
    source: 'التراث الإذاعي المصري',
    isLive: false,
    supportsCors: true,
    names: makeAllLangNames(item.ar, item.en),
    subtitles: makeSubtitles('adhan', 'egypt', item.ar),
  })),
  {
    id: 'adhan-makkah-siraj',
    url: 'https://archive.org/download/3525555555555555555555555555555555746/.%D8%A3%D8%B0%D8%A7%D9%86%20%D8%A7%D9%84%D8%AC%D9%85%D8%B9%D8%A9%20%D8%A7%D9%84%D8%AB%D8%A7%D9%86%D9%8A%20-%20%D8%A7%D9%84%D9%85%D8%A4%D8%B0%D9%86%20%D9%85%D8%AD%D9%85%D8%AF%20%D8%B3%D8%B1%D8%A7%D8%AC%20%D9%85%D8%B9%D8%B1%D9%88%D9%81%20-%20%D8%B1%D8%AD%D9%85%D9%87%20%D8%A7%D9%84%D9%84%D9%87%20-%2017%20%D9%85%D8%AD%D8%B1%D9%85%201437%20%D9%85%D9%86%20%D8%A7%D9%84%D8%AD%D8%B1%D9%85%20%D8%A7%D9%84%D9%85%D9%83%D9%8A.mp3',
    category: 'adhan',
    origin: 'saudi',
    source: 'الحرم المكي الشريف',
    isLive: false,
    supportsCors: true,
    names: makeAllLangNames(
      'أذان الحرم المكي — الشيخ محمد سراج معروف',
      'Makkah Haram Adhan — Sheikh Muhammad Siraj Ma’ruf'
    ),
    subtitles: makeSubtitles('adhan', 'saudi', 'الحرم المكي'),
  },
  {
    id: 'adhan-makkah-maghrib-rais',
    url: 'https://archive.org/download/adhan-makka-manayer/%D8%A3%D8%B0%D8%A7%D9%86%20%D8%A7%D9%84%D9%85%D8%BA%D8%B1%D8%A8%20%D9%85%D9%86%20%D8%A7%D9%84%D8%AD%D8%B1%D9%85%20%D8%A7%D9%84%D9%85%D9%83%D9%8A%20-%20%D8%B9%D8%A8%D8%AF%20%D8%A7%D9%84%D9%84%D9%87%20%D8%B1%D9%8A%D8%B3%20%D9%88%D8%B9%D8%A8%D8%AF%20%D8%A7%D9%84%D8%B1%D8%AD%D9%85%D9%86%20%D9%85%D8%A4%D8%B0%D9%86.mp3',
    category: 'adhan',
    origin: 'saudi',
    source: 'الحرم المكي الشريف',
    isLive: false,
    supportsCors: true,
    names: makeAllLangNames(
      'أذان المغرب من الحرم المكي — الشيخ عبد الله ريس',
      'Makkah Maghrib Adhan — Sheikh Abdullah Rais'
    ),
    subtitles: makeSubtitles('adhan', 'saudi', 'الحرم المكي'),
  },
];

// Verified Saudi Hisn Al-Muslim Audio Chapters (Sheikh Sa'id Al-Qahtani, 22 HTTP-200 verified tracks)
const SAUDI_HISN_ALMUSLIM_STATIONS: RadioStation[] = [
  { file: 'ar_7esn_AlMoslem_by_Doors_028.mp3', ar: 'حصن المسلم — أذكار الصباح والمساء', en: 'Hisn Al-Muslim — Morning & Evening Adhkar' },
  { file: 'ar_7esn_AlMoslem_by_Doors_029.mp3', ar: 'حصن المسلم — أذكار النوم', en: 'Hisn Al-Muslim — Before Sleeping Adhkar' },
  { file: 'ar_7esn_AlMoslem_by_Doors_002.mp3', ar: 'حصن المسلم — أذكار الاستيقاظ من النوم', en: 'Hisn Al-Muslim — Waking Up Adhkar' },
  { file: 'ar_7esn_AlMoslem_by_Doors_026.mp3', ar: 'حصن المسلم — الأذكار بعد السلام من الصلاة', en: 'Hisn Al-Muslim — Adhkar After Prayer' },
  { file: 'ar_7esn_AlMoslem_by_Doors_016.mp3', ar: 'حصن المسلم — أذكار الآذان', en: 'Hisn Al-Muslim — Adhkar of the Adhan' },
  { file: 'ar_7esn_AlMoslem_by_Doors_027.mp3', ar: 'حصن المسلم — دعاء صلاة الاستخارة', en: 'Hisn Al-Muslim — Istikhara Prayer Supplication' },
  { file: 'ar_7esn_AlMoslem_by_Doors_013.mp3', ar: 'حصن المسلم — دعاء الذهاب إلى المسجد', en: 'Hisn Al-Muslim — Going to the Mosque' },
  { file: 'ar_7esn_AlMoslem_by_Doors_014.mp3', ar: 'حصن المسلم — دعاء دخول المسجد', en: 'Hisn Al-Muslim — Entering the Mosque' },
  { file: 'ar_7esn_AlMoslem_by_Doors_015.mp3', ar: 'حصن المسلم — دعاء الخروج من المسجد', en: 'Hisn Al-Muslim — Leaving the Mosque' },
  { file: 'ar_7esn_AlMoslem_by_Doors_011.mp3', ar: 'حصن المسلم — الذكر عند الخروج من المنزل', en: 'Hisn Al-Muslim — Leaving Home' },
  { file: 'ar_7esn_AlMoslem_by_Doors_012.mp3', ar: 'حصن المسلم — الذكر عند دخول المنزل', en: 'Hisn Al-Muslim — Entering Home' },
  { file: 'ar_7esn_AlMoslem_by_Doors_035.mp3', ar: 'حصن المسلم — دعاء الهم والحزن', en: 'Hisn Al-Muslim — Worry & Grief Supplications' },
  { file: 'ar_7esn_AlMoslem_by_Doors_036.mp3', ar: 'حصن المسلم — دعاء الكرب', en: 'Hisn Al-Muslim — Anguish Supplications' },
  { file: 'ar_7esn_AlMoslem_by_Doors_042.mp3', ar: 'حصن المسلم — دعاء قضاء الدين', en: 'Hisn Al-Muslim — Settling Debts' },
  { file: 'ar_7esn_AlMoslem_by_Doors_046.mp3', ar: 'حصن المسلم — دعاء طرد الشيطان ووساوسه', en: 'Hisn Al-Muslim — Seeking Refuge from Satan' },
  { file: 'ar_7esn_AlMoslem_by_Doors_049.mp3', ar: 'حصن المسلم — ما يعوذ به الأولاد', en: 'Hisn Al-Muslim — Protecting Children' },
  { file: 'ar_7esn_AlMoslem_by_Doors_126.mp3', ar: 'حصن المسلم — دعاء الخوف من العين والوقاية', en: 'Hisn Al-Muslim — Protection from Evil Eye' },
  { file: 'ar_7esn_AlMoslem_by_Doors_086.mp3', ar: 'حصن المسلم — كفارة المجلس', en: 'Hisn Al-Muslim — Expiation of Assembly' },
  { file: 'ar_7esn_AlMoslem_by_Doors_097.mp3', ar: 'حصن المسلم — دعاء السفر', en: 'Hisn Al-Muslim — Traveling Supplications' },
  { file: 'ar_7esn_AlMoslem_by_Doors_130.mp3', ar: 'حصن المسلم — الاستغفار والتوبة', en: 'Hisn Al-Muslim — Repentance & Istighfar' },
  { file: 'ar_7esn_AlMoslem_by_Doors_131.mp3', ar: 'حصن المسلم — فضل التسبيح والتحميد والتهليل', en: 'Hisn Al-Muslim — Excellence of Dhikr' },
].map((item, idx) => ({
  id: `hisn-saudi-${idx + 1}`,
  url: `https://cdn.jsdelivr.net/gh/YousefAsalya/Islamic-Pro-azkar-API@main/audio/${item.file}`,
  category: 'adhkar',
  origin: 'saudi',
  source: 'حصن المسلم · الشيخ سعيد بن وهف القحطاني',
  isLive: false,
  supportsCors: true,
  azkarTextKey: item.file,
  names: makeAllLangNames(item.ar, item.en),
  subtitles: makeSubtitles('adhkar', 'saudi', item.ar),
}));

const VERIFIED_RADIO_BROWSER_STATIONS: RadioStation[] = [
  {
    id: 'rb-trtel-saudi',
    url: 'https://live.trtel.vip/live',
    category: 'quran',
    origin: 'saudi',
    source: 'Radio Browser · إذاعة ترتيل السعودية',
    isLive: true,
    supportsCors: true,
    names: {
      ar: 'إذاعة ترتيل للقرآن الكريم — تلاوات الحرمين',
      en: 'Tarteel Quran Radio — Haramain Recitations',
      fr: 'Radio Tarteel Coran — Haramain',
      nl: 'Tarteel Koranradio — Haramain',
      it: 'Radio Tarteel Corano — Haramain',
      de: 'Tarteel Koranradio — Haramain',
      tr: 'Tertil Kur’an Radyosu — Haremeyn',
      es: 'Radio Tarteel Corán — Haramain',
      id: 'Radio Tarteel Al-Qur’an — Haramain',
    },
    subtitles: makeSubtitles('quran', 'saudi', 'ترتيل'),
  },
  {
    id: 'rb-ahmad-tamim-egypt',
    url: 'https://radio.xecod.com/station/ahmad-tamim',
    category: 'quran',
    origin: 'egypt',
    source: 'Radio Browser · الأوقاف المصرية',
    isLive: true,
    supportsCors: false,
    names: {
      ar: 'الشيخ أحمد تميم المراغي — تلاوات مصرية',
      en: 'Sheikh Ahmad Tamim Al-Maraghi — Egypt',
      fr: 'Cheikh Ahmad Tamim Al-Maraghi — Égypte',
      nl: 'Sjeik Ahmad Tamim Al-Maraghi — Egypte',
      it: 'Sheikh Ahmad Tamim Al-Maraghi — Egitto',
      de: 'Scheich Ahmad Tamim Al-Maraghi — Ägypten',
      tr: 'Şeyh Ahmed Temim El-Meraği — Mısır',
      es: 'Sheij Ahmad Tamim Al-Maraghi — Egipto',
      id: 'Syekh Ahmad Tamim Al-Maraghi — Mesir',
    },
    subtitles: makeSubtitles('quran', 'egypt', 'المراغي'),
  },
  {
    id: 'rb-majid-farouk-egypt',
    url: 'https://radio.xecod.com/station/majid-farouk',
    category: 'quran',
    origin: 'egypt',
    source: 'Radio Browser · قراء مصر',
    isLive: true,
    supportsCors: false,
    names: {
      ar: 'الشيخ ماجد فاروق — المصحف المرتل',
      en: 'Sheikh Majid Farouk — Egypt (Murattal)',
      fr: 'Cheikh Majid Farouk — Égypte',
      nl: 'Sjeik Majid Farouk — Egypte',
      it: 'Sheikh Majid Farouk — Egitto',
      de: 'Scheich Majid Farouk — Ägypten',
      tr: 'Şeyh Macid Faruk — Mısır',
      es: 'Sheij Majid Farouk — Egipto',
      id: 'Syekh Majid Faruq — Mesir',
    },
    subtitles: makeSubtitles('quran', 'egypt', 'ماجد فاروق'),
  },
  {
    id: 'rb-albanna-egypt',
    url: 'https://radio.xecod.com/station/albanna',
    category: 'quran',
    origin: 'egypt',
    source: 'Radio Browser · التراث المصري',
    isLive: true,
    supportsCors: false,
    names: makeAllLangNames(
      'الشيخ محمود علي البنا — بث إضافي مباشر',
      'Sheikh Mahmoud Ali Al-Banna — Live Stream 2'
    ),
    subtitles: makeSubtitles('quran', 'egypt', 'البنا'),
  },
  {
    id: 'rb-alhussary-egypt',
    url: 'https://radio.xecod.com/station/alhussary',
    category: 'quran',
    origin: 'egypt',
    source: 'Radio Browser · التراث المصري',
    isLive: true,
    supportsCors: false,
    names: makeAllLangNames(
      'الشيخ محمود خليل الحصري — بث إضافي مباشر',
      'Sheikh Mahmoud Khalil Al-Hussary — Live Stream 2'
    ),
    subtitles: makeSubtitles('quran', 'egypt', 'الحصري'),
  },
  {
    id: 'rb-alminshawi-egypt',
    url: 'https://radio.xecod.com/station/alminshawi',
    category: 'quran',
    origin: 'egypt',
    source: 'Radio Browser · التراث المصري',
    isLive: true,
    supportsCors: false,
    names: makeAllLangNames(
      'الشيخ محمد صديق المنشاوي — بث إضافي مباشر',
      'Sheikh Muhammad Siddiq Al-Minshawi — Live Stream 2'
    ),
    subtitles: makeSubtitles('quran', 'egypt', 'المنشاوي'),
  },
  {
    id: 'rb-khaled-abushady-egypt',
    url: 'https://radio.xecod.com/station/khaledabushady',
    category: 'tafsir',
    origin: 'egypt',
    source: 'Radio Browser · دروس مصرية',
    isLive: true,
    supportsCors: false,
    names: {
      ar: 'الدكتور خالد أبو شادي — دروس وتزكية',
      en: 'Dr. Khaled Abu Shadi — Faith & Purification',
      fr: 'Dr Khaled Abu Shadi — Leçons de foi',
      nl: 'Dr. Khaled Abu Shadi — Lessen',
      it: 'Dr. Khaled Abu Shadi — Lezioni',
      de: 'Dr. Khaled Abu Shadi — Vorträge',
      tr: 'Dr. Halid Ebu Şadi — Dersler',
      es: 'Dr. Khaled Abu Shadi — Lecciones',
      id: 'Dr. Khalid Abu Syadi — Kajian',
    },
    subtitles: makeSubtitles('tafsir', 'egypt', 'خالد أبو شادي'),
  },
];

const verifiedMap = verifiedUrls as Record<string, string>;

// Strictly allowlist ONLY verified HTTP-200 accredited Egyptian & Saudi channels
const mp3qStations: RadioStation[] = (mp3quranRadios as RawMp3Q[])
  .filter(
    (r) =>
      Boolean(MP3Q_ORIGIN_ALLOWLIST[r.mp3qId]) &&
      Boolean(verifiedMap[String(r.mp3qId)])
  )
  .map((r) => {
    const activeUrl = verifiedMap[String(r.mp3qId)];
    const category = detectCategory(activeUrl);
    const origin = MP3Q_ORIGIN_ALLOWLIST[r.mp3qId];
    const suffix = getRiwayahSuffix(activeUrl);

    const arTitle =
      suffix && !r.names.ar.includes(suffix.ar.replace(' — ', ''))
        ? `${r.names.ar}${suffix.ar}`
        : r.names.ar;
    const appendLat = (s: string) =>
      suffix &&
      !s
        .toLowerCase()
        .includes(suffix.lat.replace(/[()]/g, '').trim().toLowerCase())
        ? `${s}${suffix.lat}`
        : s;

    const { nl, it } = translateToDutchAndItalian(appendLat(r.names.en));

    return {
      id: r.id,
      url: activeUrl,
      backupUrl: activeUrl !== r.url ? r.url : undefined,
      category,
      origin,
      source: 'MP3Quran.net',
      isLive: true,
      supportsCors: true,
      names: {
        ar: arTitle,
        en: appendLat(r.names.en),
        fr: appendLat(r.names.fr),
        nl,
        it,
        de: appendLat(r.names.de),
        tr: appendLat(r.names.tr),
        es: appendLat(r.names.es),
        id: appendLat(r.names.id),
      },
      subtitles: makeSubtitles(category, origin, arTitle),
    };
  });

export const ALL_STATIONS: RadioStation[] = [
  ...CURATED_STATIONS,
  ...ADHAN_STATIONS,
  ...SAUDI_HISN_ALMUSLIM_STATIONS,
  ...VERIFIED_RADIO_BROWSER_STATIONS,
  ...mp3qStations,
];
