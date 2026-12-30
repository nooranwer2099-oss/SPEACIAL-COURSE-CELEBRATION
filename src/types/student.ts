export type CourseCategory = 'language' | 'skill';

export interface CourseTrack {
  id: string;
  ar: string;
  en: string;
  category: CourseCategory;
}

export interface StudentRecord {
  fullName: string;
  arabicName?: string;
  courseAr: string;
  courseEn: string;
  category: CourseCategory;
  registerDate: string;
  level: string;
  rank: string;
  achievement: string;
}

export interface CelebrationStudent {
  /** Uppercase English / transliterated name for the 3D Pixelify Sans display */
  displayNameEn: string;
  /** Original Arabic name (or entered display name) shown in the cyan pill */
  displayNameAr: string;
  /** First name used for personalized warm Arabic outro greeting */
  firstName: string;
  course: CourseTrack;
  registerDate: string;
  level: string;
  rank: string;
  achievement: string;
  /** True when matched against a row from the live or fallback student database */
  matchedFromSheet: boolean;
}

export type SceneIndex = 0 | 1 | 2 | 3 | 4;
