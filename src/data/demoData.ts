import { EnergyLevel, JournalEntry, MoodLevel } from '../types/journal';

function formatDateOffset(daysAgo: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

interface RawSeed {
  daysAgo: number;
  mood: MoodLevel;
  energy: EnergyLevel;
  sleepHours: number;
  habitIds: string[];
  note: string;
}

/**
 * 21 days of realistic sample entries with realistic hidden correlations:
 * - Workout & outdoor walk boost same-day mood & energy
 * - Late-night scrolling & late caffeine hurt NEXT-DAY mood and sleep
 * - Optimal sleep window around 7.5–8.5h
 */
const SEED_ENTRIES: RawSeed[] = [
  {
    daysAgo: 21,
    mood: 4,
    energy: 4,
    sleepHours: 7.5,
    habitIds: ['workout', 'hydration', 'deep_work'],
    note: 'Dobry poranny trening ustawił energię na cały dzień.',
  },
  {
    daysAgo: 20,
    mood: 3,
    energy: 3,
    sleepHours: 7.0,
    habitIds: ['walk', 'late_caffeine', 'late_screen'],
    note: 'Kawa o 16:00 i scrollowanie do północy — czuję, że jutro będzie ciężko.',
  },
  {
    daysAgo: 19,
    mood: 2,
    energy: 2,
    sleepHours: 5.5,
    habitIds: ['work_stress', 'junk_food'],
    note: 'Krótki sen po wczorajszym wieczorze. Trudno było się skupić na spotkaniach.',
  },
  {
    daysAgo: 18,
    mood: 4,
    energy: 4,
    sleepHours: 8.0,
    habitIds: ['walk', 'sunlight', 'digital_detox', 'healthy_meal'],
    note: 'Odsypianie zrobiło ogromną różnicę. Spacer po pracy oczyścił głowę.',
  },
  {
    daysAgo: 17,
    mood: 5,
    energy: 5,
    sleepHours: 8.0,
    habitIds: ['workout', 'deep_work', 'friends_family', 'hydration'],
    note: 'Świetny flow w pracy, a wieczorem kolacja z przyjaciółmi.',
  },
  {
    daysAgo: 16,
    mood: 4,
    energy: 3,
    sleepHours: 7.5,
    habitIds: ['friends_family', 'date_fun', 'alcohol', 'late_screen'],
    note: 'Fajne wyjście ze znajomymi, choć wróciłem późno.',
  },
  {
    daysAgo: 15,
    mood: 2,
    energy: 2,
    sleepHours: 6.0,
    habitIds: ['junk_food', 'reading'],
    note: 'Powolna niedziela, brak energii po wczorajszym wieczorze.',
  },
  {
    daysAgo: 14,
    mood: 3,
    energy: 3,
    sleepHours: 7.0,
    habitIds: ['walk', 'work_stress', 'late_caffeine'],
    note: 'Dużo zadań na start tygodnia, sięgnąłem po późną kawę.',
  },
  {
    daysAgo: 13,
    mood: 2,
    energy: 2,
    sleepHours: 6.0,
    habitIds: ['work_stress', 'late_screen'],
    note: 'Płytki sen i napięty harmonogram przez cały dzień.',
  },
  {
    daysAgo: 12,
    mood: 4,
    energy: 4,
    sleepHours: 7.5,
    habitIds: ['workout', 'meditation', 'healthy_meal', 'digital_detox'],
    note: '10 minut oddechu przed snem i poranny trening zadziałały jak reset.',
  },
  {
    daysAgo: 11,
    mood: 5,
    energy: 4,
    sleepHours: 8.5,
    habitIds: ['sunlight', 'walk', 'deep_work', 'creative'],
    note: 'Najbardziej produktywny dzień w tym tygodniu. Zero pośpiechu.',
  },
  {
    daysAgo: 10,
    mood: 4,
    energy: 4,
    sleepHours: 8.0,
    habitIds: ['workout', 'hydration', 'friends_family'],
    note: 'Stabilna energia od rana do wieczora.',
  },
  {
    daysAgo: 9,
    mood: 5,
    energy: 5,
    sleepHours: 8.0,
    habitIds: ['walk', 'sunlight', 'date_fun', 'reading'],
    note: 'Długi spacer w słońcu i dobra książka — pełna regeneracja.',
  },
  {
    daysAgo: 8,
    mood: 4,
    energy: 4,
    sleepHours: 7.5,
    habitIds: ['meditation', 'healthy_meal', 'digital_detox'],
    note: 'Spokojny wieczór bez ekranu, czuję gotowość na nowy tydzień.',
  },
  {
    daysAgo: 7,
    mood: 4,
    energy: 4,
    sleepHours: 7.5,
    habitIds: ['workout', 'deep_work', 'hydration'],
    note: 'Mocny start tygodnia, udało się domknąć kluczowy projekt.',
  },
  {
    daysAgo: 6,
    mood: 3,
    energy: 3,
    sleepHours: 6.5,
    habitIds: ['work_stress', 'late_caffeine', 'late_screen'],
    note: 'Późna kawa i za dużo czasu przed telefonem w łóżku.',
  },
  {
    daysAgo: 5,
    mood: 2,
    energy: 2,
    sleepHours: 5.5,
    habitIds: ['work_stress', 'junk_food'],
    note: 'Wyraźny spadek nastroju po krótkiej nocy. Trzeba dziś wcześnie spać.',
  },
  {
    daysAgo: 4,
    mood: 4,
    energy: 4,
    sleepHours: 8.0,
    habitIds: ['walk', 'meditation', 'healthy_meal', 'digital_detox'],
    note: 'Powrót do rytmu: 8h snu i zero telefonu po 22:00.',
  },
  {
    daysAgo: 3,
    mood: 5,
    energy: 5,
    sleepHours: 8.0,
    habitIds: ['workout', 'sunlight', 'deep_work', 'friends_family'],
    note: 'Niesamowita jasność umysłu po treningu i dobrym śnie.',
  },
  {
    daysAgo: 2,
    mood: 4,
    energy: 4,
    sleepHours: 7.5,
    habitIds: ['walk', 'creative', 'reading'],
    note: 'Przyjemny dzień nad własnym projektem i chwila z książką.',
  },
  {
    daysAgo: 1,
    mood: 5,
    energy: 4,
    sleepHours: 8.5,
    habitIds: ['workout', 'sunlight', 'hydration', 'friends_family', 'digital_detox'],
    note: 'Świetny balans między ruchem, bliskimi i odpoczynkiem.',
  },
];

export function generateDemoEntries(): JournalEntry[] {
  const now = Date.now();
  return SEED_ENTRIES.map((seed, idx) => ({
    id: `demo-${idx + 1}`,
    date: formatDateOffset(seed.daysAgo),
    updatedAt: now - seed.daysAgo * 86400_000,
    mood: seed.mood,
    energy: seed.energy,
    sleepHours: seed.sleepHours,
    habitIds: seed.habitIds,
    note: seed.note,
  }));
}
