// Pure formatting utilities shared across Education pages and Home CoursesSection

export const formatCourseTitle = (title: string | undefined | null, isSinhala: boolean): string => {
  if (!title) return '';
  const trimmed = title.trim();

  // 1. Check if title is split by a hyphen, en-dash, em-dash, slash, or pipe
  const separatorMatch = trimmed.match(/^(.+?)\s*(?:[-–—/|])\s*(.+)$/);
  if (separatorMatch) {
    const part1 = separatorMatch[1].trim();
    const part2 = separatorMatch[2].trim();
    const part1HasSi = /[\u0D80-\u0DFF]/.test(part1);
    const part2HasSi = /[\u0D80-\u0DFF]/.test(part2);
    const part1HasEn = /[a-zA-Z]/.test(part1);
    const part2HasEn = /[a-zA-Z]/.test(part2);

    if (part1HasSi && !part2HasSi && part2HasEn) {
      return isSinhala ? part1 : part2;
    }
    if (!part1HasSi && part1HasEn && part2HasSi) {
      return isSinhala ? part2 : part1;
    }
  }

  // 2. Check if title has parentheses containing the second language
  const parenMatch = trimmed.match(/^(.+?)\s*\((.+?)\)$/);
  if (parenMatch) {
    const main = parenMatch[1].trim();
    const bracketed = parenMatch[2].trim();
    const mainHasSi = /[\u0D80-\u0DFF]/.test(main);
    const bracketedHasSi = /[\u0D80-\u0DFF]/.test(bracketed);
    const mainHasEn = /[a-zA-Z]/.test(main);
    const bracketedHasEn = /[a-zA-Z]/.test(bracketed);

    if (mainHasSi && !bracketedHasSi && bracketedHasEn) {
      return isSinhala ? main : bracketed;
    }
    if (!mainHasSi && mainHasEn && bracketedHasSi) {
      return isSinhala ? bracketed : main;
    }
  }

  return trimmed;
};

export interface LocalizedCourseContentSource {
  title?: string | null;
  titleEn?: string | null;
  titleSi?: string | null;
  description?: string | null;
  descriptionEn?: string | null;
  descriptionSi?: string | null;
}

export const getCourseTitleForLanguage = (
  course: LocalizedCourseContentSource,
  isSinhala: boolean,
): string => {
  const localizedTitle = isSinhala ? course.titleSi : course.titleEn;
  return localizedTitle?.trim() || formatCourseTitle(course.title, isSinhala);
};

export const getCourseDescriptionForLanguage = (
  course: LocalizedCourseContentSource,
  isSinhala: boolean,
): string => {
  const localizedDescription = isSinhala ? course.descriptionSi : course.descriptionEn;
  return localizedDescription?.trim() ? localizedDescription : (course.description || '');
};

export const formatBilingualText = (text: string | undefined | null, isSinhala: boolean): string => {
  if (!text) return '';
  const match = text.match(/^(.*?)\s*\((.*?)\)$/);
  if (match) {
    const first = match[1].trim();
    const second = match[2].trim();
    const firstIsSi = /[\u0D80-\u0DFF]/.test(first);
    const secondIsSi = /[\u0D80-\u0DFF]/.test(second);

    if (firstIsSi && !secondIsSi) {
      return isSinhala ? first : second;
    } else if (!firstIsSi && secondIsSi) {
      return isSinhala ? second : first;
    } else {
      return isSinhala ? first : second;
    }
  }
  return text;
};

export const formatDeliveryMode = (mode: string | undefined | null, isSinhala: boolean): string => {
  if (!mode) return '';
  switch (mode) {
    case 'Physical_Farm':
      return isSinhala ? 'ක්ෂේත්‍ර පුහුණුව' : 'Physical Farm';
    case 'Hybrid_Blended':
      return isSinhala ? 'මිශ්‍ර ක්‍රමය (Hybrid)' : 'Hybrid (Blended)';
    case 'Online_Lectures':
      return isSinhala ? 'මාර්ගගත දේශන' : 'Online Lectures';
    case 'Full_Time_Residential':
      return isSinhala ? 'පූර්ණකාලීන නේවාසික' : 'Full Time Residential';
    default:
      return mode.replace(/_/g, ' ');
  }
};

export const formatDurationUnit = (unit: string | undefined | null, isSinhala: boolean): string => {
  if (!unit) return '';
  const lower = unit.toLowerCase();
  if (lower.startsWith('hour')) return isSinhala ? 'පැය' : 'Hours';
  if (lower.startsWith('day')) return isSinhala ? 'දින' : 'Days';
  if (lower.startsWith('week')) return isSinhala ? 'සති' : 'Weeks';
  if (lower.startsWith('month')) return isSinhala ? 'මාස' : 'Months';
  if (lower.startsWith('year')) return isSinhala ? 'වසර' : 'Years';
  return unit;
};

export const formatQualificationLevel = (level: string | undefined | null, isSinhala: boolean): string => {
  if (!level) return '';
  const levelMap: Record<string, { si: string; en: string }> = {
    'NVQ Level 3 (Certificate)': { si: 'NVQ 3 (සහතිකය)', en: 'NVQ Level 3 (Certificate)' },
    'NVQ 3 (සහතිකය)': { si: 'NVQ 3 (සහතිකය)', en: 'NVQ Level 3 (Certificate)' },
    'NVQ_Level_3': { si: 'NVQ 3 (සහතිකය)', en: 'NVQ Level 3 (Certificate)' },
    'NVQ Level 3': { si: 'NVQ 3 (සහතිකය)', en: 'NVQ Level 3 (Certificate)' },

    'NVQ Level 4 (Craft Certificate)': { si: 'NVQ 4 (ශිල්පීය සහතිකය)', en: 'NVQ Level 4 (Craft Certificate)' },
    'NVQ 4 (ශිල්පීය සහතිකය)': { si: 'NVQ 4 (ශිල්පීය සහතිකය)', en: 'NVQ Level 4 (Craft Certificate)' },
    'NVQ_Level_4': { si: 'NVQ 4 (ශිල්පීය සහතිකය)', en: 'NVQ Level 4 (Craft Certificate)' },
    'NVQ Level 4': { si: 'NVQ 4 (ශිල්පීය සහතිකය)', en: 'NVQ Level 4 (Craft Certificate)' },

    'NVQ Level 5 (Diploma)': { si: 'NVQ 5 (ඩිප්ලෝමා)', en: 'NVQ Level 5 (Diploma)' },
    'NVQ 5 (ඩිප්ලෝමා)': { si: 'NVQ 5 (ඩිප්ලෝමා)', en: 'NVQ Level 5 (Diploma)' },
    'NVQ_Level_5': { si: 'NVQ 5 (ඩිප්ලෝමා)', en: 'NVQ Level 5 (Diploma)' },
    'NVQ Level 5': { si: 'NVQ 5 (ඩිප්ලෝමා)', en: 'NVQ Level 5 (Diploma)' },

    'NVQ Level 6 (Higher Diploma)': { si: 'NVQ 6 (උසස් ඩිප්ලෝමා)', en: 'NVQ Level 6 (Higher Diploma)' },
    'NVQ 6 (උසස් ඩිප්ලෝමා)': { si: 'NVQ 6 (උසස් ඩිප්ලෝමා)', en: 'NVQ Level 6 (Higher Diploma)' },
    'NVQ_Level_6': { si: 'NVQ 6 (උසස් ඩිප්ලෝමා)', en: 'NVQ Level 6 (Higher Diploma)' },
    'NVQ Level 6': { si: 'NVQ 6 (උසස් ඩිප්ලෝමා)', en: 'NVQ Level 6 (Higher Diploma)' },

    "NVQ 7 / SLQF 6 (Bachelor's Degree)": { si: 'NVQ 7 / SLQF 6 (ප්‍රථම උපාධිය)', en: "NVQ 7 / SLQF 6 (Bachelor's Degree)" },
    'NVQ 7 / SLQF 6 (ප්‍රථම උපාධිය)': { si: 'NVQ 7 / SLQF 6 (ප්‍රථම උපාධිය)', en: "NVQ 7 / SLQF 6 (Bachelor's Degree)" },
    'NVQ_Level_7': { si: 'NVQ 7 / SLQF 6 (ප්‍රථම උපාධිය)', en: "NVQ 7 / SLQF 6 (Bachelor's Degree)" },
    'NVQ Level 7': { si: 'NVQ 7 / SLQF 6 (ප්‍රථම උපාධිය)', en: "NVQ 7 / SLQF 6 (Bachelor's Degree)" },

    'SLQF 7 (Postgraduate Certificate)': { si: 'SLQF 7 (පශ්චාත් උපාධි සහතිකය)', en: 'SLQF 7 (Postgraduate Certificate)' },
    'SLQF 7 (පශ්චාත් උපාධි සහතිකය)': { si: 'SLQF 7 (පශ්චාත් උපාධි සහතිකය)', en: 'SLQF 7 (Postgraduate Certificate)' },

    'SLQF 8 (Postgraduate Diploma)': { si: 'SLQF 8 (පශ්චාත් උපාධි ඩිප්ලෝමාව)', en: 'SLQF 8 (Postgraduate Diploma)' },
    'SLQF 8 (පශ්චාත් උපාධි ඩිප්ලෝමාව)': { si: 'SLQF 8 (පශ්චාත් උපාධි ඩිප්ලෝමාව)', en: 'SLQF 8 (Postgraduate Diploma)' },

    "SLQF 9 (Master's by Coursework)": { si: 'SLQF 9 (ශාස්ත්‍රපති / විද්‍යාපති පාඨමාලා උපාධිය)', en: "SLQF 9 (Master's by Coursework)" },
    'SLQF 9 (ශාස්ත්‍රපති / විද්‍යාපති පාඨමාලා උපාධිය)': { si: 'SLQF 9 (ශාස්ත්‍රපති / විද්‍යාපති පාඨමාලා උපාධිය)', en: "SLQF 9 (Master's by Coursework)" },

    "SLQF 10 (Master's with Research)": { si: 'SLQF 10 (පර්යේෂණ සහිත ශාස්ත්‍රපති / විද්‍යාපති උපාධිය)', en: "SLQF 10 (Master's with Research)" },
    'SLQF 10 (පර්යේෂණ සහිත ශාස්ත්‍රපති / විද්‍යාපති උපාධිය)': { si: 'SLQF 10 (පර්යේෂණ සහිත ශාස්ත්‍රපති / විද්‍යාපති උපාධිය)', en: "SLQF 10 (Master's with Research)" },

    'SLQF 11 (Master of Philosophy - M.Phil)': { si: 'SLQF 11 (දර්ශනපති උපාධිය - M.Phil)', en: 'SLQF 11 (Master of Philosophy - M.Phil)' },
    'SLQF 11 (දර්ශනපති උපාධිය - M.Phil)': { si: 'SLQF 11 (දර්ශනපති උපාධිය - M.Phil)', en: 'SLQF 11 (Master of Philosophy - M.Phil)' },

    'SLQF 12 (Doctor of Philosophy - Ph.D)': { si: 'SLQF 12 (ආචාර්ය උපාධිය - Ph.D)', en: 'SLQF 12 (Doctor of Philosophy - Ph.D)' },
    'SLQF 12 (ආචාර්ය උපාධිය - Ph.D)': { si: 'SLQF 12 (ආචාර්ය උපාධිය - Ph.D)', en: 'SLQF 12 (Doctor of Philosophy - Ph.D)' },
  };

  if (levelMap[level]) {
    return isSinhala ? levelMap[level].si : levelMap[level].en;
  }
  return formatBilingualText(level, isSinhala);
};

export const formatMedium = (medium: string | undefined | null, isSinhala: boolean): string => {
  if (!medium) return '';
  if (medium === 'සිංහල') return isSinhala ? 'සිංහල' : 'Sinhala';
  if (medium.toLowerCase() === 'english') return isSinhala ? 'ඉංග්‍රීසි' : 'English';
  if (medium === 'தமிழ்' || medium.toLowerCase() === 'tamil') return isSinhala ? 'දෙමළ' : 'Tamil';
  return formatBilingualText(medium, isSinhala);
};
