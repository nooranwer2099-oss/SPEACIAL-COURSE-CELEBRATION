import { APP_CONFIG, COURSE_TRACKS } from '../config';
import { FALLBACK_STUDENTS } from '../data/fallbackStudents';
import type { CourseCategory, StudentRecord } from '../types/student';
import { normalizeText } from './arabic';

/**
 * RFC-4180 compliant CSV parser supporting quoted fields, embedded commas,
 * escaped double quotes, CRLF/LF line endings, and UTF-8 BOM.
 */
export function parseCsvRows(csvText: string): string[][] {
  const cleaned = csvText.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const char = cleaned[i];
    const next = cleaned[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentField += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      currentRow.push(currentField.trim());
      currentField = '';
    } else if (char === '\r' && next === '\n') {
      currentRow.push(currentField.trim());
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
      i++;
    } else if (char === '\n' || char === '\r') {
      currentRow.push(currentField.trim());
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
    } else {
      currentField += char;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    rows.push(currentRow);
  }

  return rows.filter((row) => row.some((cell) => cell.length > 0));
}

function inferCategory(rawCategory: string, courseEn: string, courseAr: string): CourseCategory {
  const norm = normalizeText(rawCategory);
  if (norm === 'language' || norm.includes('لغ')) return 'language';
  if (norm === 'skill' || norm.includes('مهار')) return 'skill';

  const matchedCourse = COURSE_TRACKS.find(
    (c) =>
      normalizeText(c.en) === normalizeText(courseEn) ||
      normalizeText(c.ar) === normalizeText(courseAr)
  );
  return matchedCourse?.category ?? 'language';
}

export function parseStudentsCsv(csvText: string): StudentRecord[] {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) return [];

  const headerRow = rows[0].map((h) => h.trim().toLowerCase().replace(/\s+/g, ' '));
  const colIndex = (candidates: string[]): number => {
    for (const candidate of candidates) {
      const idx = headerRow.findIndex((h) => h === candidate || h.includes(candidate));
      if (idx !== -1) return idx;
    }
    return -1;
  };

  const fullNameIdx = colIndex(['full name', 'name', 'student name', 'الاسم']);
  const arabicNameIdx = colIndex(['arabic name', 'name_ar', 'الاسم بالعربي']);
  const courseArIdx = colIndex(['course_ar', 'course ar', 'الكورس']);
  const courseEnIdx = colIndex(['course_en', 'course en', 'course', 'track']);
  const categoryIdx = colIndex(['category', 'type', 'التصنيف']);
  const registerDateIdx = colIndex(['register date', 'registration date', 'date', 'join date']);
  const levelIdx = colIndex(['level', 'cefr', 'المستوى']);
  const rankIdx = colIndex(['rank', 'المركز', 'الترتيب']);
  const achievementIdx = colIndex(['achievement', 'badge', 'note', 'الإنجاز']);

  if (fullNameIdx === -1) return [];

  const students: StudentRecord[] = [];
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const fullName = row[fullNameIdx]?.trim() ?? '';
    if (!fullName) continue;

    const courseAr = courseArIdx >= 0 ? row[courseArIdx]?.trim() ?? '' : '';
    const courseEn = courseEnIdx >= 0 ? row[courseEnIdx]?.trim() ?? '' : '';
    const rawCategory = categoryIdx >= 0 ? row[categoryIdx]?.trim() ?? '' : '';

    students.push({
      fullName,
      arabicName: arabicNameIdx >= 0 ? row[arabicNameIdx]?.trim() || undefined : undefined,
      courseAr,
      courseEn,
      category: inferCategory(rawCategory, courseEn, courseAr),
      registerDate: registerDateIdx >= 0 ? row[registerDateIdx]?.trim() ?? '' : '',
      level: levelIdx >= 0 ? row[levelIdx]?.trim() ?? '' : '',
      rank: rankIdx >= 0 ? row[rankIdx]?.trim() ?? '' : '',
      achievement: achievementIdx >= 0 ? row[achievementIdx]?.trim() ?? '' : '',
    });
  }

  return students;
}

async function fetchTextWithTimeout(url: string, timeoutMs: number): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: 'GET',
      mode: 'cors',
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return await response.text();
  } finally {
    clearTimeout(timer);
  }
}

export interface StudentDatabaseResult {
  students: StudentRecord[];
  source: 'live' | 'cache' | 'fallback';
}

const CACHE_KEY = 'sc_2026_students_v1';
const CACHE_FRESH_MS = 15 * 60 * 1000; // 15 minutes fresh
const CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours max fallback

interface CachedStudentPayload {
  savedAt: number;
  students: StudentRecord[];
}

export function readCachedStudents(): { students: StudentRecord[]; isFresh: boolean } | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedStudentPayload;
    if (
      !parsed ||
      typeof parsed.savedAt !== 'number' ||
      !Array.isArray(parsed.students) ||
      parsed.students.length === 0
    ) {
      return null;
    }
    const age = Date.now() - parsed.savedAt;
    if (age > CACHE_MAX_AGE_MS) return null;
    return {
      students: parsed.students,
      isFresh: age <= CACHE_FRESH_MS,
    };
  } catch {
    return null;
  }
}

export function writeCachedStudents(students: StudentRecord[]): void {
  if (typeof window === 'undefined' || !window.localStorage || students.length === 0) return;
  try {
    const payload: CachedStudentPayload = {
      savedAt: Date.now(),
      students,
    };
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

/**
 * Loads the live Google Sheets student CSV (primary gviz URL, then export URL),
 * serving fresh localStorage cache immediately when available and gracefully
 * falling back to cached or built-in sample records if offline.
 */
export async function loadStudentDatabase(): Promise<StudentDatabaseResult> {
  const cached = readCachedStudents();
  if (cached?.isFresh) {
    return { students: cached.students, source: 'cache' };
  }

  const urls = [APP_CONFIG.SHEET_CSV_PRIMARY_URL, APP_CONFIG.SHEET_CSV_FALLBACK_URL];

  for (const url of urls) {
    try {
      const csvText = await fetchTextWithTimeout(url, 4500);
      // Guard against HTML login/redirect pages returned instead of CSV
      if (csvText.trim().startsWith('<!DOCTYPE') || csvText.trim().startsWith('<html')) {
        continue;
      }
      const parsed = parseStudentsCsv(csvText);
      if (parsed.length > 0) {
        writeCachedStudents(parsed);
        return { students: parsed, source: 'live' };
      }
    } catch {
      // Silently try next URL or fallback dataset
    }
  }

  if (cached) {
    return { students: cached.students, source: 'cache' };
  }

  return { students: FALLBACK_STUDENTS, source: 'fallback' };
}
