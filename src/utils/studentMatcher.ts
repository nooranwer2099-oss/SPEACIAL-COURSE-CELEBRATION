import { COURSE_TRACKS } from '../config';
import type { CelebrationStudent, CourseTrack, StudentRecord } from '../types/student';
import {
  extractFirstName,
  isArabicText,
  normalizeText,
  transliterateArabicToEnglish,
} from './arabic';

export const GENERAL_COURSE_TRACK: CourseTrack = {
  id: 'special-course',
  ar: 'سبيشال كورس',
  en: 'Special Course',
  category: 'skill',
};

export function findCourseTrack(courseIdOrName: string): CourseTrack | null {
  const raw = courseIdOrName.trim();
  const norm = normalizeText(raw);
  if (!norm) return null;

  const exact = COURSE_TRACKS.find(
    (c) =>
      c.id === raw ||
      normalizeText(c.en) === norm ||
      normalizeText(c.ar) === norm
  );
  if (exact) return exact;

  const partial = COURSE_TRACKS.find(
    (c) =>
      (norm.length >= 2 && normalizeText(c.ar).includes(norm)) ||
      (norm.length >= 2 && norm.includes(normalizeText(c.en)))
  );
  return partial ?? null;
}

/**
 * Resolves the student's CourseTrack strictly from their database row.
 * Maps cleanly to known COURSE_TRACKS (for icons/categories) or preserves
 * any new course title directly from the Google Sheet.
 */
export function resolveCourseFromRecord(record: StudentRecord): CourseTrack {
  const byEn = findCourseTrack(record.courseEn);
  if (byEn) return byEn;

  const byAr = findCourseTrack(record.courseAr);
  if (byAr) return byAr;

  const ar = record.courseAr.trim() || record.courseEn.trim();
  const en = record.courseEn.trim() || record.courseAr.trim();
  if (!ar && !en) return GENERAL_COURSE_TRACK;

  return {
    id: normalizeText(en || ar).replace(/\s+/g, '-') || 'special-course',
    ar,
    en,
    category: record.category,
  };
}

/**
 * Phonetic canonicalizer for cross-script & Egyptian spelling variations
 * (e.g., Yousef/Youssef, Khalid/Khaled, Tarek/Tariq, Mostafa/Mustafa).
 */
function canonicalizePhonetic(input: string): string {
  return normalizeText(input)
    .replace(/\babd\s*el\s*/g, 'abdel')
    .replace(/\bel\s+/g, 'el')
    .replace(/ph/g, 'f')
    .replace(/ou|oo|u/g, 'o')
    .replace(/ee|ei|ey|ie|y|e|i/g, 'i')
    .replace(/q/g, 'k')
    .replace(/dh/g, 'z')
    .replace(/([a-z])\1+/g, '$1')
    .trim();
}

function getCandidateNameKeys(record: StudentRecord): string[] {
  const keys = new Set<string>();
  const normFull = normalizeText(record.fullName);
  if (normFull) keys.add(normFull);

  if (record.arabicName) {
    keys.add(normalizeText(record.arabicName));
    keys.add(normalizeText(transliterateArabicToEnglish(record.arabicName)));
  }

  if (isArabicText(record.fullName)) {
    keys.add(normalizeText(transliterateArabicToEnglish(record.fullName)));
  }

  return Array.from(keys);
}

function buildCelebrationStudentFromRecord(
  trimmedName: string,
  matched: StudentRecord
): CelebrationStudent {
  const hasArabicInput = isArabicText(trimmedName);
  const hasArabicFullName = isArabicText(matched.fullName);

  const displayNameEn = !hasArabicFullName
    ? matched.fullName.toUpperCase()
    : transliterateArabicToEnglish(matched.fullName);

  const displayNameAr = hasArabicInput
    ? trimmedName
    : matched.arabicName || matched.fullName;

  const firstNameSource =
    matched.arabicName || (hasArabicInput ? trimmedName : matched.fullName);

  return {
    displayNameEn,
    displayNameAr,
    firstName: extractFirstName(firstNameSource),
    course: resolveCourseFromRecord(matched),
    registerDate: matched.registerDate,
    level: matched.level,
    rank: matched.rank,
    achievement: matched.achievement,
    matchedFromSheet: true,
  };
}

function pickPreferredRecord(records: StudentRecord[]): StudentRecord {
  // Prefer rows with explicit rank/level/achievement metadata if duplicate rows exist
  const ranked = [...records].sort((a, b) => {
    const scoreA =
      (a.rank.trim() ? 4 : 0) +
      (a.level.trim() ? 2 : 0) +
      (a.achievement.trim() ? 1 : 0);
    const scoreB =
      (b.rank.trim() ? 4 : 0) +
      (b.level.trim() ? 2 : 0) +
      (b.achievement.trim() ? 1 : 0);
    return scoreB - scoreA;
  });
  return ranked[0];
}

export type NameLookupResult =
  | { status: 'matched'; student: CelebrationStudent }
  | { status: 'ambiguous'; matchCount: number }
  | { status: 'not_found'; student: CelebrationStudent };

/**
 * Privacy-preserving name-only lookup against the student database.
 * - Never returns or exposes lists of other students' names.
 * - Automatically resolves the student's course & metadata from the database.
 * - If a partial/single-word name matches multiple distinct students (e.g. "ملك"),
 *   returns `{ status: 'ambiguous', matchCount }` so the UI can ask for a full name
 *   without guessing another student's private record or leaking names.
 */
export function lookupStudentByName(
  enteredName: string,
  students: StudentRecord[]
): NameLookupResult {
  const trimmedName = enteredName.trim().replace(/\s+/g, ' ');
  const normInput = normalizeText(trimmedName);

  if (!normInput) {
    return {
      status: 'not_found',
      student: {
        displayNameEn: 'SPECIAL STAR',
        displayNameAr: trimmedName,
        firstName: 'بطل',
        course: GENERAL_COURSE_TRACK,
        registerDate: '2026',
        level: '',
        rank: '',
        achievement: '',
        matchedFromSheet: false,
      },
    };
  }

  const translitInput = isArabicText(trimmedName)
    ? normalizeText(transliterateArabicToEnglish(trimmedName))
    : normInput;
  const phoneticInput = canonicalizePhonetic(translitInput);
  const inputTokens = normInput.split(' ').filter(Boolean);
  const phoneticTokens = phoneticInput.split(' ').filter(Boolean);

  // 1. Exact normalized / transliterated matches
  const exactMatches: StudentRecord[] = [];
  for (const record of students) {
    const keys = getCandidateNameKeys(record);
    if (keys.includes(normInput) || keys.includes(translitInput)) {
      exactMatches.push(record);
    }
  }
  if (exactMatches.length > 0) {
    return {
      status: 'matched',
      student: buildCelebrationStudentFromRecord(trimmedName, pickPreferredRecord(exactMatches)),
    };
  }

  // 2. Exact phonetic matches (e.g. "Yousef Khalid" -> "Youssef Khaled")
  const phoneticExactMatches: StudentRecord[] = [];
  for (const record of students) {
    const keys = getCandidateNameKeys(record);
    if (keys.some((key) => canonicalizePhonetic(key) === phoneticInput)) {
      phoneticExactMatches.push(record);
    }
  }
  if (phoneticExactMatches.length > 0) {
    return {
      status: 'matched',
      student: buildCelebrationStudentFromRecord(
        trimmedName,
        pickPreferredRecord(phoneticExactMatches)
      ),
    };
  }

  // 3. Prefix / multi-token matches (e.g. "ملك حسن" matching "ملك حسن محمود",
  //    or single-word "ملك" detecting ambiguity across multiple "ملك ..." records)
  const candidates: Array<{ record: StudentRecord; score: number }> = [];
  for (const record of students) {
    const keys = getCandidateNameKeys(record);
    let bestScore = 0;

    for (const key of keys) {
      const keyPhonetic = canonicalizePhonetic(key);
      const keyTokens = key.split(' ').filter(Boolean);
      const keyPhoneticTokens = keyPhonetic.split(' ').filter(Boolean);

      if (key.startsWith(`${normInput} `) || key.startsWith(`${translitInput} `)) {
        bestScore = Math.max(bestScore, inputTokens.length >= 2 ? 93 : 80);
      } else if (keyPhonetic.startsWith(`${phoneticInput} `)) {
        bestScore = Math.max(bestScore, phoneticTokens.length >= 2 ? 90 : 78);
      } else if (
        inputTokens.length >= 2 &&
        inputTokens.every((tok) => keyTokens.includes(tok))
      ) {
        bestScore = Math.max(bestScore, 88);
      } else if (
        phoneticTokens.length >= 2 &&
        phoneticTokens.every((tok) => keyPhoneticTokens.includes(tok))
      ) {
        bestScore = Math.max(bestScore, 84);
      }
    }

    if (bestScore > 0) {
      candidates.push({ record, score: bestScore });
    }
  }

  if (candidates.length > 0) {
    candidates.sort((a, b) => b.score - a.score);
    const topScore = candidates[0].score;
    const topCandidates = candidates.filter((c) => c.score === topScore);

    // Distinct full names among top candidates
    const distinctNames = new Set(
      topCandidates.map((c) => normalizeText(c.record.fullName))
    );

    // If user typed a partial name that matches multiple different students,
    // ask for their full name without revealing anyone's identity!
    if (distinctNames.size > 1) {
      return {
        status: 'ambiguous',
        matchCount: distinctNames.size,
      };
    }

    return {
      status: 'matched',
      student: buildCelebrationStudentFromRecord(
        trimmedName,
        pickPreferredRecord(topCandidates.map((c) => c.record))
      ),
    };
  }

  // 4. Seamless fallback so unlisted students still get a joyful celebration
  return {
    status: 'not_found',
    student: {
      displayNameEn: transliterateArabicToEnglish(trimmedName),
      displayNameAr: trimmedName,
      firstName: extractFirstName(trimmedName),
      course: GENERAL_COURSE_TRACK,
      registerDate: '2026',
      level: '',
      rank: '',
      achievement: '',
      matchedFromSheet: false,
    },
  };
}

/**
 * Convenience resolver for direct/demo launches (e.g., ?autostart=1).
 * Always auto-detects the student's course from the database when matched.
 */
export function resolveCelebrationStudent(
  enteredName: string,
  students: StudentRecord[],
  fallbackCourseId?: string
): CelebrationStudent {
  const result = lookupStudentByName(enteredName, students);
  if (result.status === 'matched') {
    return result.student;
  }
  if (result.status === 'not_found') {
    const fallbackTrack = fallbackCourseId ? findCourseTrack(fallbackCourseId) : null;
    return fallbackTrack
      ? { ...result.student, course: fallbackTrack }
      : result.student;
  }

  // Ambiguous fallback for programmatic callers
  const trimmedName = enteredName.trim().replace(/\s+/g, ' ');
  return {
    displayNameEn: transliterateArabicToEnglish(trimmedName),
    displayNameAr: trimmedName,
    firstName: extractFirstName(trimmedName),
    course: (fallbackCourseId ? findCourseTrack(fallbackCourseId) : null) ?? GENERAL_COURSE_TRACK,
    registerDate: '2026',
    level: '',
    rank: '',
    achievement: '',
    matchedFromSheet: false,
  };
}

export function hasSpecialAchievement(student: CelebrationStudent): boolean {
  return Boolean(
    student.rank.trim() || student.level.trim() || student.achievement.trim()
  );
}
