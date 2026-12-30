import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractFirstName,
  formatRankArabic,
  formatRegisterDateArabic,
  normalizeText,
  splitNameIntoBalancedLines,
  transliterateArabicToEnglish,
} from './arabic';
import { parseStudentsCsv } from './csvParser';
import {
  findCourseTrack,
  GENERAL_COURSE_TRACK,
  hasSpecialAchievement,
  lookupStudentByName,
  resolveCelebrationStudent,
} from './studentMatcher';
import { FALLBACK_STUDENTS } from '../data/fallbackStudents';
import {
  buildSnapshotFilename,
  buildSocialCaption,
  getSnapshotDimensions,
  wrapArabicTextLines,
} from './snapshotCard';
import { getLetterChimeFrequency, PENTATONIC_SCALE_HZ, soundEngine } from './soundEngine';
import { buildWhatsAppBookingUrl } from '../config';

test('normalizeText standardizes Arabic variants and English casing', () => {
  assert.equal(normalizeText('  أحمد   إبراهيم  آدم  '), 'احمد ابراهيم ادم');
  assert.equal(normalizeText('سلمى  فاطمة'), 'سلمي فاطمه');
  assert.equal(normalizeText('  Malak   TAREK '), 'malak tarek');
});

test('transliterateArabicToEnglish converts Arabic student names cleanly', () => {
  assert.equal(transliterateArabicToEnglish('ملك طارق'), 'MALAK TAREK');
  assert.equal(transliterateArabicToEnglish('أحمد حسن'), 'AHMED HASSAN');
  assert.equal(transliterateArabicToEnglish('يوسف محمد'), 'YOUSSEF MOHAMED');
  assert.equal(transliterateArabicToEnglish('Malak Tarek'), 'MALAK TAREK');
});

test('splitNameIntoBalancedLines splits multi-word names and scales font size', () => {
  const twoWords = splitNameIntoBalancedLines('MALAK TAREK');
  assert.deepEqual(twoWords.lines, ['MALAK', 'TAREK']);
  assert.ok(twoWords.fontSizePx >= 56);

  const longName = splitNameIntoBalancedLines('ABDELRAHMAN MOHAMED ELSHARKAWY');
  assert.equal(longName.lines.length, 2);
  assert.ok(longName.fontSizePx <= 40);
});

test('parseStudentsCsv parses quoted commas and expected columns', () => {
  const sampleCsv = [
    'Full Name,Course_AR,Course_EN,Category,Register Date,Level,Rank,Achievement',
    '"Malak Tarek","اللغة الإنجليزية","English","language","2026-01-12","C1","#1","الأولى، امتياز"',
    '"Omar Mahmoud","البرمجة","Programming","skill","2026-04-10","","",""',
  ].join('\n');

  const parsed = parseStudentsCsv(sampleCsv);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].fullName, 'Malak Tarek');
  assert.equal(parsed[0].level, 'C1');
  assert.equal(parsed[0].rank, '#1');
  assert.equal(parsed[0].achievement, 'الأولى، امتياز');
  assert.equal(parsed[1].category, 'skill');
  assert.equal(parsed[1].rank, '');
});

test('lookupStudentByName auto-detects student course from database using name only', () => {
  const byArabic = lookupStudentByName('ملك طارق', FALLBACK_STUDENTS);
  assert.equal(byArabic.status, 'matched');
  assert.equal(byArabic.student.matchedFromSheet, true);
  assert.equal(byArabic.student.displayNameEn, 'MALAK TAREK');
  assert.equal(byArabic.student.displayNameAr, 'ملك طارق');
  assert.equal(byArabic.student.course.id, 'english');
  assert.equal(byArabic.student.rank, '#1');
  assert.equal(byArabic.student.level, 'C1');
  assert.equal(hasSpecialAchievement(byArabic.student), true);

  // Phonetic cross-script match auto-detects German course
  const byPhonetic = lookupStudentByName('Yousef Khalid', FALLBACK_STUDENTS);
  assert.equal(byPhonetic.status, 'matched');
  assert.equal(byPhonetic.student.course.id, 'german');
  assert.equal(byPhonetic.student.course.ar, 'اللغة الألمانية');

  // Programming student auto-detects Programming course
  const bySkill = lookupStudentByName('عمر محمود', FALLBACK_STUDENTS);
  assert.equal(bySkill.status, 'matched');
  assert.equal(bySkill.student.course.id, 'programming');
});

test('lookupStudentByName protects privacy on ambiguous first names and matches exact single names', () => {
  const liveStyleDataset = [
    {
      fullName: 'ملك صابر',
      courseAr: 'اللغة الإنجليزية',
      courseEn: 'English',
      category: 'language' as const,
      registerDate: '08/03/2026 16:21',
      level: '',
      rank: '',
      achievement: '',
    },
    {
      fullName: 'ملك حسن محمود',
      courseAr: 'اللغة الإسبانية',
      courseEn: 'Spanish',
      category: 'language' as const,
      registerDate: '29/03/2026 17:26',
      level: '',
      rank: '',
      achievement: '',
    },
    {
      fullName: 'ندا',
      courseAr: 'اللغة الإنجليزية',
      courseEn: 'English',
      category: 'language' as const,
      registerDate: '12/01/2026 16:46',
      level: '',
      rank: '',
      achievement: '',
    },
  ];

  // Typing only "ملك" when multiple Malaks exist must return ambiguous without exposing names
  const ambiguous = lookupStudentByName('ملك', liveStyleDataset);
  assert.equal(ambiguous.status, 'ambiguous');
  assert.equal(ambiguous.matchCount, 2);
  assert.equal('student' in ambiguous, false);

  // Typing two-part name resolves the exact student & their Spanish course
  const spanishMalak = lookupStudentByName('ملك حسن', liveStyleDataset);
  assert.equal(spanishMalak.status, 'matched');
  assert.equal(spanishMalak.student.course.id, 'spanish');

  // Typing exact single-word name "ندا" resolves cleanly
  const exactSingle = lookupStudentByName('ندا', liveStyleDataset);
  assert.equal(exactSingle.status, 'matched');
  assert.equal(exactSingle.student.course.id, 'english');

  // Empty course string must not falsely match English
  assert.equal(findCourseTrack(''), null);
});

test('resolveCelebrationStudent gracefully supports unlisted students with general track', () => {
  const unlisted = resolveCelebrationStudent('زياد أشرف', FALLBACK_STUDENTS);
  assert.equal(unlisted.matchedFromSheet, false);
  assert.equal(unlisted.displayNameEn, 'ZIAD ASHRAF');
  assert.equal(unlisted.displayNameAr, 'زياد أشرف');
  assert.equal(unlisted.firstName, 'زياد');
  assert.equal(unlisted.course.id, GENERAL_COURSE_TRACK.id);
  assert.equal(hasSpecialAchievement(unlisted), false);
});

test('formatRegisterDateArabic, formatRankArabic, and extractFirstName work reliably', () => {
  assert.equal(formatRegisterDateArabic('2026-02-14'), 'فبراير 2026');
  assert.equal(formatRegisterDateArabic('15/06/2026'), 'يونيو 2026');
  assert.equal(formatRegisterDateArabic('12/01/2026 16:46'), 'يناير 2026');
  assert.equal(formatRegisterDateArabic('14/02/2026 18:26'), 'فبراير 2026');
  assert.equal(formatRegisterDateArabic(''), '2026');

  assert.deepEqual(formatRankArabic('#1'), { badge: '#1', label: 'المركز الأول' });
  assert.deepEqual(formatRankArabic('3'), { badge: '#3', label: 'المركز الثالث' });

  assert.equal(extractFirstName('ملك طارق'), 'ملك');
  assert.equal(extractFirstName('عبد الرحمن علي'), 'عبد الرحمن');
});

test('snapshot card helpers format filenames, dimensions, wrapped lines, and social captions cleanly', () => {
  assert.equal(buildSnapshotFilename('MALAK TAREK'), 'special-course-2026-malak-tarek.png');
  assert.equal(
    buildSnapshotFilename('MALAK TAREK', 'square'),
    'special-course-2026-malak-tarek-post.png'
  );
  assert.equal(buildSnapshotFilename('  Seif El-Din! '), 'special-course-2026-seif-el-din.png');
  assert.equal(buildSnapshotFilename(''), 'special-course-2026-student.png');

  assert.deepEqual(getSnapshotDimensions('story'), { width: 1080, height: 1920 });
  assert.deepEqual(getSnapshotDimensions('square'), { width: 1080, height: 1080 });

  const wrapped = wrapArabicTextLines(
    'كل خطوة أخدتها في 2026 قربتك أكتر من هدفك وإحنا فخورين باستمرارك',
    30,
    2
  );
  assert.equal(wrapped.length, 2);
  assert.ok(wrapped[0].length <= 30);

  const starStudent = resolveCelebrationStudent('ملك طارق', FALLBACK_STUDENTS);
  const starCaption = buildSocialCaption(starStudent);
  assert.ok(starCaption.includes('اللغة الإنجليزية'));
  assert.ok(starCaption.includes('#1'));
  assert.ok(starCaption.includes('C1'));
  assert.ok(starCaption.includes('#SpecialCourse2026'));

  const standardStudent = resolveCelebrationStudent('عمر محمود', FALLBACK_STUDENTS);
  const stdCaption = buildSocialCaption(standardStudent);
  assert.ok(stdCaption.includes('البرمجة'));
  assert.ok(stdCaption.includes('أبريل 2026'));
});

test('getLetterChimeFrequency maps indices onto warm pentatonic scale safely', () => {
  assert.equal(getLetterChimeFrequency(0), PENTATONIC_SCALE_HZ[0]);
  assert.equal(getLetterChimeFrequency(PENTATONIC_SCALE_HZ.length), PENTATONIC_SCALE_HZ[0]);
  assert.equal(getLetterChimeFrequency(-3), PENTATONIC_SCALE_HZ[0]);
});

test('soundEngine manages mute state, subscribers, and SFX calls safely without DOM', () => {
  const observed: boolean[] = [];
  const unsubscribe = soundEngine.subscribe((muted) => observed.push(muted));

  const initialMuted = soundEngine.isMuted();
  soundEngine.setMuted(true);
  assert.equal(soundEngine.isMuted(), true);

  soundEngine.setMuted(false);
  assert.equal(soundEngine.isMuted(), false);

  const toggled = soundEngine.toggleMute();
  assert.equal(toggled, true);
  assert.equal(soundEngine.isMuted(), true);

  // Restore original state and unsubscribe
  soundEngine.setMuted(initialMuted);
  unsubscribe();

  assert.deepEqual(observed.slice(0, 3), [true, false, true]);

  // All synthesis methods should no-op gracefully when window/AudioContext is absent
  assert.doesNotThrow(() => {
    soundEngine.unlock();
    soundEngine.playUiHover();
    soundEngine.playUiTap();
    soundEngine.playToggleSwitch(true);
    soundEngine.playToggleSwitch(false);
    soundEngine.playPrimaryCta();
    soundEngine.playSoftError();
    soundEngine.playWhoosh('in');
    soundEngine.playWhoosh('next');
    soundEngine.playWhoosh('prev');
    soundEngine.playStarTwinkle();
    soundEngine.playMagicChime();
    soundEngine.playLetterPop(3);
    soundEngine.playSunburstShimmer();
    soundEngine.playFireworkLaunch();
    soundEngine.playFireworkBurst(0.2, 1);
    soundEngine.playTrophyFanfare(4);
    soundEngine.playGiftOpen();
    soundEngine.playCameraShutter();
    soundEngine.startAmbience();
    soundEngine.stopAmbience();
  });
});

test('buildWhatsAppBookingUrl targets official Special Course WhatsApp number', () => {
  const url = buildWhatsAppBookingUrl('ملك طارق', 'اللغة الإنجليزية');
  assert.ok(url.startsWith('https://wa.me/201091941699?text='));
  assert.ok(decodeURIComponent(url).includes('ملك طارق'));
  assert.ok(decodeURIComponent(url).includes('اللغة الإنجليزية'));
});

test('readCachedStudents returns null gracefully outside browser environment', async () => {
  const { readCachedStudents } = await import('./csvParser');
  assert.equal(readCachedStudents(), null);
});




