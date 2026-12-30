import type { CourseTrack } from './types/student';

export const APP_CONFIG = {
  /** Live Google Sheets CSV URLs (primary gviz + export fallback) */
  SHEET_CSV_PRIMARY_URL:
    'https://docs.google.com/spreadsheets/d/1giHW170CcW_xCkafEcs78PmCyCP1qxlV08zDtHl_1cs/gviz/tq?tqx=out:csv',
  SHEET_CSV_FALLBACK_URL:
    'https://docs.google.com/spreadsheets/d/1giHW170CcW_xCkafEcs78PmCyCP1qxlV08zDtHl_1cs/export?format=csv',

  /** Official Google Drive Visual Assets */
  LOGO_URL:
    'https://lh3.googleusercontent.com/d/1vk5XpL437rGB8w_Gc_nuvi4Xxh0ckhK1',
  OUTRO_GRAPHIC_URL:
    'https://lh3.googleusercontent.com/d/1vu-51e_oxesl513jEUib-GJUHO8tTh59',

  /** Configurable WhatsApp booking number (international format without +) */
  WHATSAPP_BOOKING_NUMBER: '201000000000',

  /** Exact scene auto-advance durations in milliseconds (Scene 5 holds indefinitely) */
  SCENE_DURATIONS_MS: [2500, 4000, 3500, 4200, null] as const,

  /** Exact verbatim Arabic Gift Offer copy */
  GIFT_OFFER_TEXT:
    'هديتنا ليك خصم 20% على كورس من اختيارك طوال ايام شهر يناير مع امكانية الاشتراك الان وتحديد المعاد',
} as const;

export const COURSE_TRACKS: CourseTrack[] = [
  { id: 'english', ar: 'اللغة الإنجليزية', en: 'English', category: 'language' },
  { id: 'german', ar: 'اللغة الألمانية', en: 'German', category: 'language' },
  { id: 'spanish', ar: 'اللغة الإسبانية', en: 'Spanish', category: 'language' },
  { id: 'french', ar: 'اللغة الفرنسية', en: 'French', category: 'language' },
  { id: 'italian', ar: 'اللغة الإيطالية', en: 'Italian', category: 'language' },
  { id: 'marketing', ar: 'التسويق', en: 'Marketing', category: 'skill' },
  { id: 'icdl', ar: 'ICDL', en: 'ICDL', category: 'skill' },
  { id: 'graphic-design', ar: 'الجرافيك', en: 'Graphic Design', category: 'skill' },
  { id: 'programming', ar: 'البرمجة', en: 'Programming', category: 'skill' },
  { id: 'hr', ar: 'الموارد البشرية', en: 'HR', category: 'skill' },
];

export function buildWhatsAppBookingUrl(studentName: string, courseAr: string): string {
  const coursePhrase =
    courseAr && courseAr !== 'سبيشال كورس'
      ? `من كورس ${courseAr}`
      : 'من عيلة سبيشال كورس';
  const message = `أهلاً فريق سبيشال كورس! أنا ${studentName} ${coursePhrase}، شفت رحلتي في 2026 وعايز أحجز هديتي بخصم 20% لشهر يناير 🎁`;
  return `https://wa.me/${APP_CONFIG.WHATSAPP_BOOKING_NUMBER}?text=${encodeURIComponent(message)}`;
}
